import { useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import type * as THREE from 'three'

function Knot() {
  const ref = useRef<THREE.Mesh>(null)
  useFrame((state, dt) => {
    const m = ref.current
    if (!m) return
    m.rotation.x += dt * 0.18
    m.rotation.y += dt * 0.24
    // gentle pointer parallax
    m.position.x += (state.pointer.x * 0.6 - m.position.x) * 0.04
    m.position.y += (state.pointer.y * 0.4 - m.position.y) * 0.04
  })
  return (
    <mesh ref={ref} scale={1.15}>
      <torusKnotGeometry args={[1, 0.32, 220, 32, 2, 3]} />
      <meshStandardMaterial color="#8b5cf6" metalness={0.75} roughness={0.22} />
    </mesh>
  )
}

export default function ShapeScene() {
  return (
    <Canvas camera={{ position: [0, 0, 5.2], fov: 42 }} dpr={[1, 1.5]} gl={{ antialias: true, alpha: true }}>
      <ambientLight intensity={0.35} />
      <pointLight position={[4, 3, 4]} intensity={60} color="#22a6d5" />
      <pointLight position={[-4, -2, 3]} intensity={50} color="#e0409a" />
      <pointLight position={[0, 4, -2]} intensity={30} color="#8b5cf6" />
      <Knot />
    </Canvas>
  )
}
