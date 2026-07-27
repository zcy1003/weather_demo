<template>
  <div class="weather-bg" :class="'bg-' + weatherType">
    <canvas ref="canvas" class="bg-canvas"></canvas>
    <!-- 太阳 -->
    <div v-if="isClear" class="sun-wrapper">
      <div class="sun">
        <div v-for="i in 12" :key="i" class="sun-ray" :style="{ transform: `rotate(${i * 30}deg)` }"></div>
      </div>
    </div>
    <!-- 雾气 -->
    <div v-if="isFog" class="fog-layer">
      <div class="fog fog1"></div>
      <div class="fog fog2"></div>
      <div class="fog fog3"></div>
    </div>
    <!-- 闪电（雷暴） -->
    <div v-if="isThunder" class="lightning-wrapper">
      <div class="lightning" :class="{ active: lightningActive }"></div>
    </div>
    <!-- 磨砂玻璃遮罩 -->
    <div class="glass-overlay"></div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'

const props = defineProps({
  weatherType: { type: String, default: 'clear' }
})

const canvas = ref(null)
const lightningActive = ref(false)
let ctx, animationId, particles = []
let width, height

const isClear     = computed(() => props.weatherType === 'clear')
const isFog       = computed(() => props.weatherType === 'fog')
const isThunder   = computed(() => props.weatherType === 'thunderstorm')
const isRain      = computed(() => ['rain', 'drizzle', 'thunderstorm'].includes(props.weatherType))
const isSnow      = computed(() => props.weatherType === 'snow')
const isWind      = computed(() => props.weatherType === 'wind')

// 初始化粒子
function initParticles() {
  particles = []
  if (isRain.value) {
    for (let i = 0; i < 200; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        speed: 8 + Math.random() * 8,
        length: 15 + Math.random() * 20,
        opacity: 0.3 + Math.random() * 0.4,
        wind: 2 + Math.random() * 3
      })
    }
  } else if (isSnow.value) {
    for (let i = 0; i < 150; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        radius: 1.5 + Math.random() * 3,
        speed: 0.5 + Math.random() * 1.5,
        drift: (Math.random() - 0.5) * 0.5,
        angle: Math.random() * Math.PI * 2,
        opacity: 0.5 + Math.random() * 0.5
      })
    }
  }
}

// 绘制雨
function drawRain() {
  ctx.clearRect(0, 0, width, height)
  ctx.strokeStyle = 'rgba(174, 214, 241, 0.5)'
  ctx.lineWidth = 1.5

  particles.forEach(p => {
    ctx.beginPath()
    ctx.moveTo(p.x, p.y)
    ctx.lineTo(p.x + p.wind, p.y + p.length)
    ctx.globalAlpha = p.opacity
    ctx.stroke()

    p.y += p.speed
    p.x += p.wind * 0.3

    if (p.y > height + 30) {
      p.y = -p.length
      p.x = Math.random() * width
    }
    if (p.x > width + 30) p.x = -30
  })
  ctx.globalAlpha = 1
}

// 绘制雪
function drawSnow() {
  ctx.clearRect(0, 0, width, height)
  ctx.fillStyle = 'white'

  particles.forEach(p => {
    p.angle += 0.02
    p.x += Math.sin(p.angle) * p.drift
    p.y += p.speed

    ctx.beginPath()
    ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2)
    ctx.globalAlpha = p.opacity
    ctx.fill()

    if (p.y > height + 10) {
      p.y = -10
      p.x = Math.random() * width
    }
    if (p.x > width + 10 || p.x < -10) {
      p.x = Math.random() * width
    }
  })
  ctx.globalAlpha = 1
}

// 绘制流动粒子（晴天空气感）
function drawClearParticles() {
  ctx.clearRect(0, 0, width, height)
  // 仅绘制少量漂浮粒子
}

function animate() {
  if (isRain.value) drawRain()
  else if (isSnow.value) drawSnow()
  else ctx.clearRect(0, 0, width, height)

  animationId = requestAnimationFrame(animate)
}

// 雷暴闪电效果
let lightningTimer
function triggerLightning() {
  if (!isThunder.value) return
  lightningActive.value = true
  setTimeout(() => { lightningActive.value = false }, 150)
  lightningTimer = setTimeout(triggerLightning, 2000 + Math.random() * 4000)
}

function resize() {
  if (!canvas.value) return
  width = canvas.value.width = window.innerWidth
  height = canvas.value.height = window.innerHeight
  initParticles()
}

onMounted(() => {
  ctx = canvas.value.getContext('2d')
  resize()
  window.addEventListener('resize', resize)
  animate()
  if (isThunder.value) triggerLightning()
})

onUnmounted(() => {
  cancelAnimationFrame(animationId)
  clearTimeout(lightningTimer)
  window.removeEventListener('resize', resize)
})

watch(() => props.weatherType, () => {
  clearTimeout(lightningTimer)
  initParticles()
  if (isThunder.value) triggerLightning()
})
</script>

<style scoped>
.weather-bg {
  position: fixed; inset: 0; z-index: 0;
  transition: background 1.5s ease;
}

.bg-clear      { background: linear-gradient(180deg, #0d3b6e 0%, #1a6fc4 45%, #87ceeb 100%); }
.bg-clouds     { background: linear-gradient(180deg, #1a1a2e 0%, #2d3561 50%, #4a5568 100%); }
.bg-rain       { background: linear-gradient(180deg, #0a0e27 0%, #1a1a2e 50%, #2d3561 100%); }
.bg-drizzle    { background: linear-gradient(180deg, #1a2040 0%, #2d3561 50%, #4a618c 100%); }
.bg-thunderstorm { background: linear-gradient(180deg, #050510 0%, #0d0d1a 50%, #1a1a2e 100%); }
.bg-snow       { background: linear-gradient(180deg, #90caf9 0%, #bbdefb 50%, #e3f2fd 100%); }
.bg-fog        { background: linear-gradient(180deg, #636e72 0%, #95a5a6 50%, #b2bec3 100%); }
.bg-wind       { background: linear-gradient(180deg, #2d3436 0%, #636e72 50%, #b2bec3 100%); }

.bg-canvas { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; }

/* 太阳 */
.sun-wrapper { position: absolute; top: 8%; right: 15%; }
.sun {
  width: 120px; height: 120px; position: relative;
  background: radial-gradient(circle, #FFF9C4 30%, #FFD600 60%, rgba(255,214,0,0) 100%);
  border-radius: 50%;
  box-shadow: 0 0 60px 30px rgba(255, 214, 0, 0.3);
  animation: sunPulse 4s ease-in-out infinite;
}
.sun-ray {
  position: absolute; top: 50%; left: 50%;
  width: 2px; height: 50px; margin-left: -1px; margin-top: 60px;
  background: linear-gradient(to bottom, rgba(255,214,0,0.6), rgba(255,214,0,0));
  transform-origin: 50% -60px;
  animation: sunRayRotate 20s linear infinite;
}
@keyframes sunPulse { 0%,100% { box-shadow: 0 0 60px 30px rgba(255,214,0,0.3); } 50% { box-shadow: 0 0 80px 40px rgba(255,214,0,0.5); } }
@keyframes sunRayRotate { from { transform: rotate(0deg) translateY(-60px); } to { transform: rotate(360deg) translateY(-60px); } }

/* 雾气 */
.fog-layer { position: absolute; inset: 0; overflow: hidden; }
.fog {
  position: absolute; width: 200%; left: -50%; height: 100px;
  background: linear-gradient(to right, transparent, rgba(255,255,255,0.12), transparent);
  animation: fogDrift 15s ease-in-out infinite;
}
.fog1 { top: 30%; animation-duration: 18s; opacity: 0.6; }
.fog2 { top: 50%; animation-duration: 22s; animation-delay: -5s; opacity: 0.4; }
.fog3 { top: 70%; animation-duration: 16s; animation-delay: -10s; opacity: 0.5; }
@keyframes fogDrift { 0%,100% { transform: translateX(0); } 50% { transform: translateX(-25%); } }

/* 闪电 */
.lightning-wrapper { position: absolute; inset: 0; pointer-events: none; }
.lightning {
  position: absolute; top: 0; left: 50%; width: 3px; height: 60%;
  background: linear-gradient(to bottom, rgba(255,255,255,0), white, rgba(255,255,255,0));
  opacity: 0; transform: translateX(-50%) skewX(-15deg);
  filter: blur(2px);
  clip-path: polygon(40% 0%, 60% 0%, 65% 40%, 80% 40%, 35% 100%, 45% 55%, 30% 55%);
}
.lightning.active { opacity: 1; animation: flash 0.15s ease-out; }
@keyframes flash { 0% { opacity: 0; } 30% { opacity: 1; } 60% { opacity: 0.3; } 100% { opacity: 0; } }

/* 磨砂玻璃遮罩 */
.glass-overlay {
  position: absolute; inset: 0;
  backdrop-filter: blur(40px) brightness(0.7);
  -webkit-backdrop-filter: blur(40px) brightness(0.7);
  background: rgba(0, 0, 0, 0.1);
}
</style>
