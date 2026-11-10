import React from "react";
import { Canvas } from "@react-three/fiber";
import { Float, Environment } from "@react-three/drei";

function MedicalObject() {
    return (
        <Float speed={1.5} rotationIntensity={0.4} floatIntensity={0.8}>
            <group>
                {/* Main medical sphere */}
                <mesh>
                    <sphereGeometry args={[1.1, 48, 48]} />
                    <meshPhysicalMaterial
                        color="#65c9d5"
                        roughness={0.2}
                        metalness={0.15}
                        clearcoat={1}
                    />
                </mesh>

                {/* Medical cross */}
                <mesh position={[0, 0, 1]}>
                    <boxGeometry args={[0.25, 0.9, 0.12]} />
                    <meshStandardMaterial color="white" />
                </mesh>

                <mesh position={[0, 0, 1]}>
                    <boxGeometry args={[0.9, 0.25, 0.12]} />
                    <meshStandardMaterial color="white" />
                </mesh>

                {/* Decorative ring */}
                <mesh rotation={[0.8, 0.3, 0]}>
                    <torusGeometry args={[1.45, 0.025, 16, 100]} />
                    <meshStandardMaterial
                        color="#9be7ed"
                        metalness={0.8}
                    />
                </mesh>
            </group>
        </Float>
    );
}

export default function HeroScene() {
    return (
        <div
            style={{
                width: "100%",
                height: "420px",
                minHeight: "300px",
            }}
        >
            <Canvas
                camera={{ position: [0, 0, 5], fov: 45 }}
                dpr={[1, 1.5]}
                fallback={<div>3D scene unavailable</div>}
            >
                <ambientLight intensity={1.5} />
                <directionalLight position={[3, 4, 5]} intensity={2} />

                <MedicalObject />

                <Environment preset="studio" />
            </Canvas>
        </div>
    );
}