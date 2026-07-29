<template>
  <div ref="container" class="globe-container">
    <!-- 城市悬停提示 -->
    <div v-if="hoveredCity" class="city-tooltip" :style="tooltipStyle">
      <div class="tooltip-name">{{ hoveredCity.name }}</div>
      <div class="tooltip-weather">{{ getWeatherIcon(hoveredCity) }} {{ getWeatherDesc(hoveredCity) }}</div>
      <div class="tooltip-temp">{{ getCityTemp(hoveredCity) }}</div>
    </div>

    <!-- 加载提示 -->
    <div v-if="loading" class="globe-loading">
      <div class="loading-ring"></div>
      <span>加载地球模型...</span>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, watch } from 'vue'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls'
import {
  latLngToVector3,
  createWeatherEffect,
  createCityMarker,
  updateWeatherObject,
  disposeObject
} from '../utils/weatherEffects'
import { MAJOR_CITIES, WEATHER_CONFIG } from '../data/cities'

const props = defineProps({
  citiesWeather: { type: Map, default: () => new Map() }
})

const emit = defineEmits(['citySelected'])

// 模板引用
const container = ref(null)
const loading = ref(true)

// 悬停状态
const hoveredCity = ref(null)
const tooltipStyle = ref({ left: '0px', top: '0px' })

// Three.js 核心对象
let scene, camera, renderer, controls
let earth, clouds, atmosphere, stars
let cityMarkers = []
let weatherSystems = []
let animationId
let resizeObserver
let autoRotateTimer
let destroyed = false
const clock = new THREE.Clock()

// 鼠标射线检测
const raycaster = new THREE.Raycaster()
const mouse = new THREE.Vector2()

// 常量
const GLOBE_RADIUS = 2.5
const cameraToMarker = new THREE.Vector3()

// 天气颜色映射
const WEATHER_COLORS = {
  clear:        0xFFD700,
  clouds:       0xB0C4DE,
  rain:         0x4A9EDB,
  drizzle:      0x74B9E7,
  thunderstorm: 0x9B59B6,
  snow:         0xE0F7FA,
  fog:          0xB2BABB,
}

// ─── Three.js 初始化 ──────────────────────────────────────────────────────────
function initThree() {
  const w = container.value.clientWidth
  const h = container.value.clientHeight

  // 场景
  scene = new THREE.Scene()

  // 相机
  camera = new THREE.PerspectiveCamera(45, w / h, 0.1, 1000)
  camera.position.set(0, 1.5, 7)

  // 渲染器
  renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
  renderer.setSize(w, h)
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
  renderer.setClearColor(0x000000, 0)
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.08
  container.value.appendChild(renderer.domElement)

  // 控制器
  controls = new OrbitControls(camera, renderer.domElement)
  controls.enableDamping = true
  controls.dampingFactor = 0.045
  controls.minDistance = 3.5
  controls.maxDistance = 10
  controls.enablePan = false
  controls.autoRotate = !window.matchMedia('(prefers-reduced-motion: reduce)').matches
  controls.autoRotateSpeed = 0.28

  // 灯光
  const ambientLight = new THREE.HemisphereLight(0xb9d9ff, 0x07101f, 0.72)
  scene.add(ambientLight)

  const sunLight = new THREE.DirectionalLight(0xfff3d6, 2.25)
  sunLight.position.set(6, 3.5, 5)
  scene.add(sunLight)

  const fillLight = new THREE.DirectionalLight(0x3c76d7, 0.42)
  fillLight.position.set(-5, -3, -5)
  scene.add(fillLight)
}

// ─── 地球纹理加载 ─────────────────────────────────────────────────────────────
function createEarth() {
  // LoadingManager：追踪所有纹理的加载进度
  const manager = new THREE.LoadingManager()
  const loader   = new THREE.TextureLoader(manager)

  // 本地路径（public/textures/），不走网络，即时加载
  const BASE = '/textures/'

  // 先渲染一个深蓝色占位球，纹理加载完后立即替换
  const earthGeo = new THREE.SphereGeometry(GLOBE_RADIUS, 64, 64)
  const earthMat = new THREE.MeshPhongMaterial({
    color:    new THREE.Color(0x1a4a8a),  // 占位色：深海蓝
    specular: new THREE.Color(0x6a7f92),
    emissive: new THREE.Color(0x020b16),
    shininess: 18,
  })

  earth = new THREE.Mesh(earthGeo, earthMat)
  earth.visible = false  // 纹理未就绪前隐藏，避免显示裸球
  scene.add(earth)

  // 云层
  const cloudGeo = new THREE.SphereGeometry(GLOBE_RADIUS + 0.03, 64, 64)
  const cloudMat = new THREE.MeshPhongMaterial({
    color: 0xf3f7ff,
    transparent: true,
    opacity:     0.36,
    depthWrite:  false,
    alphaTest: 0.025,
  })
  clouds = new THREE.Mesh(cloudGeo, cloudMat)
  clouds.visible = false
  scene.add(clouds)

  // 异步加载所有纹理
  const mapTex      = loader.load(BASE + 'earth_atmos_2048.jpg')
  const specularTex = loader.load(BASE + 'earth_specular_2048.jpg')
  const normalTex   = loader.load(BASE + 'earth_normal_2048.jpg')
  const cloudTex    = loader.load(BASE + 'earth_clouds_1024.png')

  // 所有纹理加载完成后一次性应用，避免出现半裸状态
  manager.onLoad = () => {
    if (destroyed) return
    mapTex.colorSpace = THREE.SRGBColorSpace
    mapTex.anisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(), 8)
    normalTex.anisotropy = mapTex.anisotropy
    specularTex.anisotropy = mapTex.anisotropy
    cloudTex.anisotropy = mapTex.anisotropy
    earthMat.map         = mapTex
    earthMat.specularMap = specularTex
    earthMat.normalMap   = normalTex
    earthMat.normalScale = new THREE.Vector2(0.85, 0.85)
    earthMat.needsUpdate = true

    cloudMat.map         = cloudTex
    cloudMat.needsUpdate = true

    earth.visible  = true
    clouds.visible = true
    loading.value  = false
  }
  manager.onError = url => {
    console.warn(`[Globe] texture failed to load: ${url}`)
    earth.visible = true
    loading.value = false
  }

  // 大气层光晕（无需纹理，立即显示）
  const atmosGeo = new THREE.SphereGeometry(GLOBE_RADIUS + 0.085, 64, 64)
  const atmosMat = new THREE.ShaderMaterial({
    vertexShader: `
      varying vec3 vNormal;
      varying vec3 vViewPosition;
      void main() {
        vNormal = normalize(normalMatrix * normal);
        vec4 viewPosition = modelViewMatrix * vec4(position, 1.0);
        vViewPosition = viewPosition.xyz;
        gl_Position = projectionMatrix * viewPosition;
      }
    `,
    fragmentShader: `
      varying vec3 vNormal;
      varying vec3 vViewPosition;
      void main() {
        vec3 viewDirection = normalize(-vViewPosition);
        float fresnel = pow(1.0 - abs(dot(vNormal, viewDirection)), 3.2);
        gl_FragColor = vec4(0.22, 0.58, 1.0, fresnel * 0.48);
      }
    `,
    side: THREE.BackSide,
    blending: THREE.AdditiveBlending,
    transparent: true,
  })
  atmosphere = new THREE.Mesh(atmosGeo, atmosMat)
  scene.add(atmosphere)
  // loading.value 由 manager.onLoad 回调控制，纹理全部就绪后才关闭
}

// ─── 星空背景 ─────────────────────────────────────────────────────────────────
function createStars() {
  const starsGeo = new THREE.BufferGeometry()
  const starPositions = []
  for (let i = 0; i < 3000; i++) {
    const r = 50 + Math.random() * 50
    const theta = Math.random() * Math.PI * 2
    const phi = Math.acos(2 * Math.random() - 1)
    starPositions.push(
      r * Math.sin(phi) * Math.cos(theta),
      r * Math.sin(phi) * Math.sin(theta),
      r * Math.cos(phi)
    )
  }
  starsGeo.setAttribute('position', new THREE.Float32BufferAttribute(starPositions, 3))
  const starsMat = new THREE.PointsMaterial({
    color: 0xdde9ff,
    size: 0.075,
    sizeAttenuation: true,
    transparent: true,
    opacity: 0.7,
    depthWrite: false,
    toneMapped: false
  })
  stars = new THREE.Points(starsGeo, starsMat)
  scene.add(stars)
}

// ─── 城市标记和天气粒子 ───────────────────────────────────────────────────────
function createCityMarkers() {
  if (!scene) return   // 场景未就绪时跳过
  cityMarkers.forEach(disposeObject)
  weatherSystems.forEach(disposeObject)
  cityMarkers = []
  weatherSystems = []

  MAJOR_CITIES.forEach(city => {
    const pos = latLngToVector3(city.lat, city.lng, GLOBE_RADIUS)
    const weatherData = props.citiesWeather.get(city.id)
    const weather = weatherData?.weather || city.weather
    const color = WEATHER_COLORS[weather] || 0xffffff

    const marker = createCityMarker(pos, color)
    marker.userData.city = city
    marker.userData.weather = weather
    scene.add(marker)
    cityMarkers.push(marker)

    const effect = createWeatherEffect(pos, weather)
    if (effect.children.length) {
      scene.add(effect)
      weatherSystems.push(effect)
    }
  })
}

function getHitMarker(event) {
  const rect = renderer.domElement.getBoundingClientRect()
  mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1
  mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1

  raycaster.setFromCamera(mouse, camera)
  const hits = raycaster.intersectObjects(cityMarkers, true)
  if (!hits.length) return null

  let marker = hits[0].object
  while (marker && !marker.userData.city) marker = marker.parent
  if (!marker) return null

  const surfaceNormal = marker.position.clone().normalize()
  cameraToMarker.copy(camera.position).sub(marker.position).normalize()
  return surfaceNormal.dot(cameraToMarker) > 0.04 ? marker : null
}

// ─── 事件处理：悬停检测 ───────────────────────────────────────────────────────
function onMouseMove(event) {
  const marker = getHitMarker(event)
  if (marker) {
    hoveredCity.value = marker.userData.city
    tooltipStyle.value = {
      left: Math.min(event.clientX + 16, window.innerWidth - 164) + 'px',
      top: Math.max(12, event.clientY - 40) + 'px'
    }
    renderer.domElement.style.cursor = 'pointer'
  } else {
    hoveredCity.value = null
    renderer.domElement.style.cursor = 'grab'
  }
}

// ─── 事件处理：点击选城市 ─────────────────────────────────────────────────────
function onMouseClick(event) {
  const marker = getHitMarker(event)
  if (marker) {
    controls.autoRotate = false
    clearTimeout(autoRotateTimer)
    autoRotateTimer = setTimeout(() => {
      controls.autoRotate = !window.matchMedia('(prefers-reduced-motion: reduce)').matches
    }, 5000)
    emit('citySelected', marker.userData.city)
  }
}

// ─── 窗口缩放 ─────────────────────────────────────────────────────────────────
function onResize() {
  if (!container.value) return
  const w = container.value.clientWidth
  const h = container.value.clientHeight
  camera.aspect = w / h
  camera.updateProjectionMatrix()
  renderer.setSize(w, h)
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
}

// ─── 动画主循环 ───────────────────────────────────────────────────────────────
function animate() {
  animationId = requestAnimationFrame(animate)
  const delta = Math.min(clock.getDelta(), 0.05)
  const elapsed = clock.elapsedTime
  controls.update()

  // 云层缓慢自转
  if (clouds) clouds.rotation.y += delta * 0.008

  // 星空反向缓转
  if (stars) stars.rotation.y -= delta * 0.0015

  cityMarkers.forEach(marker => updateWeatherObject(marker, delta, elapsed))
  weatherSystems.forEach(system => updateWeatherObject(system, delta, elapsed))

  renderer.render(scene, camera)
}

// ─── 工具：Tooltip 辅助函数 ──────────────────────────────────────────────────
function getWeatherIcon(city) {
  const data = props.citiesWeather.get(city.id)
  const type = data?.weather || city.weather
  return WEATHER_CONFIG[type]?.icon || '🌤️'
}
function getWeatherDesc(city) {
  const data = props.citiesWeather.get(city.id)
  const type = data?.weather || city.weather
  return WEATHER_CONFIG[type]?.label || '未知'
}
function getCityTemp(city) {
  const data = props.citiesWeather.get(city.id)
  return data?.temp != null ? `${data.temp}°C` : '--°C'
}

// ─── 生命周期 ─────────────────────────────────────────────────────────────────
onMounted(() => {
  try {
    initThree()
    createEarth()
    createStars()
    createCityMarkers()
    animate()
    renderer.domElement.addEventListener('mousemove', onMouseMove)
    renderer.domElement.addEventListener('click',     onMouseClick)
    renderer.domElement.addEventListener('mouseleave', () => { hoveredCity.value = null })
    resizeObserver = new ResizeObserver(onResize)
    resizeObserver.observe(container.value)
  } catch (err) {
    console.error('[Globe] mount error:', err.message, err.stack)
  }
})

onUnmounted(() => {
  destroyed = true
  cancelAnimationFrame(animationId)
  clearTimeout(autoRotateTimer)
  renderer?.domElement.removeEventListener('mousemove', onMouseMove)
  renderer?.domElement.removeEventListener('click',     onMouseClick)
  resizeObserver?.disconnect()
  controls?.dispose()
  scene?.traverse(object => {
    object.geometry?.dispose()
    const materials = Array.isArray(object.material) ? object.material : [object.material]
    materials.filter(Boolean).forEach(material => {
      Object.values(material).forEach(value => {
        if (value?.isTexture) value.dispose()
      })
      material.dispose()
    })
  })
  renderer?.dispose()
  renderer?.domElement.remove()
})

// 城市天气更新时重建标记
watch(
  () => [...props.citiesWeather.entries()]
    .map(([id, data]) => `${id}:${data.weather}:${data.temp}`)
    .join('|'),
  createCityMarkers
)
</script>

<style scoped>
.globe-container {
  position: relative;
  width: 100%;
  height: 100%;
  overflow: hidden;
  cursor: grab;
  background: transparent;
}
.globe-container:active { cursor: grabbing; }

/* 城市悬停提示 */
.city-tooltip {
  position: fixed;
  z-index: 1000;
  pointer-events: none;
  background: rgba(10, 14, 39, 0.92);
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  border: 1px solid rgba(255,255,255,0.15);
  border-radius: 12px;
  padding: 10px 14px;
  min-width: 130px;
  box-shadow: 0 8px 32px rgba(0,0,0,0.5);
}
.tooltip-name    { font-size: 15px; font-weight: 600; color: white; margin-bottom: 4px; }
.tooltip-weather { font-size: 13px; color: rgba(255,255,255,0.7); margin-bottom: 2px; }
.tooltip-temp    { font-size: 18px; font-weight: 300; color: #63B3ED; }

/* 加载指示器 */
.globe-loading {
  position: absolute; inset: 0;
  display: flex; flex-direction: column;
  align-items: center; justify-content: center; gap: 16px;
  color: rgba(255,255,255,0.7); font-size: 14px;
  pointer-events: none;
}
.loading-ring {
  width: 48px; height: 48px;
  border: 3px solid rgba(255,255,255,0.1);
  border-top-color: #63B3ED;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}
@keyframes spin { to { transform: rotate(360deg); } }
</style>
