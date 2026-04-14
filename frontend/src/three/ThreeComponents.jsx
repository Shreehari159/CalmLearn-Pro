import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Float, MeshDistortMaterial, MeshWobbleMaterial, Html, Sphere, RoundedBox } from '@react-three/drei';
import * as THREE from 'three';

// 1. Laptop Component
export const Laptop = (props) => {
    const group = useRef();

    return (
        <group ref={group} {...props} dispose={null}>
            {/* Base/Keyboard */}
            <RoundedBox args={[4, 0.2, 3]} radius={0.1} smoothness={4}>
                <meshStandardMaterial color="#1e293b" metalness={0.8} roughness={0.2} />
            </RoundedBox>

            {/* Screen Hinge Area */}
            <mesh position={[0, 0.1, -1.4]}>
                <boxGeometry args={[4, 0.1, 0.2]} />
                <meshStandardMaterial color="#0f172a" />
            </mesh>

            {/* Screen */}
            <group position={[0, 1.5, -1.5]} rotation={[-0.2, 0, 0]}>
                <RoundedBox args={[4, 2.8, 0.1]} radius={0.05} smoothness={4}>
                    <meshStandardMaterial color="#0f172a" />
                </RoundedBox>
                {/* Dashboard UI Simulation */}
                <mesh position={[0, 0, 0.06]}>
                    <planeGeometry args={[3.8, 2.6]} />
                    <meshStandardMaterial color="#1e293b" emissive="#6366f1" emissiveIntensity={0.2} />
                    <Html transform occlude distanceFactor={2.5} position={[0, 0, 0.01]}>
                        <div className="w-[400px] h-[280px] bg-[#0f172a] p-4 rounded-lg border border-[#6366f1]/30 overflow-hidden select-none">
                            <div className="flex justify-between items-center mb-4">
                                <div className="h-3 w-24 bg-[#6366f1]/20 rounded" />
                                <div className="flex gap-1">
                                    <div className="h-2 w-2 rounded-full bg-red-400" />
                                    <div className="h-2 w-2 rounded-full bg-yellow-400" />
                                    <div className="h-2 w-2 rounded-full bg-green-400" />
                                </div>
                            </div>
                            <div className="grid grid-cols-3 gap-3 mb-6">
                                <div className="h-16 bg-[#6366f1]/10 rounded-xl border border-white/5" />
                                <div className="h-16 bg-[#06b6d4]/10 rounded-xl border border-white/5" />
                                <div className="h-16 bg-[#22c55e]/10 rounded-xl border border-white/5" />
                            </div>
                            <div className="h-24 bg-gradient-to-r from-[#6366f1]/5 to-transparent rounded-xl border border-white/5" />
                        </div>
                    </Html>
                </mesh>
            </group>
        </group>
    );
};

// 2. Smartphone Component
export const Smartphone = (props) => {
    return (
        <group {...props}>
            <RoundedBox args={[1, 2, 0.1]} radius={0.08} smoothness={4}>
                <meshStandardMaterial color="#0f172a" metalness={0.9} roughness={0.1} />
            </RoundedBox>
            <mesh position={[0, 0, 0.06]}>
                <planeGeometry args={[0.9, 1.9]} />
                <meshStandardMaterial color="#1e293b" />
                <Html transform occlude distanceFactor={1.5} position={[0, 0, 0.01]}>
                    <div className="w-[100px] h-[210px] bg-[#0f172a] p-2 flex flex-col gap-2 rounded-sm overflow-hidden border border-white/10">
                        <div className="h-1 w-8 bg-white/20 mx-auto rounded-full mb-2" />
                        <div className="aspect-square rounded-full border-2 border-[#6366f1] flex items-center justify-center text-[10px] text-[#6366f1] font-bold">75%</div>
                        <div className="h-2 w-full bg-white/5 rounded" />
                        <div className="h-2 w-4/5 bg-white/5 rounded" />
                        <div className="mt-auto h-4 w-full bg-[#6366f1] rounded-sm" />
                    </div>
                </Html>
            </mesh>
        </group>
    );
};

// 3. Floating Icons (Books, Badges, etc)
export const FloatingIcon = ({ type, ...props }) => {
    const mesh = useRef();
    useFrame((state) => {
        if (mesh.current) {
            mesh.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.5) * 0.2;
            mesh.current.rotation.y += 0.01;
        }
    });

    return (
        <Float speed={2} rotationIntensity={0.5} floatIntensity={0.5} {...props}>
            <mesh ref={mesh}>
                {type === 'book' && (
                    <group>
                        <RoundedBox args={[0.5, 0.7, 0.1]} radius={0.02}>
                            <meshStandardMaterial color="#6366f1" />
                        </RoundedBox>
                        <mesh position={[0, 0, 0.06]}>
                            <boxGeometry args={[0.4, 0.6, 0.02]} />
                            <meshStandardMaterial color="#ffffff" />
                        </mesh>
                    </group>
                )}
                {type === 'badge' && (
                    <octahedronGeometry args={[0.3]} />
                )}
                {type === 'symbol' && (
                    <torusGeometry args={[0.2, 0.05, 16, 32]} />
                )}
                <meshStandardMaterial color={type === 'badge' ? '#fbbf24' : '#06b6d4'} metalness={0.5} />
            </mesh>
        </Float>
    );
};
