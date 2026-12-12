import { Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { MeshReflectorMaterial, useTexture } from '@react-three/drei'
import * as THREE from 'three'
import { ALBUMS, formatPrice } from '../data/albums.js'

/* ------------------------------------------------------------------ */
/* Géométrie du couloir (unités ≈ mètres)                              */
/* ------------------------------------------------------------------ */
export const W = 3.4 // demi-largeur
export const H = 4.4 // hauteur sous plafond
export const BAY = 4.6 // distance entre deux albums successifs (murs alternés)
const FRAME_Y = 2.05
const ALBUM_H = 2.35 // hauteur d'un album accroché
const CAM_Y = 1.62
export const END_Z = -(ALBUMS.length - 1) * BAY - 14
export const CAM_START = 7
export const CAM_END = END_Z + 6.4
const ENTRY_Z = CAM_START + 6
const LEN = ENTRY_Z - END_Z
const MID_Z = (ENTRY_Z + END_Z) / 2

const WALL = '#efeeeb'
const FOG = '#e6e5e1' // brume claire, pas blanche

export const FRAMES = ALBUMS.map((album, i) => {
  const { w: pw, h: ph, src } = album.image
  return {
    key: album.id,
    album,
    side: i % 2 === 0 ? 'R' : 'L', // le premier à droite : le titre reste lisible à gauche
    z: -i * BAY,
    w: (ALBUM_H * pw) / ph,
    h: ALBUM_H,
    src,
  }
})

// Précharge les albums dès que le module est chargé.
FRAMES.forEach((f) => useTexture.preload(f.src))

/* ------------------------------------------------------------------ */
/* Textures dessinées (ombre portée, cartels, cadre vide)              */
/* ------------------------------------------------------------------ */
function useShadowTexture() {
  return useMemo(() => {
    const c = document.createElement('canvas')
    c.width = c.height = 256
    const ctx = c.getContext('2d')
    ctx.filter = 'blur(22px)'
    ctx.fillStyle = '#000'
    ctx.fillRect(48, 48, 160, 160)
    const t = new THREE.CanvasTexture(c)
    t.colorSpace = THREE.SRGBColorSpace
    return t
  }, [])
}

function useGlowTexture() {
  return useMemo(() => {
    const c = document.createElement('canvas')
    c.width = 64
    c.height = 4
    const ctx = c.getContext('2d')
    const g = ctx.createLinearGradient(0, 0, 64, 0)
    g.addColorStop(0, 'rgba(255,255,255,0)')
    g.addColorStop(0.5, 'rgba(255,255,255,1)')
    g.addColorStop(1, 'rgba(255,255,255,0)')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, 64, 4)
    return new THREE.CanvasTexture(c)
  }, [])
}

const FONT = '"Archivo Variable", "Archivo", system-ui, sans-serif'

function drawCartel(canvas, { title, meta, price, dot }) {
  const ctx = canvas.getContext('2d')
  const { width: w, height: h } = canvas
  ctx.clearRect(0, 0, w, h)
  ctx.fillStyle = '#ffffff'
  ctx.fillRect(0, 0, w, h)
  ctx.strokeStyle = '#dcdad5'
  ctx.lineWidth = 3
  ctx.strokeRect(1.5, 1.5, w - 3, h - 3)
  if ('fontStretch' in ctx) ctx.fontStretch = 'semi-expanded'
  ctx.textBaseline = 'alphabetic'
  let size = 46
  ctx.font = `640 ${size}px ${FONT}`
  while (ctx.measureText(title).width > w - 120 && size > 30) {
    size -= 2
    ctx.font = `640 ${size}px ${FONT}`
  }
  ctx.fillStyle = '#141414'
  ctx.fillText(title, 34, 84)
  if ('fontStretch' in ctx) ctx.fontStretch = 'normal'
  ctx.font = `400 29px ${FONT}`
  ctx.fillStyle = '#56544f'
  ctx.fillText(meta, 34, 134)
  ctx.fillStyle = '#141414'
  ctx.font = `600 34px ${FONT}`
  ctx.fillText(price, 34, h - 40)
  if (dot) {
    ctx.fillStyle = '#d4231c'
    ctx.beginPath()
    ctx.arc(w - 52, 58, 19, 0, Math.PI * 2)
    ctx.fill()
  }
}

function Cartel({ album, dot, fontsReady, ...props }) {
  const canvas = useMemo(() => {
    const c = document.createElement('canvas')
    c.width = 512
    c.height = 300
    return c
  }, [])
  const texture = useMemo(() => {
    const t = new THREE.CanvasTexture(canvas)
    t.colorSpace = THREE.SRGBColorSpace
    t.anisotropy = 8
    return t
  }, [canvas])

  useEffect(() => {
    drawCartel(canvas, {
      title: album.name,
      meta: album.specs[0],
      price: formatPrice(album.price),
      dot,
    })
    texture.needsUpdate = true
  }, [album, dot, fontsReady, canvas, texture])

  return (
    <mesh {...props}>
      <boxGeometry args={[0.44, 0.258, 0.012]} />
      <meshBasicMaterial attach="material-0" color="#e8e7e3" />
      <meshBasicMaterial attach="material-1" color="#e8e7e3" />
      <meshBasicMaterial attach="material-2" color="#e8e7e3" />
      <meshBasicMaterial attach="material-3" color="#e8e7e3" />
      <meshBasicMaterial attach="material-4" map={texture} toneMapped={false} />
      <meshBasicMaterial attach="material-5" color="#e8e7e3" />
    </mesh>
  )
}

/* ------------------------------------------------------------------ */
/* Un album accroché au mur                                            */
/* ------------------------------------------------------------------ */
function Picture({ frame }) {
  const tex = useTexture(frame.src)
  useMemo(() => {
    tex.colorSpace = THREE.SRGBColorSpace
    tex.anisotropy = 8
  }, [tex])
  return (
    <mesh position={[0, 0, 0.03]}>
      <planeGeometry args={[frame.w, frame.h]} />
      <meshBasicMaterial map={tex} toneMapped={false} transparent alphaTest={0.05} />
    </mesh>
  )
}

function Frame({ frame, shadowTex, dot, fontsReady, onOpen }) {
  const inner = useRef()
  const [hovered, setHovered] = useState(false)
  const { w, h } = frame

  useFrame((_, dt) => {
    const g = inner.current
    if (!g) return
    g.position.z = THREE.MathUtils.damp(g.position.z, hovered ? 0.16 : 0, 9, dt)
  })

  useEffect(() => () => (document.body.style.cursor = ''), [])

  const x = frame.side === 'L' ? -W + 0.11 : W - 0.11
  const ry = frame.side === 'L' ? Math.PI / 2 : -Math.PI / 2

  return (
    <group position={[x, FRAME_Y, frame.z]} rotation={[0, ry, 0]}>
      {/* ombre douce sur le mur */}
      <mesh position={[0.05, -0.16, -0.1]} renderOrder={1}>
        <planeGeometry args={[w * 1.6, h * 1.6]} />
        <meshBasicMaterial map={shadowTex} transparent opacity={hovered ? 0.45 : 0.32} depthWrite={false} />
      </mesh>

      <group
        ref={inner}
        onPointerOver={(e) => {
          e.stopPropagation()
          setHovered(true)
          document.body.style.cursor = 'pointer'
        }}
        onPointerOut={() => {
          setHovered(false)
          document.body.style.cursor = ''
        }}
        onClick={(e) => {
          e.stopPropagation()
          onOpen(frame.album.id)
        }}
      >
        <Suspense fallback={null}>
          <Picture frame={frame} />
        </Suspense>
      </group>

      <Cartel
        album={frame.album}
        dot={dot}
        fontsReady={fontsReady}
        position={[-w / 2 + 0.22, -h / 2 - 0.32, -0.092]}
      />
    </group>
  )
}

/* Le mur du fond : un cadre vide, « votre album » */
function EmptyFrame({ shadowTex, fontsReady }) {
  const canvas = useMemo(() => {
    const c = document.createElement('canvas')
    c.width = 600
    c.height = 760
    return c
  }, [])
  const texture = useMemo(() => {
    const t = new THREE.CanvasTexture(canvas)
    t.colorSpace = THREE.SRGBColorSpace
    t.anisotropy = 8
    return t
  }, [canvas])

  useEffect(() => {
    const ctx = canvas.getContext('2d')
    ctx.fillStyle = '#fbfbfa'
    ctx.fillRect(0, 0, 600, 760)
    ctx.fillStyle = '#efeeeb'
    ctx.fillRect(90, 110, 420, 540)
    ctx.setLineDash([14, 12])
    ctx.strokeStyle = '#a9a6a0'
    ctx.lineWidth = 3
    ctx.strokeRect(90, 110, 420, 540)
    ctx.setLineDash([])
    ctx.fillStyle = '#6a6862'
    ctx.textAlign = 'center'
    if ('fontStretch' in ctx) ctx.fontStretch = 'expanded'
    ctx.font = `600 34px ${FONT}`
    ctx.fillText('VOS PHOTOS', 300, 372)
    if ('fontStretch' in ctx) ctx.fontStretch = 'normal'
    ctx.font = `400 26px ${FONT}`
    ctx.fillText('ici, bientôt', 300, 414)
    texture.needsUpdate = true
  }, [fontsReady, canvas, texture])

  const w = 1.9
  const h = 2.4
  return (
    <group position={[0, FRAME_Y + 0.12, END_Z + 0.12]}>
      <mesh position={[0.06, -0.18, -0.1]}>
        <planeGeometry args={[(w + 0.08) * 1.6, (h + 0.08) * 1.6]} />
        <meshBasicMaterial map={shadowTex} transparent opacity={0.28} depthWrite={false} />
      </mesh>
      <mesh>
        <boxGeometry args={[w + 0.07, h + 0.07, 0.05]} />
        <meshStandardMaterial color="#121212" roughness={0.5} />
      </mesh>
      <mesh position={[0, 0, 0.027]}>
        <planeGeometry args={[w, h]} />
        <meshBasicMaterial map={texture} toneMapped={false} />
      </mesh>
    </group>
  )
}

/* ------------------------------------------------------------------ */
/* Murs, sol, plafond                                                   */
/* ------------------------------------------------------------------ */
function Hall({ compact }) {
  const glow = useGlowTexture()
  return (
    <>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, MID_Z]}>
        <planeGeometry args={[W * 2, LEN]} />
        <MeshReflectorMaterial
          resolution={compact ? 256 : 768}
          blur={compact ? [120, 40] : [420, 110]}
          mixBlur={1}
          mixStrength={compact ? 0.35 : 0.45}
          mixContrast={1}
          mirror={0.45}
          depthScale={0.5}
          minDepthThreshold={0.5}
          maxDepthThreshold={1.3}
          roughness={1}
          metalness={0}
          color="#d8d6d1"
        />
      </mesh>

      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, H, MID_Z]}>
        <planeGeometry args={[W * 2, LEN]} />
        <meshBasicMaterial color="#e3e2de" />
      </mesh>

      <mesh rotation={[0, Math.PI / 2, 0]} position={[-W, H / 2, MID_Z]}>
        <planeGeometry args={[LEN, H]} />
        <meshBasicMaterial color={WALL} />
      </mesh>
      <mesh rotation={[0, -Math.PI / 2, 0]} position={[W, H / 2, MID_Z]}>
        <planeGeometry args={[LEN, H]} />
        <meshBasicMaterial color={WALL} />
      </mesh>
      <mesh position={[0, H / 2, END_Z]}>
        <planeGeometry args={[W * 2, H]} />
        <meshBasicMaterial color="#ebeae6" />
      </mesh>

      {/* joints creux au pied des murs */}
      {[-1, 1].map((s) => (
        <mesh key={s} rotation={[0, (-s * Math.PI) / 2, 0]} position={[s * (W - 0.003), 0.0225, MID_Z]}>
          <planeGeometry args={[LEN, 0.045]} />
          <meshBasicMaterial color="#d6d3cd" />
        </mesh>
      ))}
      <mesh position={[0, 0.0225, END_Z + 0.003]}>
        <planeGeometry args={[W * 2, 0.045]} />
        <meshBasicMaterial color="#d6d3cd" />
      </mesh>

      {/* deux rubans lumineux au plafond */}
      {[-1.1, 1.1].map((x) => (
        <group key={x}>
          <mesh rotation={[Math.PI / 2, 0, 0]} position={[x, H - 0.004, MID_Z]}>
            <planeGeometry args={[0.07, LEN]} />
            <meshBasicMaterial color="#ffffff" toneMapped={false} />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]} position={[x, H - 0.008, MID_Z]}>
            <planeGeometry args={[0.9, LEN]} />
            <meshBasicMaterial map={glow} transparent opacity={0.55} depthWrite={false} toneMapped={false} />
          </mesh>
        </group>
      ))}
    </>
  )
}

/* ------------------------------------------------------------------ */
/* Caméra pilotée par le défilement                                     */
/* ------------------------------------------------------------------ */
function Rig({ progress, pointer, reduced }) {
  const { camera, size } = useThree()

  useEffect(() => {
    camera.rotation.order = 'YXZ'
    camera.position.set(0, CAM_Y, CAM_START)
  }, [camera])

  useEffect(() => {
    const portrait = size.width / size.height < 0.85
    camera.fov = portrait ? 74 : 56
    camera.updateProjectionMatrix()
  }, [camera, size])

  useFrame((_, dt) => {
    const d = Math.min(dt, 0.1)
    const target = THREE.MathUtils.lerp(CAM_START, CAM_END, progress.current)
    camera.position.z = THREE.MathUtils.damp(camera.position.z, target, 3.4, d)
    if (!reduced) {
      camera.rotation.y = THREE.MathUtils.damp(camera.rotation.y, -pointer.current.x * 0.11, 2.4, d)
      camera.rotation.x = THREE.MathUtils.damp(camera.rotation.x, pointer.current.y * 0.035, 2.4, d)
    }
  })
  return null
}

function useFontsReady() {
  const [ready, setReady] = useState(false)
  useEffect(() => {
    let alive = true
    Promise.all([
      document.fonts.load(`640 46px ${FONT}`),
      document.fonts.load(`400 29px ${FONT}`),
    ])
      .catch(() => {})
      .finally(() => alive && setReady(true))
    return () => {
      alive = false
    }
  }, [])
  return ready
}

function Scene({ progress, pointer, inCart, onOpen, compact, reduced }) {
  const shadowTex = useShadowTexture()
  const fontsReady = useFontsReady()
  return (
    <>
      <color attach="background" args={[FOG]} />
      <fog attach="fog" args={[FOG, 8, compact ? 52 : 62]} />
      <ambientLight intensity={3.1} />
      <directionalLight position={[0, 6, 4]} intensity={1.1} />
      <Rig progress={progress} pointer={pointer} reduced={reduced} />
      <Hall compact={compact} />
      {FRAMES.map((f) => (
        <Frame
          key={f.key}
          frame={f}
          shadowTex={shadowTex}
          dot={inCart.has(f.album.id)}
          fontsReady={fontsReady}
          onOpen={onOpen}
        />
      ))}
      <EmptyFrame shadowTex={shadowTex} fontsReady={fontsReady} />
    </>
  )
}

export default function Corridor({ progress, pointer, inCart, onOpen, active, compact, reduced }) {
  return (
    <Canvas
      className="corridor-canvas"
      flat
      dpr={[1, compact ? 1.5 : 1.75]}
      frameloop={active ? 'always' : 'never'}
      camera={{ fov: 56, near: 0.1, far: 120, position: [0, CAM_Y, CAM_START] }}
      gl={{ antialias: true, powerPreference: 'high-performance' }}
      aria-hidden="true"
    >
      <Scene progress={progress} pointer={pointer} inCart={inCart} onOpen={onOpen} compact={compact} reduced={reduced} />
    </Canvas>
  )
}
