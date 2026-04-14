import React, { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import {
    Float,
    PerspectiveCamera,
    Environment,
    MeshDistortMaterial,
    ContactShadows,
    PresentationControls,
    Sphere,
    MeshWobbleMaterial
} from '@react-three/drei';
import * as THREE from 'three';

function LearningCore() {
    const groupRef = useRef();

    useFrame((state) => {
        const t = state.clock.getElapsedTime();
        groupRef.current.rotation.y = t * 0.1;
        groupRef.current.position.y = Math.sin(t * 0.5) * 0.1;
    });

    return (
        <group ref={groupRef}>
            {/* Inner Core */}
            <Sphere args={[0.8, 64, 64]}>
                <MeshDistortMaterial
                    color="#006994"
                    speed={2}
                    distort={0.3}
                    roughness={0.1}
                    metalness={0.8}
                />
            </Sphere>

            {/* Outer Rings - Orbiting elements */}
            {[...Array(3)].map((_, i) => (
                <mesh key={i} rotation={[Math.PI / (i + 1), i, 0]}>
                    <torusGeometry args={[1.5 + i * 0.3, 0.02, 16, 100]} />
                    <meshStandardMaterial color="#C8A2C8" emissive="#C8A2C8" emissiveIntensity={0.5} transparent opacity={0.3} />
                </mesh>
            ))}
        </group>
    );
}

function FloatingBlob({ position, color, scale = 1, speed = 1 }) {
    const meshRef = useRef();

    useFrame((state) => {
        const t = state.clock.getElapsedTime();
        meshRef.current.position.y = position[1] + Math.sin(t * speed) * 0.3;
        meshRef.current.rotation.x = Math.cos(t * 0.2) * 0.1;
    });

    return (
        <Float speed={speed * 2} rotationIntensity={0.5} floatIntensity={0.5}>
            <mesh ref={meshRef} position={position} scale={scale}>
                <sphereGeometry args={[0.4, 32, 32]} />
                <MeshWobbleMaterial color={color} speed={speed} factor={0.6} metalness={0.8} roughness={0.2} />
            </mesh>
        </Float>
    );
}

const HeroScene = () => {
    return (
        <div className="absolute inset-0 z-0 bg-gradient-to-b from-light-navy via-light-navy/90 to-black/20">
            <Canvas shadows dpr={[1, 2]} camera={{ position: [0, 0, 8], fov: 45 }}>
                <PerspectiveCamera makeDefault position={[0, 0, 8]} />

                {/* Lighting System */}
                <ambientLight intensity={0.4} />
                <spotLight
                    position={[10, 10, 10]}
                    angle={0.15}
                    penumbra={1}
                    intensity={1.5}
                    castShadow
                    shadow-mask={0.5}
                />
                <pointLight position={[-10, -10, -10]} intensity={0.5} color="#C8A2C8" />
                <directionalLight position={[0, 5, 0]} intensity={1} color="#006994" />

                <PresentationControls
                    global
                    config={{ mass: 2, tension: 500 }}
                    snap={{ mass: 4, tension: 1500 }}
                    rotation={[0, 0.3, 0]}
                    polar={[-Math.PI / 3, Math.PI / 3]}
                    azimuth={[-Math.PI / 1.4, Math.PI / 1.4]}
                >
                    <group position={[0, 0.5, 0]}>
                        <LearningCore />

                        <FloatingBlob position={[-2.5, 1.5, -1]} color="#C8A2C8" scale={0.7} speed={1.2} />
                        <FloatingBlob position={[2.8, -1.2, 1]} color="#006994" scale={0.6} speed={0.8} />
                        <FloatingBlob position={[-1.5, -2, 2]} color="#1B3C73" scale={0.5} speed={1.5} />
                    </group>
                </PresentationControls>

                {/* Ground Stage and Shadows */}
                <ContactShadows
                    position={[0, -2.5, 0]}
                    opacity={0.4}
                    scale={10}
                    blur={2.5}
                    far={4}
                />

                <Environment preset="city" />
            </Canvas>
        </div>
    );
};

export default HeroScene;
