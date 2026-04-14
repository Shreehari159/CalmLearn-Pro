import React, { Suspense, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { PerspectiveCamera, Float, ContactShadows, Environment, MeshDistortMaterial } from '@react-three/drei';
import * as THREE from 'three';
import { motion } from 'framer-motion-3d';
import { Laptop, Smartphone, FloatingIcon } from './ThreeComponents';

function Rig() {
    const { camera, mouse } = useThree();
    const vec = new THREE.Vector3();
    return useFrame(() => {
        camera.position.lerp(vec.set(mouse.x * 2, mouse.y * 1, 10), 0.05);
        camera.lookAt(0, 0, 0);
    });
}

const Hero3DScene = () => {
    return (
        <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
            <Canvas
                shadows
                dpr={[1, 2]}
                gl={{ antialias: true, alpha: true }}
                style={{ background: 'transparent' }}
            >
                <ambientLight intensity={0.5} />
                <spotLight position={[10, 10, 10]} angle={0.15} penumbra={1} intensity={1} castShadow />
                <pointLight position={[-10, -10, -10]} intensity={0.5} color="#6366f1" />

                <Suspense fallback={null}>
                    <PerspectiveCamera makeDefault position={[0, 0, 10]} fov={50} />

                    <Rig />

                    <SceneContent />

                    <ContactShadows position={[0, -4.5, 0]} opacity={0.4} scale={20} blur={2} far={4.5} />
                    <Environment preset="city" />
                </Suspense>
            </Canvas>
        </div>
    );
};

const SceneContent = () => {
    const { viewport } = useThree();
    const isMobile = viewport.width < 5;
    const scale = isMobile ? viewport.width / 5 : 1;
    const positionX = isMobile ? 0 : 2.5;
    const positionY = isMobile ? -1 : 0;

    return (
        <group position={[positionX, positionY, 0]} scale={[scale, scale, scale]}>
            <Float speed={1.5} rotationIntensity={0.2} floatIntensity={0.5}>
                <motion.group
                    animate={{ rotateY: [0, Math.PI * 2] }}
                    transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                >
                    <Laptop rotation={[0, -0.4, 0]} position={[0, -0.5, 0]} scale={1.2} />
                </motion.group>
            </Float>

            <Float speed={2} rotationIntensity={0.5} floatIntensity={1}>
                <Smartphone position={[3, 1, 1]} rotation={[0, -0.3, 0.2]} scale={0.8} />
            </Float>

            {/* Decorative Elements */}
            <FloatingIcon type="book" position={[-2, 2, -1]} scale={1.2} />
            <FloatingIcon type="badge" position={[2, -2, 2]} scale={1.5} />
            <FloatingIcon type="symbol" position={[-3, -1, 0]} scale={1} />
            <FloatingIcon type="symbol" position={[3, 2, -2]} scale={0.8} />

            {/* Background Blob */}
            <mesh position={[0, 0, -5]}>
                <sphereGeometry args={[4, 64, 64]} />
                <MeshDistortMaterial
                    color="#312e81"
                    speed={3}
                    distort={0.4}
                    radius={1}
                    opacity={0.3}
                    transparent
                />
            </mesh>
        </group>
    );
};

export default Hero3DScene;
