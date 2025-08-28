import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Float, RoundedBox } from '@react-three/drei';
import * as THREE from 'three';

interface InterviewSceneProps {
    isSpeaking: boolean;
}

function InterviewScene({ isSpeaking }: InterviewSceneProps) {
    const headRef = useRef<THREE.Mesh>(null);
    const mouthRef = useRef<THREE.Mesh>(null);

    useFrame((state) => {
        if (headRef.current) {
            // Subtle idle animation
            headRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.5) * 0.1;
        }
        if (mouthRef.current && isSpeaking) {
            // Animate mouth when speaking
            mouthRef.current.scale.y = 0.3 + Math.abs(Math.sin(state.clock.elapsedTime * 8)) * 0.7;
        }
    });

    return (
        <group position={[0, 0, 0]}>
            {/* Desk */}
            <RoundedBox args={[4, 0.1, 2]} position={[0, -1, 0]} radius={0.05}>
                <meshStandardMaterial color="#8b7355" />
            </RoundedBox>

            {/* Interviewer Avatar */}
            <Float speed={2} rotationIntensity={0.1} floatIntensity={0.1}>
                <group position={[0, 1, 0]}>
                    {/* Head */}
                    <mesh ref={headRef}>
                        <sphereGeometry args={[0.4, 32, 32]} />
                        <meshStandardMaterial color="#f4e4d4" />
                    </mesh>

                    {/* Eyes */}
                    <mesh position={[-0.12, 0.08, 0.35]}>
                        <sphereGeometry args={[0.06, 16, 16]} />
                        <meshStandardMaterial color="#2c3e50" />
                    </mesh>
                    <mesh position={[0.12, 0.08, 0.35]}>
                        <sphereGeometry args={[0.06, 16, 16]} />
                        <meshStandardMaterial color="#2c3e50" />
                    </mesh>

                    {/* Mouth */}
                    <mesh ref={mouthRef} position={[0, -0.12, 0.36]}>
                        <boxGeometry args={[0.15, 0.03, 0.02]} />
                        <meshStandardMaterial color="#e74c3c" />
                    </mesh>

                    {/* Body */}
                    <mesh position={[0, -0.9, 0]}>
                        <cylinderGeometry args={[0.3, 0.4, 1, 32]} />
                        <meshStandardMaterial color="#2c3e50" />
                    </mesh>
                </group>
            </Float>

            {/* Lighting */}
            <ambientLight intensity={0.5} />
            <pointLight position={[5, 5, 5]} intensity={1} />
            <pointLight position={[-5, 5, 5]} intensity={0.5} />
        </group>
    );
}

export default InterviewScene;