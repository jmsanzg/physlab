<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import * as THREE from 'three'
import { flightTime, maxHeight, trajectoryPoints } from '../lib/physics.js'
import { formatDecimal } from '../lib/format.js'

const props = defineProps({
  h0: { type: Number, required: true },
  v0: { type: Number, required: true },
  time: { type: Number, required: true },
  height: { type: Number, required: true },
})

const emit = defineEmits(['unavailable'])

const container = ref(null)
const failed = ref(false)
const ballScreen = ref(null)
const ticks = ref([])
const rulerLine = ref({ top: 0, height: 0 })

const heightText = computed(() => formatDecimal(props.height, 2))
const timeText = computed(() => formatDecimal(props.time, 2))
const sceneLabel = computed(
  () =>
    `Escena 3D: un objeto lanzado desde una azotea de ${formatDecimal(props.h0)} metros. ` +
    `A los ${timeText.value} segundos está a ${heightText.value} metros de altura.`,
)

// Medidas del mundo: 1 unidad = 1 metro.
const OBJ_X = 0.55
const OBJ_Z = 0.6
const BODY_X = -3.3
const BODY_W = 4.4
const BODY_D = 4.0
const TEX_W = 512
const TEX_H = 1024

let scene
let camera
let renderer
let resizeObserver
let ready = false

let buildingBody
let cornice
let balcony
let plinth
let roofTrimMat
let frontTexture
let sideTexture
let frontCtx
let sideCtx
let lastTexH0 = null
let lastTexFloors = null

let ball
let ring
let guideLine
let trajectory
let clouds = []
let dirLight

let viewW = 800
let viewH = 500
let topY = 40
let ballRadius = 0.5
let tickValues = []

const tealMat = () => new THREE.MeshStandardMaterial({ color: 0x0f6661, roughness: 0.72, metalness: 0.05 })

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath()
  ctx.roundRect(x, y, w, h, r)
}

function drawFacade(canvas, floors, front) {
  const ctx = canvas.getContext('2d')
  const W = canvas.width
  const H = canvas.height
  const floorH = H / floors
  const winW = W * 0.23
  const winH = floorH * 0.48

  const wall = ctx.createLinearGradient(0, 0, W, 0)
  wall.addColorStop(0, '#fbf2e5')
  wall.addColorStop(0.55, '#f3e5d0')
  wall.addColorStop(1, '#e9d8bf')
  ctx.fillStyle = wall
  ctx.fillRect(0, 0, W, H)

  const divider = Math.max(2, floorH * 0.035)
  for (let f = 0; f < floors; f++) {
    const yFloorTop = H - (f + 1) * floorH
    ctx.fillStyle = 'rgba(153, 124, 86, 0.28)'
    ctx.fillRect(0, yFloorTop, W, divider)
    ctx.fillStyle = 'rgba(255, 255, 255, 0.4)'
    ctx.fillRect(0, yFloorTop + divider, W, Math.max(1, floorH * 0.018))

    const y = yFloorTop + floorH * 0.27
    for (let col = 0; col < 2; col++) {
      const x = W * (col === 0 ? 0.16 : 0.61)
      ctx.fillStyle = '#fffaf2'
      roundRect(ctx, x - 4, y - 4, winW + 8, winH + 8, 8)
      ctx.fill()

      const lit = (f * 7 + col * 13 + (front ? 3 : 5)) % 13 === 0
      const glass = ctx.createLinearGradient(0, y, 0, y + winH)
      if (lit) {
        glass.addColorStop(0, '#ffe7a8')
        glass.addColorStop(1, '#f4c463')
      } else {
        glass.addColorStop(0, '#a8dcf5')
        glass.addColorStop(0.55, '#70b5df')
        glass.addColorStop(1, '#4a8fc4')
      }
      ctx.fillStyle = glass
      roundRect(ctx, x, y, winW, winH, 5)
      ctx.fill()

      ctx.fillStyle = 'rgba(255, 255, 255, 0.24)'
      ctx.beginPath()
      ctx.moveTo(x + winW * 0.12, y + winH * 0.82)
      ctx.lineTo(x + winW * 0.4, y + winH * 0.12)
      ctx.lineTo(x + winW * 0.6, y + winH * 0.12)
      ctx.lineTo(x + winW * 0.3, y + winH * 0.82)
      ctx.closePath()
      ctx.fill()

      ctx.fillStyle = 'rgba(255, 250, 242, 0.94)'
      ctx.fillRect(x + winW / 2 - 2, y, 4, winH)
    }
  }

  if (front) {
    const doorW = W * 0.15
    const doorH = floorH * 0.62
    const x = (W - doorW) / 2
    const y = H - doorH
    ctx.fillStyle = '#155e63'
    roundRect(ctx, x, y, doorW, doorH, 6)
    ctx.fill()
    ctx.fillStyle = '#bfe3f5'
    roundRect(ctx, x + doorW * 0.18, y + doorH * 0.14, doorW * 0.64, doorH * 0.26, 4)
    ctx.fill()
    ctx.fillStyle = '#f8c96b'
    ctx.fillRect(x + doorW * 0.5 - 3, y + doorH * 0.6, 6, 8)
    ctx.fillStyle = '#1ab394'
    roundRect(ctx, x - 16, y - 10, doorW + 32, 12, 4)
    ctx.fill()
  }
}

function drawFacades(h) {
  const floors = Math.max(2, Math.round(h / 3))
  if (lastTexH0 === h && lastTexFloors === floors) return
  lastTexH0 = h
  lastTexFloors = floors
  drawFacade(frontCtx.canvas, floors, true)
  drawFacade(sideCtx.canvas, floors, false)
  frontTexture.needsUpdate = true
  sideTexture.needsUpdate = true
}

function createCloud() {
  const group = new THREE.Group()
  const material = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.82, depthWrite: false })
  const geometry = new THREE.SphereGeometry(1, 16, 12)
  const puffs = [
    [-0.95, 0, 0, 0.62],
    [-0.3, 0.22, 0.05, 0.9],
    [0.5, 0.1, 0, 0.76],
    [1.05, -0.06, 0, 0.5],
  ]
  for (const [x, y, z, s] of puffs) {
    const puff = new THREE.Mesh(geometry, material)
    puff.position.set(x, y, z)
    puff.scale.setScalar(s)
    group.add(puff)
  }
  return group
}

function addTree(scene, x, z, scale = 1) {
  const group = new THREE.Group()
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16, 0.22, 2, 8),
    new THREE.MeshStandardMaterial({ color: 0x7c5a3d, roughness: 0.95 }),
  )
  trunk.position.y = 1
  trunk.castShadow = true
  group.add(trunk)

  const leafMat = new THREE.MeshStandardMaterial({ color: 0x4f9f68, roughness: 0.9 })
  const lightLeafMat = new THREE.MeshStandardMaterial({ color: 0x6bb77e, roughness: 0.9 })
  const blobs = [
    [0, 2.75, 0, 1.25, leafMat],
    [-0.7, 2.35, 0.1, 0.85, lightLeafMat],
    [0.72, 2.45, -0.1, 0.9, leafMat],
    [0.1, 3.5, 0, 0.8, lightLeafMat],
  ]
  for (const [bx, by, bz, r, mat] of blobs) {
    const blob = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), mat)
    blob.position.set(bx, by, bz)
    blob.castShadow = true
    blob.receiveShadow = true
    group.add(blob)
  }
  group.position.set(x, 0, z)
  group.scale.setScalar(scale)
  scene.add(group)
}

function setupScene() {
  const el = container.value
  viewW = el.clientWidth || 800
  viewH = el.clientHeight || 500

  renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' })
  renderer.setClearColor(0x000000, 0)
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
  renderer.setSize(viewW, viewH, false)
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.08
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFShadowMap
  renderer.domElement.setAttribute('aria-hidden', 'true')
  el.appendChild(renderer.domElement)

  scene = new THREE.Scene()
  camera = new THREE.PerspectiveCamera(36, viewW / viewH, 0.5, 2000)

  const hemi = new THREE.HemisphereLight(0xe8f6ff, 0x7fa37c, 1.35)
  scene.add(hemi)

  dirLight = new THREE.DirectionalLight(0xfff4e0, 2.3)
  dirLight.castShadow = true
  dirLight.shadow.mapSize.set(2048, 2048)
  dirLight.shadow.bias = -0.0004
  dirLight.shadow.normalBias = 0.025
  scene.add(dirLight)
  scene.add(dirLight.target)

  // Suelo de césped y acera.
  const grass = new THREE.Mesh(
    new THREE.PlaneGeometry(1600, 1600),
    new THREE.MeshStandardMaterial({ color: 0x8bca8d, roughness: 1 }),
  )
  grass.rotation.x = -Math.PI / 2
  grass.position.y = -0.06
  grass.receiveShadow = true
  scene.add(grass)

  const sidewalk = new THREE.Mesh(
    new THREE.BoxGeometry(15, 0.1, 10),
    new THREE.MeshStandardMaterial({ color: 0xe9e3d8, roughness: 0.95 }),
  )
  sidewalk.position.set(-1.1, -0.05, 0)
  sidewalk.receiveShadow = true
  scene.add(sidewalk)

  const curb = new THREE.Mesh(
    new THREE.BoxGeometry(15.4, 0.14, 0.25),
    new THREE.MeshStandardMaterial({ color: 0xd3ccc0, roughness: 0.95 }),
  )
  curb.position.set(-1.1, -0.06, 5.1)
  curb.receiveShadow = true
  scene.add(curb)

  addTree(scene, -7.5, -2.4, 1.1)
  addTree(scene, 4.4, -3.4, 0.95)
  addTree(scene, 7.2, -5.6, 1.35)

  // Edificio: texturas dibujadas en canvas para que las ventanas sean nítidas.
  const frontCanvas = document.createElement('canvas')
  frontCanvas.width = TEX_W
  frontCanvas.height = TEX_H
  const sideCanvas = document.createElement('canvas')
  sideCanvas.width = TEX_W
  sideCanvas.height = TEX_H
  frontCtx = frontCanvas.getContext('2d')
  sideCtx = sideCanvas.getContext('2d')
  frontTexture = new THREE.CanvasTexture(frontCanvas)
  sideTexture = new THREE.CanvasTexture(sideCanvas)
  for (const tex of [frontTexture, sideTexture]) {
    tex.colorSpace = THREE.SRGBColorSpace
    tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy())
  }

  const frontMat = new THREE.MeshStandardMaterial({ map: frontTexture, roughness: 0.88 })
  const sideMat = new THREE.MeshStandardMaterial({ map: sideTexture, roughness: 0.88 })
  roofTrimMat = tealMat()
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x14595c, roughness: 0.85 })

  buildingBody = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), [
    sideMat,
    sideMat,
    roofTrimMat,
    darkMat,
    frontMat,
    frontMat,
  ])
  buildingBody.castShadow = true
  buildingBody.receiveShadow = true
  scene.add(buildingBody)

  const corniceGeo = new THREE.BoxGeometry(1, 1, 1)
  cornice = new THREE.Mesh(corniceGeo, roofTrimMat)
  cornice.castShadow = true
  cornice.receiveShadow = true
  scene.add(cornice)

  balcony = new THREE.Mesh(corniceGeo, roofTrimMat)
  balcony.castShadow = true
  balcony.receiveShadow = true
  scene.add(balcony)

  plinth = new THREE.Mesh(corniceGeo, darkMat)
  plinth.castShadow = true
  plinth.receiveShadow = true
  scene.add(plinth)

  // Objeto, marca en el suelo y línea de altura.
  ball = new THREE.Mesh(
    new THREE.SphereGeometry(1, 36, 26),
    new THREE.MeshStandardMaterial({
      color: 0xff6b2c,
      roughness: 0.32,
      metalness: 0.04,
      emissive: 0xff4d12,
      emissiveIntensity: 0.16,
    }),
  )
  ball.castShadow = true
  scene.add(ball)

  ring = new THREE.Mesh(
    new THREE.RingGeometry(0.86, 1.04, 44),
    new THREE.MeshBasicMaterial({ color: 0xff6b2c, transparent: true, opacity: 0.78, side: THREE.DoubleSide, depthWrite: false }),
  )
  ring.rotation.x = -Math.PI / 2
  ring.position.set(OBJ_X, 0.015, OBJ_Z)
  scene.add(ring)

  guideLine = new THREE.Line(
    new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(OBJ_X, 0.02, OBJ_Z), new THREE.Vector3(OBJ_X, 1, OBJ_Z)]),
    new THREE.LineBasicMaterial({ color: 0xff6b2c, transparent: true, opacity: 0.5 }),
  )
  guideLine.frustumCulled = false
  scene.add(guideLine)

  trajectory = new THREE.Line(
    new THREE.BufferGeometry(),
    new THREE.LineDashedMaterial({ color: 0x0c5f5c, transparent: true, opacity: 0.58 }),
  )
  trajectory.frustumCulled = false
  scene.add(trajectory)

  for (let i = 0; i < 4; i++) {
    const cloud = createCloud()
    scene.add(cloud)
    clouds.push(cloud)
  }

  resizeObserver = new ResizeObserver(() => handleResize())
  resizeObserver.observe(el)
  ready = true
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value))
}

function computeVerticalLayout() {
  const hMax = Math.max(props.h0, maxHeight(props.h0, props.v0))
  const step = hMax <= 25 ? 5 : hMax <= 60 ? 10 : 20
  const topTick = Math.ceil(hMax / step) * step
  topY = topTick + 3.6
  ballRadius = clamp(topY * 0.014, 0.34, 1.1)
  tickValues = []
  for (let v = 0; v <= topTick; v += step) tickValues.push(v)
}

function layoutBuilding() {
  const h = props.h0
  const r = ballRadius
  drawFacades(h)

  buildingBody.scale.set(BODY_W, h, BODY_D)
  buildingBody.position.set(BODY_X, h / 2, 0)

  // La azotea queda a la altura física h0 (el centro de la pelota va desfasado su radio).
  cornice.scale.set(BODY_W + 0.6, r, BODY_D + 0.5)
  cornice.position.set(BODY_X, h + r / 2, 0)

  balcony.scale.set(2.7, r, 2.4)
  balcony.position.set(0.28, h + r / 2, 0.6)

  plinth.scale.set(BODY_W + 0.8, 0.36, BODY_D + 0.85)
  plinth.position.set(BODY_X, 0.18, 0)

  // Luces y sombras se adaptan a la escala de la escena.
  dirLight.position.set(26, topY * 0.85 + 32, 34)
  dirLight.target.position.set(-1, topY * 0.35, 0)
  dirLight.target.updateMatrixWorld()
  const cam = dirLight.shadow.camera
  const extent = topY * 0.72 + 7
  cam.left = -extent
  cam.right = extent
  cam.top = extent * 1.15
  cam.bottom = -extent * 0.6
  cam.near = 1
  cam.far = topY * 4 + 140
  cam.updateProjectionMatrix()
}

function layoutDecor() {
  const layout = [
    { x: -0.36, y: 0.86, z: -24, s: 0.085 },
    { x: -0.08, y: 0.95, z: -32, s: 0.058 },
    { x: 0.28, y: 0.78, z: -27, s: 0.074 },
    { x: -0.46, y: 0.67, z: -30, s: 0.05 },
  ]
  clouds.forEach((cloud, i) => {
    const c = layout[i]
    cloud.position.set(c.x * topY * 1.5, c.y * topY, c.z)
    cloud.scale.setScalar(c.s * topY)
  })
}

function layoutTrajectory() {
  const tf = flightTime(props.h0, props.v0)
  const points = trajectoryPoints(props.h0, props.v0, Math.max(tf, 0.01), 90).map(
    (p) => new THREE.Vector3(OBJ_X, p.h + ballRadius, OBJ_Z),
  )
  trajectory.geometry.dispose()
  trajectory.geometry = new THREE.BufferGeometry().setFromPoints(points)
  trajectory.material.dashSize = Math.max(0.22, topY * 0.028)
  trajectory.material.gapSize = Math.max(0.16, topY * 0.02)
  trajectory.material.needsUpdate = true
  trajectory.computeLineDistances()
}

function fitCamera() {
  const aspect = viewW / viewH || 1
  camera.aspect = aspect
  camera.fov = 36
  const halfV = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2))
  const halfH = halfV * aspect

  const yMin = -1.1
  const yMax = topY
  const centerY = (yMin + yMax) / 2
  const distV = (((yMax - yMin) / 2) * 1.12) / halfV
  const distH = 5.4 / halfH
  const radius = Math.max(distV, distH)

  const target = new THREE.Vector3(-1.3, centerY, 0.5)
  const az = THREE.MathUtils.degToRad(19)
  const el = THREE.MathUtils.degToRad(8.5)
  camera.position.set(
    target.x + radius * Math.sin(az) * Math.cos(el),
    target.y + radius * Math.sin(el),
    target.z + radius * Math.cos(az) * Math.cos(el),
  )
  camera.lookAt(target)
  camera.updateProjectionMatrix()
  camera.updateMatrixWorld(true)
}

function projectToPixels(x, y, z) {
  const v = new THREE.Vector3(x, y, z).project(camera)
  return {
    x: (v.x + 1) * 0.5 * viewW,
    y: (1 - v.y) * 0.5 * viewH,
  }
}

function updateOverlayProjection() {
  const list = tickValues.map((value) => ({
    value,
    label: `${value} m`,
    top: projectToPixels(0, value + ballRadius, 0).y,
  }))
  ticks.value = list
  const top = projectToPixels(0, tickValues.at(-1) + ballRadius, 0).y
  const bottom = projectToPixels(0, ballRadius, 0).y
  rulerLine.value = { top, height: Math.max(0, bottom - top) }
}

function render() {
  renderer.render(scene, camera)
}

function syncDynamic() {
  if (!ready) return
  const r = ballRadius
  const ballY = props.height + r
  ball.scale.setScalar(r)
  ball.position.set(OBJ_X, ballY, OBJ_Z)
  ring.scale.setScalar(r)

  const pos = guideLine.geometry.attributes.position
  pos.setXYZ(0, OBJ_X, 0.02, OBJ_Z)
  pos.setXYZ(1, OBJ_X, ballY, OBJ_Z)
  pos.needsUpdate = true

  ballScreen.value = projectToPixels(OBJ_X, ballY, OBJ_Z)
  render()
}

function rebuildForMotion() {
  if (!ready) return
  computeVerticalLayout()
  layoutBuilding()
  layoutDecor()
  layoutTrajectory()
  fitCamera()
  updateOverlayProjection()
  syncDynamic()
}

function handleResize() {
  if (!ready) return
  const el = container.value
  const w = el?.clientWidth
  const h = el?.clientHeight
  if (!w || !h) return
  viewW = w
  viewH = h
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
  renderer.setSize(w, h, false)
  fitCamera()
  updateOverlayProjection()
  syncDynamic()
}

function disposeScene() {
  if (!scene) return
  scene.traverse((obj) => {
    if (obj.geometry) obj.geometry.dispose()
    if (obj.material) {
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material]
      for (const mat of mats) {
        if (mat.map) mat.map.dispose()
        mat.dispose()
      }
    }
  })
}

onMounted(() => {
  try {
    setupScene()
    rebuildForMotion()
  } catch (error) {
    console.error('No se pudo iniciar la escena 3D:', error)
    failed.value = true
    emit('unavailable')
  }
})

onBeforeUnmount(() => {
  ready = false
  resizeObserver?.disconnect()
  if (renderer) {
    renderer.dispose()
    renderer.domElement?.remove()
  }
  disposeScene()
  scene = null
  camera = null
  renderer = null
})

watch(
  () => [props.h0, props.v0],
  () => rebuildForMotion(),
)

watch(
  () => [props.height, props.time],
  () => syncDynamic(),
)
</script>

<template>
  <div ref="container" class="height-scene" role="img" :aria-label="sceneLabel">
    <template v-if="!failed">
      <div class="scene-overlay" aria-hidden="true">
        <div
          v-if="ballScreen"
          class="scene-ball-label"
          :style="{ left: `${ballScreen.x}px`, top: `${ballScreen.y}px` }"
        >
          {{ heightText }} m
        </div>
        <div class="scene-ruler" aria-hidden="true">
          <span
            class="scene-ruler-line"
            :style="{ top: `${rulerLine.top}px`, height: `${rulerLine.height}px` }"
          ></span>
          <span
            v-for="tick in ticks"
            :key="tick.value"
            class="scene-tick"
            :style="{ top: `${tick.top}px` }"
          >
            <span class="scene-tick-label">{{ tick.label }}</span>
            <span class="scene-tick-mark"></span>
          </span>
        </div>
      </div>
    </template>
    <div v-else class="scene-fallback">
      <i class="bi bi-box"></i>
      <p>No se ha podido cargar la vista 3D en este dispositivo.</p>
      <strong>A los {{ timeText }} s, la altura es {{ heightText }} m.</strong>
    </div>
  </div>
</template>

<style scoped>
.height-scene {
  position: relative;
  width: 100%;
  height: 100%;
  overflow: hidden;
  background:
    radial-gradient(circle at 82% 12%, rgba(255, 247, 214, 0.75) 0, rgba(255, 247, 214, 0) 23%),
    linear-gradient(180deg, #78c4ef 0%, #a9dcf7 38%, #dff3fd 68%, #eaf8ff 100%);
  isolation: isolate;
}

.height-scene :deep(canvas) {
  position: absolute;
  inset: 0;
  display: block;
  width: 100%;
  height: 100%;
}

.scene-overlay {
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 2;
}

.scene-ball-label {
  position: absolute;
  transform: translate(-50%, calc(-100% - 15px));
  padding: 0.26rem 0.6rem;
  border-radius: 999px;
  background: #ff6b2c;
  border: 2px solid rgba(255, 255, 255, 0.92);
  color: #fff;
  font-size: 0.78rem;
  font-weight: 700;
  line-height: 1.2;
  letter-spacing: 0.01em;
  white-space: nowrap;
  box-shadow: 0 8px 18px rgba(154, 52, 18, 0.28);
}

.scene-ball-label::after {
  content: '';
  position: absolute;
  left: 50%;
  bottom: -7px;
  width: 10px;
  height: 10px;
  background: #ff6b2c;
  border-right: 2px solid rgba(255, 255, 255, 0.92);
  border-bottom: 2px solid rgba(255, 255, 255, 0.92);
  transform: translateX(-50%) rotate(45deg);
  border-bottom-right-radius: 2px;
}

.scene-ruler {
  position: absolute;
  top: 0;
  right: 12px;
  bottom: 0;
  width: 62px;
}

.scene-ruler-line {
  position: absolute;
  right: 3px;
  width: 2px;
  border-radius: 2px;
  background: rgba(15, 23, 42, 0.38);
}

.scene-tick {
  position: absolute;
  right: 0;
  display: flex;
  align-items: center;
  gap: 5px;
  transform: translateY(-50%);
}

.scene-tick-label {
  padding: 0.12rem 0.4rem;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.86);
  color: #1e293b;
  font-size: 0.68rem;
  font-weight: 700;
  line-height: 1.25;
  white-space: nowrap;
  box-shadow: 0 1px 4px rgba(15, 23, 42, 0.12);
  font-variant-numeric: tabular-nums;
}

.scene-tick-mark {
  width: 8px;
  height: 2px;
  background: #334155;
  border-radius: 2px;
}

.scene-fallback {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.4rem;
  padding: 1.5rem;
  text-align: center;
  color: #334155;
  background: linear-gradient(180deg, #d9effc, #eef8ee);
}

.scene-fallback i {
  font-size: 2rem;
  color: #0f8f7a;
}

.scene-fallback p {
  margin: 0;
  max-width: 300px;
  font-size: 0.9rem;
}

@media (max-width: 575.98px) {
  .scene-ruler {
    right: 8px;
    width: 56px;
  }

  .scene-tick-label {
    font-size: 0.62rem;
    padding: 0.1rem 0.32rem;
  }

  .scene-ball-label {
    font-size: 0.74rem;
    padding: 0.22rem 0.5rem;
  }
}
</style>
