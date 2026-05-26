import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import { useEffect, useMemo, useRef, useState } from 'react'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'meshoptimizer'
import * as THREE from 'three'

type GlbViewerProps = {
  paths: string[]
  intervalMs: number
  showNormals: boolean
  forceAlpha?: boolean
  lightBoost?: number
  mobile?: boolean
}

const normalMat = new THREE.MeshNormalMaterial({ side: THREE.DoubleSide })

function disposeScene(scene: THREE.Object3D) {
  scene.traverse((child) => {
    if ((child as THREE.Mesh).isMesh) {
      const mesh = child as THREE.Mesh
      mesh.geometry?.dispose()
      const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material]
      for (const m of materials) {
        if (m === normalMat) continue
        const std = m as THREE.MeshStandardMaterial
        std.map?.dispose()
        std.normalMap?.dispose()
        std.roughnessMap?.dispose()
        std.metalnessMap?.dispose()
        std.alphaMap?.dispose()
        std.aoMap?.dispose()
        std.emissiveMap?.dispose()
        std.dispose()
      }
    }
  })
}

function downscaleTexture(texture: THREE.Texture, maxSize: number): void {
  if (!texture.image) return
  const img = texture.image as HTMLImageElement | ImageBitmap
  const w = img.width ?? 0
  const h = img.height ?? 0
  if (w <= maxSize && h <= maxSize) return

  const scale = maxSize / Math.max(w, h)
  const nw = Math.round(w * scale)
  const nh = Math.round(h * scale)

  const canvas = document.createElement('canvas')
  canvas.width = nw
  canvas.height = nh
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  ctx.drawImage(img as CanvasImageSource, 0, 0, nw, nh)
  texture.image = canvas
  texture.needsUpdate = true
}

function downscaleMaterialTextures(std: THREE.MeshStandardMaterial, maxSize: number): void {
  const textures = [
    std.map,
    std.normalMap,
    std.roughnessMap,
    std.metalnessMap,
    std.aoMap,
    std.emissiveMap,
    std.alphaMap,
  ]
  for (const tex of textures) {
    if (tex) downscaleTexture(tex, maxSize)
  }
}

export default function GlbViewer({ paths, intervalMs, showNormals, forceAlpha = false, lightBoost = 1, mobile = false }: GlbViewerProps) {
  const [scenes, setScenes] = useState<THREE.Group[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [progress, setProgress] = useState(0)
  const originalMaterials = useRef<Map<THREE.Mesh, THREE.Material | THREE.Material[]>>(new Map())

  const mobileMaxTextureSize = 1024

  useEffect(() => {
    let cancelled = false
    const loader = new GLTFLoader()
    loader.setMeshoptDecoder(MeshoptDecoder)
    const loaded: THREE.Group[] = []

    let firstCenter: THREE.Vector3 | null = null

    async function loadAll() {
      for (let i = 0; i < paths.length; i++) {
        if (cancelled) return
        await new Promise((r) => setTimeout(r, 0))
        try {
          const gltf = await loader.loadAsync(paths[i])
          const clone = gltf.scene.clone(true)

          clone.traverse((child) => {
            if ((child as THREE.Mesh).isMesh) {
              const mesh = child as THREE.Mesh
              const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material]
              for (const m of materials) {
                const std = m as THREE.MeshStandardMaterial
                if (std.map) {
                  std.map.colorSpace = THREE.SRGBColorSpace
                  std.map.premultiplyAlpha = false
                }
                if (mobile) downscaleMaterialTextures(std, mobileMaxTextureSize)
                if (forceAlpha && std.map) {
                  std.transparent = true
                  std.alphaTest = 0.05
                  std.depthWrite = true
                  std.opacity = 1.0
                  std.alphaMap = std.map
                  std.toneMapped = false
                  std.color.set(0xffffff)
                  std.emissive.set(0x000000)
                  std.metalness = 0.0
                  std.roughness = 0.6
                } else if (std.alphaMap || std.opacity < 1 || std.transparent) {
                  std.transparent = true
                  std.alphaTest = 0.05
                  std.depthWrite = true
                }
                std.side = THREE.DoubleSide
              }
              originalMaterials.current.set(mesh, mesh.material)
            }
          })

          if (i === 0) {
            const box = new THREE.Box3().setFromObject(clone)
            firstCenter = box.getCenter(new THREE.Vector3())
          }

          clone.position.sub(firstCenter!)

          loaded.push(clone)
          if (!cancelled) setProgress(Math.round(((i + 1) / paths.length) * 100))
        } catch (e) {
          console.error(`Failed to load GLB ${paths[i]}:`, e)
          if (!cancelled) setError(`Failed to load frame ${i}`)
          return
        }
      }
      if (!cancelled) setScenes(loaded)
    }

    void loadAll()
    return () => {
      cancelled = true
      for (const scene of loaded) disposeScene(scene)
    }
  }, [paths, forceAlpha, mobile])

  useEffect(() => {
    if (!scenes) return
    scenes.forEach((scene) => {
      scene.traverse((child) => {
        if ((child as THREE.Mesh).isMesh) {
          const mesh = child as THREE.Mesh
          if (showNormals) {
            mesh.material = normalMat
          } else {
            const orig = originalMaterials.current.get(mesh)
            if (orig) mesh.material = orig
          }
        }
      })
    })
  }, [showNormals, scenes])

  if (error) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-zinc-950 p-4 text-center text-xs text-red-400">
        {error}
      </div>
    )
  }

  if (!scenes) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center gap-3 bg-zinc-950">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-zinc-700 border-t-[#FF9A86]" />
        <p className="text-xs text-zinc-500">Loading... {progress}%</p>
      </div>
    )
  }

  const b = lightBoost
  const exposure = 2.0 * (b > 1 ? 1 + 0.15 * (b - 1) : 1)

  return (
    <Canvas
      shadows
      dpr={mobile ? 1 : [1, 2]}
      camera={{ position: [0, 0, 3], fov: 40, near: 0.01, far: 100 }}
      gl={{
        antialias: true,
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: exposure,
        powerPreference: mobile ? 'low-power' : 'default',
      }}
      style={{ width: '100%', height: '100%', background: '#111' }}
      onCreated={({ gl }) => {
        gl.info.autoReset = true
      }}
    >
      <DisposeOnUnmount scenes={scenes} />
      <ambientLight intensity={1.5 * b} />
      <directionalLight
        position={[5, 8, 5]}
        intensity={2.0 * b}
        castShadow
        shadow-mapSize-width={512}
        shadow-mapSize-height={512}
        shadow-camera-far={50}
        shadow-camera-left={-5}
        shadow-camera-right={5}
        shadow-camera-top={5}
        shadow-camera-bottom={-5}
        shadow-bias={-0.001}
      />
      <directionalLight position={[-5, 5, -3]} intensity={1.0 * b} />
      <directionalLight position={[0, -3, 5]} intensity={0.6 * b} />
      <hemisphereLight args={['#ffffff', '#666666', 0.8 * b]} />
      <pointLight position={[0, 5, 0]} intensity={0.8 * b} />
      <ShadowPlane />
      <AnimatedModels scenes={scenes} intervalMs={intervalMs} enableShadows />
      <OrbitControls
        autoRotate
        autoRotateSpeed={3}
        enableZoom
        enablePan={false}
        minDistance={0.5}
        maxDistance={8}
      />
    </Canvas>
  )
}

function ShadowPlane() {
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1, 0]} receiveShadow>
      <planeGeometry args={[20, 20]} />
      <shadowMaterial opacity={0.3} />
    </mesh>
  )
}

function DisposeOnUnmount({ scenes }: { scenes: THREE.Group[] }) {
  const { gl } = useThree()
  useEffect(() => {
    return () => {
      for (const scene of scenes) disposeScene(scene)
      gl.dispose()
      gl.forceContextLoss()
    }
  }, [gl, scenes])
  return null
}

function AnimatedModels({ scenes, intervalMs, enableShadows = true }: { scenes: THREE.Group[]; intervalMs: number; enableShadows?: boolean }) {
  const [activeFrame, setActiveFrame] = useState(0)
  const elapsed = useRef(0)
  const groupRef = useRef<THREE.Group>(null)
  const { camera } = useThree()

  const boundingSphere = useMemo(() => {
    if (!scenes.length) return null
    const box = new THREE.Box3().setFromObject(scenes[0])
    const sphere = new THREE.Sphere()
    box.getBoundingSphere(sphere)
    return sphere
  }, [scenes])

  useEffect(() => {
    if (!boundingSphere) return
    const dist = boundingSphere.radius / Math.tan((Math.PI * 40) / 360) * 1.15
    camera.position.set(0, boundingSphere.center.y, dist)
    camera.lookAt(boundingSphere.center)
    camera.updateProjectionMatrix()
  }, [boundingSphere, camera])

  useEffect(() => {
    if (!enableShadows) return
    scenes.forEach((scene) => {
      scene.traverse((child) => {
        if ((child as THREE.Mesh).isMesh) {
          child.castShadow = true
          child.receiveShadow = true
        }
      })
    })
  }, [scenes, enableShadows])

  useFrame((_, delta) => {
    elapsed.current += delta * 1000
    if (elapsed.current >= intervalMs) {
      elapsed.current = 0
      setActiveFrame((f) => (f + 1) % scenes.length)
    }
  })

  return (
    <group ref={groupRef}>
      {scenes.map((scene, i) => (
        <primitive key={i} object={scene} visible={i === activeFrame} />
      ))}
    </group>
  )
}
