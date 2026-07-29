import * as THREE from 'three'

const UP = new THREE.Vector3(0, 1, 0)

/** Convert latitude/longitude to the globe's world-space surface position. */
export function latLngToVector3(lat, lng, radius) {
  const phi = THREE.MathUtils.degToRad(90 - lat)
  const theta = THREE.MathUtils.degToRad(lng + 180)

  return new THREE.Vector3(
    -radius * Math.sin(phi) * Math.cos(theta),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta)
  )
}

function alignToSurface(object, position) {
  object.position.copy(position)
  object.quaternion.setFromUnitVectors(UP, position.clone().normalize())
  return object
}

function randomDisk(radius) {
  const angle = Math.random() * Math.PI * 2
  const distance = Math.sqrt(Math.random()) * radius
  return [Math.cos(angle) * distance, Math.sin(angle) * distance]
}

function createRain(type) {
  const count = type === 'thunderstorm' ? 110 : type === 'drizzle' ? 55 : 85
  const positions = new Float32Array(count * 6)
  const drops = []
  const wind = type === 'thunderstorm' ? 0.12 : 0.06

  for (let i = 0; i < count; i++) {
    const [x, z] = randomDisk(type === 'drizzle' ? 0.16 : 0.22)
    drops.push({
      x,
      y: 0.08 + Math.random() * 0.38,
      z,
      speed: (type === 'drizzle' ? 0.2 : 0.38) + Math.random() * 0.22,
      length: (type === 'drizzle' ? 0.025 : 0.045) + Math.random() * 0.04,
      phase: Math.random() * Math.PI * 2
    })
  }

  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
  const material = new THREE.LineBasicMaterial({
    color: type === 'thunderstorm' ? 0x9dc7ff : 0x70bded,
    transparent: true,
    opacity: type === 'drizzle' ? 0.48 : 0.72,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    toneMapped: false
  })
  const rain = new THREE.LineSegments(geometry, material)
  rain.renderOrder = 3

  rain.userData.update = (delta, elapsed) => {
    const array = geometry.attributes.position.array
    for (let i = 0; i < count; i++) {
      const drop = drops[i]
      drop.y -= drop.speed * delta
      if (drop.y < 0.025) {
        const [x, z] = randomDisk(type === 'drizzle' ? 0.16 : 0.22)
        drop.x = x
        drop.z = z
        drop.y = 0.34 + Math.random() * 0.14
      }
      const gust = Math.sin(elapsed * 1.8 + drop.phase) * wind * 0.18
      const offset = i * 6
      array[offset] = drop.x
      array[offset + 1] = drop.y
      array[offset + 2] = drop.z
      array[offset + 3] = drop.x + wind * drop.length + gust
      array[offset + 4] = drop.y + drop.length
      array[offset + 5] = drop.z - wind * drop.length * 0.35
    }
    geometry.attributes.position.needsUpdate = true
  }

  return rain
}

function createSnow() {
  const count = 72
  const positions = new Float32Array(count * 3)
  const flakes = []

  for (let i = 0; i < count; i++) {
    const [x, z] = randomDisk(0.23)
    flakes.push({
      x,
      y: 0.04 + Math.random() * 0.4,
      z,
      speed: 0.045 + Math.random() * 0.055,
      drift: 0.014 + Math.random() * 0.018,
      phase: Math.random() * Math.PI * 2
    })
  }

  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
  const material = new THREE.PointsMaterial({
    color: 0xf2fbff,
    size: 0.026,
    sizeAttenuation: true,
    transparent: true,
    opacity: 0.88,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    toneMapped: false
  })
  const snow = new THREE.Points(geometry, material)
  snow.renderOrder = 3

  snow.userData.update = (delta, elapsed) => {
    const array = geometry.attributes.position.array
    for (let i = 0; i < count; i++) {
      const flake = flakes[i]
      flake.y -= flake.speed * delta
      if (flake.y < 0.025) {
        const [x, z] = randomDisk(0.23)
        flake.x = x
        flake.z = z
        flake.y = 0.36 + Math.random() * 0.1
      }
      const offset = i * 3
      array[offset] = flake.x + Math.sin(elapsed * 1.25 + flake.phase) * flake.drift
      array[offset + 1] = flake.y
      array[offset + 2] = flake.z + Math.cos(elapsed * 0.9 + flake.phase) * flake.drift
    }
    geometry.attributes.position.needsUpdate = true
  }

  return snow
}

function createCloudBank(type = 'clouds') {
  const group = new THREE.Group()
  const dark = type === 'thunderstorm'
  const geometry = new THREE.SphereGeometry(0.075, 12, 8)
  const material = new THREE.MeshStandardMaterial({
    color: dark ? 0x7180a6 : 0xdce7f1,
    roughness: 1,
    transparent: true,
    opacity: dark ? 0.76 : 0.68,
    depthWrite: false
  })
  const puffData = [
    [-0.10, 0.16, 0.00, 1.0],
    [-0.04, 0.19, 0.01, 1.25],
    [0.04, 0.18, -0.01, 1.35],
    [0.11, 0.16, 0.01, 0.92],
    [0.00, 0.15, 0.035, 1.15]
  ]

  puffData.forEach(([x, y, z, scale]) => {
    const puff = new THREE.Mesh(geometry, material)
    puff.position.set(x, y, z)
    puff.scale.set(scale * 1.25, scale * 0.72, scale)
    group.add(puff)
  })

  group.userData.update = (_delta, elapsed) => {
    group.position.x = Math.sin(elapsed * 0.22 + group.userData.phase) * 0.018
    group.children.forEach((puff, index) => {
      const breathe = 1 + Math.sin(elapsed * 0.65 + index) * 0.025
      puff.scale.y = puff.userData.baseScaleY * breathe
    })
  }
  group.userData.phase = Math.random() * Math.PI * 2
  group.children.forEach(puff => { puff.userData.baseScaleY = puff.scale.y })
  return group
}

function createFog() {
  const group = new THREE.Group()
  const geometry = new THREE.RingGeometry(0.045, 0.2, 48)
  for (let i = 0; i < 3; i++) {
    const material = new THREE.MeshBasicMaterial({
      color: 0xc8d3d8,
      transparent: true,
      opacity: 0.16 - i * 0.025,
      side: THREE.DoubleSide,
      depthWrite: false,
      toneMapped: false
    })
    const ring = new THREE.Mesh(geometry, material)
    ring.rotation.x = -Math.PI / 2
    ring.position.y = 0.06 + i * 0.055
    ring.scale.setScalar(0.74 + i * 0.17)
    ring.userData.phase = i * 1.8 + Math.random()
    group.add(ring)
  }
  group.userData.update = (_delta, elapsed) => {
    group.children.forEach((ring, index) => {
      ring.position.x = Math.sin(elapsed * (0.2 + index * 0.035) + ring.userData.phase) * 0.055
      ring.material.opacity = 0.105 + Math.sin(elapsed * 0.36 + index) * 0.03
    })
  }
  return group
}

function createLightning() {
  const points = []
  const segments = 7
  for (let i = 0; i <= segments; i++) {
    const progress = i / segments
    points.push(new THREE.Vector3(
      (Math.random() - 0.5) * 0.045,
      0.17 - progress * 0.145,
      (Math.random() - 0.5) * 0.025
    ))
  }
  const geometry = new THREE.BufferGeometry().setFromPoints(points)
  const material = new THREE.LineBasicMaterial({
    color: 0xd9e4ff,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    toneMapped: false
  })
  const bolt = new THREE.Line(geometry, material)
  bolt.renderOrder = 4
  bolt.userData.update = (_delta, elapsed) => {
    const cycle = (elapsed + bolt.userData.phase) % 4.6
    material.opacity = cycle < 0.07 || (cycle > 0.14 && cycle < 0.19) ? 1 : 0
  }
  bolt.userData.phase = Math.random() * 3
  return bolt
}

export function createWeatherEffect(position, type) {
  const effect = alignToSurface(new THREE.Group(), position)
  effect.name = `weather-${type}`
  effect.userData.type = type

  if (['rain', 'drizzle', 'thunderstorm'].includes(type)) {
    effect.add(createRain(type))
    effect.add(createCloudBank(type))
  }
  if (type === 'snow') effect.add(createSnow())
  if (type === 'clouds') effect.add(createCloudBank(type))
  if (type === 'thunderstorm') {
    effect.add(createLightning())
  }
  if (type === 'fog') effect.add(createFog())

  return effect
}

export function createCityMarker(position, color = 0xffffff) {
  const marker = alignToSurface(new THREE.Group(), position)

  const core = new THREE.Mesh(
    new THREE.SphereGeometry(0.026, 12, 12),
    new THREE.MeshBasicMaterial({ color, toneMapped: false })
  )
  core.position.y = 0.015
  marker.add(core)

  const halo = new THREE.Mesh(
    new THREE.RingGeometry(0.037, 0.052, 24),
    new THREE.MeshBasicMaterial({
      color,
      transparent: true,
      opacity: 0.62,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      toneMapped: false
    })
  )
  halo.rotation.x = -Math.PI / 2
  halo.position.y = 0.012
  marker.add(halo)

  const hitTarget = new THREE.Mesh(
    new THREE.SphereGeometry(0.085, 8, 8),
    new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
  )
  hitTarget.position.y = 0.025
  marker.add(hitTarget)

  marker.userData.update = (_delta, elapsed) => {
    const pulse = 1 + Math.sin(elapsed * 2.2 + marker.userData.phase) * 0.22
    halo.scale.setScalar(pulse)
    halo.material.opacity = 0.38 + (pulse - 0.78) * 0.55
  }
  marker.userData.phase = Math.random() * Math.PI * 2

  return marker
}

export function updateWeatherObject(object, delta, elapsed) {
  object.userData.update?.(delta, elapsed)
  object.children.forEach(child => updateWeatherObject(child, delta, elapsed))
}

export function disposeObject(object) {
  object.traverse(child => {
    child.geometry?.dispose()
    if (Array.isArray(child.material)) {
      child.material.forEach(material => material.dispose())
    } else {
      child.material?.dispose()
    }
  })
  object.removeFromParent()
}
