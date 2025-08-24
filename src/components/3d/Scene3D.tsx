import React, { useRef, useMemo, Suspense } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { 
  OrbitControls, 
  Sphere, 
  MeshDistortMaterial, 
  Float,
  Text,
  Center,
  Environment,
  Stars,
  Sparkles
} from '@react-three/drei';
import { EffectComposer, Bloom, ChromaticAberration } from '@react-three/postprocessing';
import * as THREE from 'three';
import { useThemeStore } from '../../store/themeStore';

interface AnimatedSphereProps {
  position: [number, number, number];
  color: string;
  scale?: number;
}

const AnimatedSphere: React.FC<AnimatedSphereProps> = ({ position, color, scale = 1 }) => {
  const meshRef = useRef<THREE.Mesh>(null);
  
  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.x = Math.sin(state.clock.elapsedTime) * 0.2;
      meshRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.5) * 0.3;
      meshRef.current.position.y = position[1] + Math.sin(state.clock.elapsedTime * 2) * 0.1;
    }
  });

  return (
    <Float speed={1.5} rotationIntensity={1} floatIntensity={2}>
      <Sphere ref={meshRef} position={position} scale={scale} args={[1, 64, 64]}>
        <MeshDistortMaterial
          color={color}
          attach="material"
          distort={0.3}
          speed={2}
          roughness={0.1}
          metalness={0.8}
        />
      </Sphere>
    </Float>
  );
};

const FloatingText: React.FC<{ text: string; position: [number, number, number] }> = ({ text, position }) => {
  const textRef = useRef<THREE.Group>(null);
  
  useFrame((state) => {
    if (textRef.current) {
      textRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.5) * 0.1;
      textRef.current.position.y = position[1] + Math.sin(state.clock.elapsedTime) * 0.05;
    }
  });

  return (
    <group ref={textRef} position={position}>
      <Center>
        <Text
          fontSize={0.5}
          color="#8B5CF6"
          anchorX="center"
          anchorY="middle"
          font="https://fonts.googleapis.com/css2?family=Inter:wght@600&display=swap"
        >
          {text}
          <meshStandardMaterial color="#8B5CF6" metalness={0.8} roughness={0.2} />
        </Text>
      </Center>
    </group>
  );
};

const ParticleField: React.FC = () => {
  const points = useRef<THREE.Points>(null);
  
  const particlesPosition = useMemo(() => {
    const positions = new Float32Array(2000 * 3);
    for (let i = 0; i < 2000; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 20;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 20;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 20;
    }
    return positions;
  }, []);

  useFrame((state) => {
    if (points.current) {
      points.current.rotation.x = state.clock.elapsedTime * 0.05;
      points.current.rotation.y = state.clock.elapsedTime * 0.02;
    }
  });

  return (
    <points ref={points}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={particlesPosition.length / 3}
          array={particlesPosition}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial size={0.02} color="#8B5CF6" transparent opacity={0.6} />
    </points>
  );
};

export const Scene3D: React.FC<{ className?: string }> = ({ className }) => {
  const { isDark } = useThemeStore();

  return (
    <div className={className}>
      <Canvas
        camera={{ position: [0, 0, 8], fov: 75 }}
        style={{ background: 'transparent' }}
        gl={{ antialias: true, alpha: true }}
      >
        <ambientLight intensity={isDark ? 0.3 : 0.5} />
        <pointLight position={[10, 10, 10]} intensity={1} />
        <pointLight position={[-10, -10, -10]} intensity={0.5} color="#8B5CF6" />
        
        <Environment preset="city" />
        <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />
        
        <ParticleField />
        
        <AnimatedSphere 
          position={[-3, 2, 0]} 
          color={isDark ? "#8B5CF6" : "#6366F1"} 
          scale={0.8} 
        />
        <AnimatedSphere 
          position={[3, -1, -2]} 
          color={isDark ? "#3B82F6" : "#8B5CF6"} 
          scale={1.2} 
        />
        <AnimatedSphere 
          position={[0, 3, -3]} 
          color={isDark ? "#06B6D4" : "#3B82F6"} 
          scale={0.6} 
        />
        
        <Suspense fallback={null}>
          <FloatingText text="Learn" position={[-2, 1, 0]} />
          <FloatingText text="Create" position={[2, -1, 0]} />
          <FloatingText text="Earn" position={[0, 2, -2]} />
        </Suspense>
        
        <Sparkles count={100} scale={[10, 10, 10]} size={2} speed={0.4} />
        
        <OrbitControls 
          enableZoom={false} 
          enablePan={false} 
          autoRotate 
          autoRotateSpeed={0.5}
          maxPolarAngle={Math.PI / 2}
          minPolarAngle={Math.PI / 2}
        />
        
        <EffectComposer>
          <Bloom intensity={0.5} luminanceThreshold={0.9} />
          <ChromaticAberration
            offset={new THREE.Vector2(0.001, 0.001)}
            radialModulation={false}
            modulationOffset={0.5}       
          />
        </EffectComposer>
      </Canvas>
    </div>
  );
};