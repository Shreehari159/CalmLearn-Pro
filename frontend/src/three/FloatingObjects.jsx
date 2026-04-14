import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Float, MeshDistortMaterial, MeshWobbleMaterial, Text } from '@react-three/drei';
import * as THREE from 'three';

// Shared Floating Wrapper with individual timing
const FloatGroup = ({ children, speed = 1, rotation = 1, float = 1, delay = 0 }) => (
    <Float speed={speed} rotationIntensity={rotation} floatIntensity={float}>
        {children}
    </Float>
);

const LaptopModel = () => {
    const groupRef = useRef();

    return (
        <group ref={groupRef} position={[0, 0, 0]} rotation={[0.2, -0.4, 0]}>
            {/* Laptop Base */}
            <mesh position={[0, -0.05, 0]}>
                <boxGeometry args={[3, 0.1, 2]} />
                <meshStandardMaterial color="#2d2d2d" metalness={0.8} roughness={0.2} />
            </mesh>
            {/* Laptop Screen */}
            <mesh position={[0, 0.9, -1]} rotation={[Math.PI / 10, 0, 0]}>
                <boxGeometry args={[3, 1.8, 0.05]} />
                <meshStandardMaterial color="#1a1a1a" metalness={0.9} roughness={0.1} />
                {/* Glow from screen */}
                <pointLight position={[0, 0, 0.5]} intensity={0.5} color="#006994" />
            </mesh>
            {/* Dashboard Visual Placeholder */}
            <mesh position={[0, 0.9, -0.97]} rotation={[Math.PI / 10, 0, 0]}>
                <planeGeometry args={[2.8, 1.6]} />
                <meshBasicMaterial color="#006994" transparent opacity={0.3} />
            </mesh>
        </group>
    );
};

const BookModel = ({ position, color, rotation }) => (
    <mesh position={position} rotation={rotation}>
        <boxGeometry args={[0.6, 0.8, 0.15]} />
        <meshStandardMaterial color={color} roughness={0.5} />
        {/* Pages */}
        <mesh position={[0, 0, 0.08]}>
            <boxGeometry args={[0.55, 0.75, 0.02]} />
            <meshStandardMaterial color="white" />
        </mesh>
    </mesh>
);

const GraduationCap = ({ position }) => (
    <group position={position} rotation={[0.2, 0.5, 0]}>
        {/* Top Square */}
        <mesh>
            <boxGeometry args={[1, 0.05, 1]} />
            <meshStandardMaterial color="#1a1a1a" />
        </mesh>
        {/* Bottom Cylinder */}
        <mesh position={[0, -0.2, 0]}>
            <cylinderGeometry args={[0.3, 0.3, 0.4, 32]} />
            <meshStandardMaterial color="#1a1a1a" />
        </mesh>
        {/* Tassel */}
        <mesh position={[0.5, 0, 0.5]}>
            <sphereGeometry args={[0.05]} />
            <meshStandardMaterial color="gold" />
        </mesh>
    </group>
);

const FloatingObjects = () => {
    return (
        <group>
            {/* Focal Point - Laptop */}
            <FloatGroup speed={1.5} rotation={0.5}>
                <LaptopModel />
            </FloatGroup>

            {/* Mobile Device */}
            <FloatGroup speed={2} rotation={1} float={1.5}>
                <mesh position={[2.5, -1, 1]} rotation={[0, -0.5, 0.2]}>
                    <boxGeometry args={[0.6, 1.2, 0.08]} />
                    <meshStandardMaterial color="#111" metalness={0.9} roughness={0.1} />
                </mesh>
            </FloatGroup>

            {/* Study Elements */}
            <FloatGroup speed={1.2} float={2}>
                <BookModel position={[-2.5, 1.5, -1]} color="#C8A2C8" rotation={[0.5, 0.2, 0.4]} />
            </FloatGroup>

            <FloatGroup speed={0.8} float={1.5}>
                <BookModel position={[-3, -1, 0.5]} color="#006994" rotation={[-0.2, 0.8, 0.1]} />
            </FloatGroup>

            <FloatGroup speed={1.5} float={2.5}>
                <GraduationCap position={[3, 1.5, -2]} />
            </FloatGroup>

            {/* Symbols and Particles */}
            <FloatGroup speed={3} float={1}>
                {/* 3D Coding Symbol </> */}
                <Text
                    position={[-1.5, 2.5, -3]}
                    fontSize={0.5}
                    color="#006994"
                    font="/fonts/Inter-Black.woff" // Placeholder if not exist, will fallback
                >
                    {"</>"}
                </Text>
            </FloatGroup>

            {/* Small Glowing Orbs */}
            {[...Array(10)].map((_, i) => (
                <FloatGroup key={i} speed={Math.random() * 2} float={2}>
                    <mesh position={[
                        (Math.random() - 0.5) * 10,
                        (Math.random() - 0.5) * 6,
                        (Math.random() - 0.5) * 4
                    ]}>
                        <sphereGeometry args={[0.02, 16, 16]} />
                        <meshBasicMaterial color="#C8A2C8" transparent opacity={0.4} />
                    </mesh>
                </FloatGroup>
            ))}
        </group>
    );
};

export default FloatingObjects;
