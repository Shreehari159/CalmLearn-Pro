import React from 'react';
import { Environment, ContactShadows } from '@react-three/drei';

const LightingSetup = () => {
    return (
        <>
            {/* Ambient light for general visibility */}
            <ambientLight intensity={0.4} />

            {/* Key Light: Primary light source */}
            <spotLight
                position={[10, 10, 10]}
                angle={0.15}
                penumbra={1}
                intensity={2}
                castShadow
                shadow-mapSize={[2048, 2048]}
            />

            {/* Fill Light: Softens shadows */}
            <pointLight position={[-10, 5, -5]} intensity={0.8} color="#C8A2C8" />

            {/* Rim Light: Highlights edges for depth */}
            <directionalLight position={[0, -5, 0]} intensity={1} color="#006994" />

            {/* Ground Stage and Soft Shadows */}
            <ContactShadows
                position={[0, -2.5, 0]}
                opacity={0.4}
                scale={15}
                blur={2.5}
                far={4.5}
            />

            {/* HDR Environment for realistic reflections */}
            <Environment preset="city" />
        </>
    );
};

export default LightingSetup;
