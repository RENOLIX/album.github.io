import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useLoader, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { ALBUMS, formatPrice } from '../data/albums.js'
import IMAGES from '../data/albums-images.json'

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
    src: album.image.srcSm,
  }
})

// L'album de mariage accroché au mur du fond (pleine résolution : on le voit de face, de près).
const END_IMG = IMAGES['11']
const END_ALBUM = {
  h: ALBUM_H,
  w: (ALBUM_H * END_IMG.w) / END_IMG.h,
  y: FRAME_Y + 0.12,
  src: import.meta.env.BASE_URL + END_IMG.src,
}
const TEXTURE_SRCS = [...FRAMES.map((f) => f.src), END_ALBUM.src]

// Précharge les albums dès que le module est chargé.
useLoader.preload(THREE.TextureLoader, TEXTURE_SRCS)

/* ------------------------------------------------------------------ */
/* Textures dessinées (ombre portée, cartels, lettrage)              */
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

function drawCartel(canvas, { title, meta, price }) {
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
}

function Cartel({ album, fontsReady, ...props }) {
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
    })
    texture.needsUpdate = true
  }, [album, fontsReady, canvas, texture])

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
function Picture({ frame, tex }) {
  return (
    <mesh position={[0, 0, 0.03]}>
      <planeGeometry args={[frame.w, frame.h]} />
      <meshBasicMaterial map={tex} toneMapped={false} transparent alphaTest={0.05} />
    </mesh>
  )
}

/* Placement d'un album. Sur écran en hauteur le couloir est resserré (narrow) : on pivote alors
   chaque album vers le visiteur (turn) pour qu'il soit vu presque de face, et on l'écarte du mur
   d'autant. Le groupe est contre-étiré (1/narrow) pour que l'album garde ses vraies proportions. */
function placement(frame, inset, narrow, turn) {
  const s = frame.side === 'L' ? -1 : 1
  const out = turn ? (frame.w / 2) * Math.sin(turn) + 0.06 : 0
  return {
    x: s * (W - inset) - (s * out) / narrow,
    ry: -s * (Math.PI / 2 - turn),
    scale: [1 / narrow, 1, 1],
  }
}

/* Reflet de l'album dans le sol brillant : une copie retournée, très pâle. */
function Reflection({ frame, tex, narrow, turn }) {
  const { x, ry, scale } = placement(frame, 0.14, narrow, turn)
  return (
    <group position={[x, 0, frame.z]} scale={scale}>
    <mesh position={[0, -FRAME_Y, 0]} rotation={[0, ry, 0]} scale={[1, -1, 1]}>
      <planeGeometry args={[frame.w, frame.h]} />
      <meshBasicMaterial
        map={tex}
        toneMapped={false}
        transparent
        opacity={0.85}
        depthWrite={false}
        side={THREE.DoubleSide}
      />
    </mesh>
    </group>
  )
}

function Frame({ frame, tex, shadowTex, fontsReady, onOpen, narrow, turn }) {
  const inner = useRef()
  const [hovered, setHovered] = useState(false)
  const { w, h } = frame

  useFrame((state, dt) => {
    const g = inner.current
    if (!g) return
    const target = hovered ? 0.16 : 0
    g.position.z = THREE.MathUtils.damp(g.position.z, target, 9, Math.min(dt, 0.1))
    if (Math.abs(g.position.z - target) > 0.001) state.invalidate()
  })

  useEffect(() => () => (document.body.style.cursor = ''), [])

  const { x, ry, scale } = placement(frame, 0.11, narrow, turn)

  return (
    <group position={[x, FRAME_Y, frame.z]} scale={scale}>
    <group rotation={[0, ry, 0]}>
      {/* ombre douce sur le mur (seulement quand l'album est à plat contre le mur) */}
      {!turn && (
        <mesh position={[0.05, -0.16, -0.1]} renderOrder={1}>
          <planeGeometry args={[w * 1.6, h * 1.6]} />
          <meshBasicMaterial map={shadowTex} transparent opacity={hovered ? 0.45 : 0.32} depthWrite={false} />
        </mesh>
      )}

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
        <Picture frame={frame} tex={tex} />
      </group>

      <Cartel album={frame.album} fontsReady={fontsReady} position={[-w / 2 + 0.22, -h / 2 - 0.32, -0.092]} />
    </group>
    </group>
  )
}

/* Le mur du fond : l'album de mariage, et une phrase en lettres collées au mur au-dessus */
const LETTERING = { w: 3.3, h: 0.56 }

function useLettering(fontsReady) {
  const canvas = useMemo(() => {
    const c = document.createElement('canvas')
    c.width = 1650
    c.height = 280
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
    const { width: w, height: h } = canvas
    ctx.clearRect(0, 0, w, h)
    ctx.textAlign = 'center'
    ctx.textBaseline = 'alphabetic'
    ctx.fillStyle = '#1b1b1a'
    if ('fontStretch' in ctx) ctx.fontStretch = 'ultra-expanded'
    if ('letterSpacing' in ctx) ctx.letterSpacing = '22px'
    ctx.font = `800 92px ${FONT}`
    ctx.fillText('SUBLIMAX', w / 2, 112)
    if ('fontStretch' in ctx) ctx.fontStretch = 'normal'
    if ('letterSpacing' in ctx) ctx.letterSpacing = '1px'
    ctx.fillStyle = '#4a4844'
    ctx.font = `400 58px ${FONT}`
    ctx.fillText('La meilleure boutique pour vos albums de mariage', w / 2, 222)
    texture.needsUpdate = true
  }, [fontsReady, canvas, texture])
  return texture
}

function EndWall({ tex, shadowTex, fontsReady, narrow }) {
  const lettering = useLettering(fontsReady)
  const { w, h, y } = END_ALBUM
  // Annule le resserrement du couloir (portrait) : le mur du fond est vu de face, il ne doit pas être écrasé.
  return (
    <group position={[0, 0, END_Z]} scale={[1 / narrow, 1, 1]}>
      <group position={[0, y, 0.12]}>
        <mesh position={[0.06, -0.18, -0.1]}>
          <planeGeometry args={[w * 1.6, h * 1.6]} />
          <meshBasicMaterial map={shadowTex} transparent opacity={0.32} depthWrite={false} />
        </mesh>
        <mesh position={[0, 0, 0.03]}>
          <planeGeometry args={[w, h]} />
          <meshBasicMaterial map={tex} toneMapped={false} transparent alphaTest={0.05} />
        </mesh>
      </group>
      {/* lettres collées au mur */}
      <mesh position={[0, y + h / 2 + 0.5, 0.01]}>
        <planeGeometry args={[LETTERING.w, LETTERING.h]} />
        <meshBasicMaterial map={lettering} transparent toneMapped={false} depthWrite={false} />
      </mesh>
      {/* reflet dans le sol */}
      <mesh position={[0, -y, 0.15]} scale={[1, -1, 1]}>
        <planeGeometry args={[w, h]} />
        <meshBasicMaterial
          map={tex}
          toneMapped={false}
          transparent
          opacity={0.85}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  )
}

/* ------------------------------------------------------------------ */
/* Murs, sol, plafond                                                   */
/* ------------------------------------------------------------------ */
function Hall() {
  const glow = useGlowTexture()
  return (
    <>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, MID_Z]} renderOrder={2}>
        <planeGeometry args={[W * 2, LEN]} />
        {/* sol laqué : légèrement transparent pour laisser voir les reflets en dessous */}
        <meshBasicMaterial color="#dcdad5" transparent opacity={0.8} depthWrite={false} />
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
      {/* leurs reflets dans le sol */}
      {[-1.1, 1.1].map((x) => (
        <mesh key={x} rotation={[-Math.PI / 2, 0, 0]} position={[x, -H + 0.01, MID_Z]}>
          <planeGeometry args={[0.5, LEN]} />
          <meshBasicMaterial map={glow} transparent opacity={1} depthWrite={false} toneMapped={false} />
        </mesh>
      ))}
    </>
  )
}

/* ------------------------------------------------------------------ */
/* Caméra pilotée par le défilement                                     */
/* ------------------------------------------------------------------ */
function Rig({ progress, pointer, reduced }) {
  const { camera, size, invalidate } = useThree()

  // Rendu à la demande : on ne redessine que quand on défile ou qu'on bouge la souris.
  useEffect(() => {
    const wake = () => invalidate()
    window.addEventListener('scroll', wake, { passive: true })
    window.addEventListener('pointermove', wake, { passive: true })
    return () => {
      window.removeEventListener('scroll', wake)
      window.removeEventListener('pointermove', wake)
    }
  }, [invalidate])

  useEffect(() => {
    camera.rotation.order = 'YXZ'
    camera.position.set(0, CAM_Y, CAM_START)
  }, [camera])

  useEffect(() => {
    const portrait = size.width / size.height < 0.85
    camera.fov = portrait ? 74 : 56
    camera.updateProjectionMatrix()
  }, [camera, size])

  useFrame((state, dt) => {
    const d = Math.min(dt, 0.1)
    const target = THREE.MathUtils.lerp(CAM_START, CAM_END, progress.current)
    camera.position.z = THREE.MathUtils.damp(camera.position.z, target, 3.4, d)
    if (!reduced) {
      camera.rotation.y = THREE.MathUtils.damp(camera.rotation.y, -pointer.current.x * 0.11, 2.4, d)
      camera.rotation.x = THREE.MathUtils.damp(camera.rotation.x, pointer.current.y * 0.035, 2.4, d)
    }
    const moving =
      Math.abs(camera.position.z - target) > 0.002 ||
      (!reduced &&
        (Math.abs(camera.rotation.y + pointer.current.x * 0.11) > 0.0005 ||
          Math.abs(camera.rotation.x - pointer.current.y * 0.035) > 0.0005))
    if (moving) state.invalidate()
  })
  return null
}

function useFontsReady() {
  const [ready, setReady] = useState(false)
  useEffect(() => {
    let alive = true
    Promise.all([document.fonts.load(`640 46px ${FONT}`), document.fonts.load(`400 29px ${FONT}`)])
      .catch(() => {})
      .finally(() => alive && setReady(true))
    return () => {
      alive = false
    }
  }, [])
  return ready
}

function Scene({ progress, pointer, onOpen, reduced, onReady }) {
  const shadowTex = useShadowTexture()
  const fontsReady = useFontsReady()
  const textures = useLoader(THREE.TextureLoader, TEXTURE_SRCS)
  const { gl, scene, camera, invalidate, size } = useThree()
  // Écran en hauteur : on resserre le couloir (les albums sont sur les murs, donc pas déformés).
  const narrow = size.width / size.height < 0.85 ? 0.62 : 1
  const turn = narrow < 1 ? 0.62 : 0 // ~35° vers le visiteur sur téléphone

  // Envoie toutes les textures à la carte graphique et compile les shaders d'un coup,
  // avant la première image : plus d'à-coups quand on commence à défiler.
  const world = useRef()
  const [shown, setShown] = useState(false)
  useLayoutEffect(() => {
    let alive = true
    const nextFrame = () => new Promise((r) => requestAnimationFrame(r))
    gl.debug.checkShaderErrors = false // évite les lectures bloquantes du pilote graphique
    const aniso = Math.min(8, gl.capabilities.getMaxAnisotropy())
    ;(async () => {
      // une texture par image, pour ne jamais bloquer la page plus de quelques millisecondes
      for (const t of textures) {
        if (!alive) return
        t.colorSpace = THREE.SRGBColorSpace
        t.anisotropy = aniso
        gl.initTexture(t)
        await nextFrame()
      }
      if (!alive || !world.current) return
      // Premier affichage fait en coulisse (le canvas est encore transparent), un objet par image :
      // chaque shader est compilé et finalisé sans jamais geler la page.
      world.current.visible = true
      const meshes = []
      world.current.traverse((o) => o.isMesh && meshes.push(o))
      meshes.forEach((m) => (m.visible = false))
      for (const m of meshes) {
        if (!alive) return
        m.visible = true
        const t0 = performance.now()
        gl.render(scene, camera)
        if (performance.now() - t0 > 6) await nextFrame()
      }
      if (!alive) return
      setShown(true)
      invalidate()
      onReady?.()
    })()
    return () => {
      alive = false
    }
  }, [textures, gl, scene, camera, invalidate, onReady])
  return (
    <>
      <color attach="background" args={[FOG]} />
      <fog attach="fog" args={[FOG, 8, 58]} />
      <Rig progress={progress} pointer={pointer} reduced={reduced} />
      {/* caché tant que les textures ne sont pas prêtes sur la carte graphique */}
      <group ref={world} visible={shown} scale={[narrow, 1, 1]}>
        <Hall />
        {FRAMES.map((f, i) => (
          <Reflection key={'r' + f.key} frame={f} tex={textures[i]} narrow={narrow} turn={turn} />
        ))}
        {FRAMES.map((f, i) => (
          <Frame
            key={f.key}
            frame={f}
            tex={textures[i]}
            shadowTex={shadowTex}
            fontsReady={fontsReady}
            onOpen={onOpen}
            narrow={narrow}
            turn={turn}
          />
        ))}
        <EndWall tex={textures[FRAMES.length]} shadowTex={shadowTex} fontsReady={fontsReady} narrow={narrow} />
      </group>
    </>
  )
}

export default function Corridor({ progress, pointer, onOpen, active, reduced }) {
  const [ready, setReady] = useState(false)
  const onReady = useCallback(() => setReady(true), [])
  // Net sur les écrans haute densité, sans dépasser 2 (au-delà, le coût explose pour un gain invisible).
  const dpr = typeof window === 'undefined' ? 1 : Math.min(window.devicePixelRatio || 1, 2)
  return (
    <Canvas
      className={`corridor-canvas${ready ? ' is-ready' : ''}`}
      flat
      dpr={dpr}
      frameloop={active ? 'demand' : 'never'}
      camera={{ fov: 56, near: 0.1, far: 80, position: [0, CAM_Y, CAM_START] }}
      gl={{ antialias: dpr < 2, powerPreference: 'high-performance', stencil: false }}
      aria-hidden="true"
    >
      <Scene progress={progress} pointer={pointer} onOpen={onOpen} reduced={reduced} onReady={onReady} />
    </Canvas>
  )
}
