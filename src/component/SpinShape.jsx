import { Canvas, useFrame } from "@react-three/fiber"
import { useRef, useEffect, useState, useMemo } from "react"
import { MeshDistortMaterial } from "@react-three/drei"
import { Color } from "three"

const COLORS = [
    '#ff6b6b',
    '#4dabf7',
    '#51cf66',
    '#fcc419'
]

const SHAPES = [
    <torusKnotGeometry args={[1, 0.35, 128, 32]} />,
    <sphereGeometry args={[1.5, 64, 64]} />,
    <boxGeometry args={[2, 2, 2, 32, 32, 32]} />,
    <torusGeometry args={[1.2, 0.5, 32, 64]} />,
]

function Shape() {
    const meshRef = useRef(null)
    const materialRef = useRef(null)

    const jelly = useRef({ size: 1, speed: 0 })
    const bigRef = useRef(1)

    const [index, setIndex] = useState(0)
    const [hover, setHover] = useState(false)

    const targetColor = useMemo(
        () => new Color(COLORS[index % COLORS.length]),
        [index]
    )

    useEffect(() => {
        const previousCursor = document.body.style.cursor

        document.body.style.cursor = hover ? 'pointer' : previousCursor

        return () => {
            document.body.style.cursor = previousCursor
        }
    }, [hover])

    useFrame((state, delta) => {
        const mesh = meshRef.current
        const material = materialRef.current

        if (!mesh || !material) return

        mesh.rotation.x += delta * 0.4
        mesh.rotation.y += delta * 0.6

        const j = jelly.current
        const time = Math.min(delta, 0.03)

        j.speed += ((1 - j.size) * 150 - j.speed * 5) * time
        j.size = Math.max(j.size + j.speed * time, 0.2)

        const targetSize = hover ? 1.2 : 1

        bigRef.current +=
            (targetSize - bigRef.current) *
            (1 - Math.exp(-8 * delta))

        const size = j.size * bigRef.current

        const stretch = (j.size - 1) * 0.4

        mesh.scale.set(
            size * (1 - stretch),
            size * (1 + stretch),
            size * (1 - stretch)
        )

        const targetDistort = hover ? 0.5 : 0.2

        material.distort +=
            (targetDistort - material.distort) *
            (1 - Math.exp(-6 * delta))

        material.color.lerp(
            targetColor,
            1 - Math.exp(-5 * delta)
        )
    })

    const handlePointerEnter = (e) => {
        e.stopPropagation()

        setHover(true)

        jelly.current.speed += 2
    }

    const handlePointerLeave = () => {
        setHover(false)

        jelly.current.speed -= 1.5
    }

    const handleClick = (e) => {
        e.stopPropagation()

        jelly.current.size = 0.75
        jelly.current.speed = 4

        setIndex(prev => (prev + 1) % SHAPES.length)
    }

    return (
        <mesh
            ref={meshRef}
            onPointerEnter={handlePointerEnter}
            onPointerLeave={handlePointerLeave}
            onClick={handleClick}
        >
            {SHAPES[index % SHAPES.length]}

            <MeshDistortMaterial
                ref={materialRef}
                color={COLORS[0]}
                roughness={0.3}
                metalness={0.1}
                distort={0.2}
                speed={5}
            />
        </mesh>
    )
}

const SpinShape = () => {
    return (
        <section className="spin">
            <Canvas camera={{ position: [0, 0, 6] }}>
                <ambientLight intensity={1} />

                <directionalLight
                    position={[3, 4, 5]}
                    intensity={3}
                />

                <Shape />
            </Canvas>
        </section>
    )
}

export default SpinShape