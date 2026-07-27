import * as THREE from 'three'

/**
 * 将经纬度转换为 3D 球面坐标
 */
export function latLngToVector3(lat, lng, radius) {
  const phi = (90 - lat) * (Math.PI / 180)
  const theta = (lng + 180) * (Math.PI / 180)

  return new THREE.Vector3(
    -radius * Math.sin(phi) * Math.cos(theta),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta)
  )
}

/**
 * 创建雨滴粒子系统
 */
export function createRainParticles(position, count = 100) {
  const geometry = new THREE.BufferGeometry()
  const positions = []
  const velocities = []

  for (let i = 0; i < count; i++) {
    // 在城市上方随机分布
    const x = position.x + (Math.random() - 0.5) * 0.3
    const y = position.y + (Math.random() - 0.5) * 0.3
    const z = position.z + (Math.random() - 0.5) * 0.3
    positions.push(x, y, z)

    // 雨滴速度
    velocities.push(
      (Math.random() - 0.5) * 0.001,
      -0.005 - Math.random() * 0.003,
      (Math.random() - 0.5) * 0.001
    )
  }

  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geometry.setAttribute('velocity', new THREE.Float32BufferAttribute(velocities, 3))

  const material = new THREE.PointsMaterial({
    color: 0x4A9EDB,
    size: 0.02,
    transparent: true,
    opacity: 0.6,
    blending: THREE.AdditiveBlending
  })

  const particles = new THREE.Points(geometry, material)
  particles.userData = { type: 'rain', basePosition: position.clone() }

  return particles
}

/**
 * 创建雪花粒子系统
 */
export function createSnowParticles(position, count = 80) {
  const geometry = new THREE.BufferGeometry()
  const positions = []
  const velocities = []

  for (let i = 0; i < count; i++) {
    const x = position.x + (Math.random() - 0.5) * 0.4
    const y = position.y + (Math.random() - 0.5) * 0.4
    const z = position.z + (Math.random() - 0.5) * 0.4
    positions.push(x, y, z)

    // 雪花飘落速度（比雨慢）
    velocities.push(
      (Math.random() - 0.5) * 0.002,
      -0.002 - Math.random() * 0.001,
      (Math.random() - 0.5) * 0.002
    )
  }

  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geometry.setAttribute('velocity', new THREE.Float32BufferAttribute(velocities, 3))

  const material = new THREE.PointsMaterial({
    color: 0xFFFFFF,
    size: 0.03,
    transparent: true,
    opacity: 0.8,
    blending: THREE.AdditiveBlending
  })

  const particles = new THREE.Points(geometry, material)
  particles.userData = { type: 'snow', basePosition: position.clone() }

  return particles
}

/**
 * 创建云层标记
 */
export function createCloudMarker(position) {
  const geometry = new THREE.SphereGeometry(0.08, 8, 8)
  const material = new THREE.MeshBasicMaterial({
    color: 0xCCCCCC,
    transparent: true,
    opacity: 0.5,
    blending: THREE.AdditiveBlending
  })

  const cloud = new THREE.Mesh(geometry, material)
  cloud.position.copy(position)
  cloud.userData = { type: 'cloud' }

  return cloud
}

/**
 * 更新粒子系统动画
 */
export function updateParticles(particles) {
  const positions = particles.geometry.attributes.position
  const velocities = particles.geometry.attributes.velocity
  const basePos = particles.userData.basePosition

  for (let i = 0; i < positions.count; i++) {
    // 更新位置
    positions.array[i * 3] += velocities.array[i * 3]
    positions.array[i * 3 + 1] += velocities.array[i * 3 + 1]
    positions.array[i * 3 + 2] += velocities.array[i * 3 + 2]

    // 粒子落得太低时重置到起始位置
    const distance = Math.sqrt(
      Math.pow(positions.array[i * 3], 2) +
      Math.pow(positions.array[i * 3 + 1], 2) +
      Math.pow(positions.array[i * 3 + 2], 2)
    )

    if (distance < 2.5) {
      positions.array[i * 3] = basePos.x + (Math.random() - 0.5) * 0.3
      positions.array[i * 3 + 1] = basePos.y + (Math.random() - 0.5) * 0.3
      positions.array[i * 3 + 2] = basePos.z + (Math.random() - 0.5) * 0.3
    }
  }

  positions.needsUpdate = true
}

/**
 * 创建城市标记点
 */
export function createCityMarker(position, color = 0xFFFFFF) {
  const geometry = new THREE.SphereGeometry(0.02, 8, 8)
  const material = new THREE.MeshBasicMaterial({
    color,
    transparent: true,
    opacity: 0.9
  })

  const marker = new THREE.Mesh(geometry, material)
  marker.position.copy(position)

  // 添加光晕
  const glowGeometry = new THREE.SphereGeometry(0.04, 8, 8)
  const glowMaterial = new THREE.MeshBasicMaterial({
    color,
    transparent: true,
    opacity: 0.3,
    blending: THREE.AdditiveBlending
  })
  const glow = new THREE.Mesh(glowGeometry, glowMaterial)
  marker.add(glow)

  return marker
}
