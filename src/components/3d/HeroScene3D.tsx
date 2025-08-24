import React, { useRef, Suspense } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { 
  Text, 
  Center, 
  Float, 
  MeshDistortMaterial,
  Sphere,
  Environment,
  Sparkles,
  OrbitControls
} from '@react-three/drei';
import { EffectComposer, Bloom, DepthOfField } from '@react-three/postprocessing';
import * as THREE from 'three';
import { useThemeStore } from '../../store/themeStore';

const HeroText3D: React.FC = () => {
  const textRef = useRef<THREE.Group>(null);
  
  useFrame((state) => {
    if (textRef.current) {
      textRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.3) * 0.1;
      textRef.current.position.y = Math.sin(state.clock.elapsedTime * 0.5) * 0.1;
    }
  });

  return (
    <group ref={textRef}>
      <Center>
        <Text
          fontSize={1.2}
          color="#8B5CF6"
          anchorX="center"
          anchorY="middle"
          font="https://fonts.googleapis.com/css2?family=Inter:wght@700&display=swap"
        >
          LearnEarn
          <meshStandardMaterial 
            color="#8B5CF6" 
            metalness={0.8} 
            roughness={0.2}
            emissive="#4C1D95"
            emissiveIntensity={0.2}
          />
        </Text>
      </Center>
    </group>
  );
};

const FloatingElements: React.FC = () => {
  const { isDark } = useThemeStore();
  
  return (
    <>
      <Float speed={2} rotationIntensity={1} floatIntensity={2}>
        <Sphere position={[-4, 2, -2]} scale={0.5}>
          <MeshDistortMaterial
            color={isDark ? "#8B5CF6" : "#6366F1"}
            distort={0.4}
            speed={3}
            roughness={0.1}
            metalness={0.9}
          />
        </Sphere>
      </Float>
      
      <Float speed={1.5} rotationIntensity={2} floatIntensity={1}>
        <Sphere position={[4, -1, -1]} scale={0.7}>
          <MeshDistortMaterial
            color={isDark ? "#3B82F6" : "#8B5CF6"}
            distort={0.3}
            speed={2}
            roughness={0.1}
            metalness={0.8}
          />
        </Sphere>
      </Float>
      
      <Float speed={2.5} rotationIntensity={0.5} floatIntensity={3}>
        <Sphere position={[0, 3, -3]} scale={0.3}>
          <MeshDistortMaterial
            color={isDark ? "#06B6D4" : "#3B82F6"}
            distort={0.5}
            speed={4}
            roughness={0.1}
            metalness={0.7}
          />
        </Sphere>
      </Float>
    </>
  );
};

export const HeroScene3D: React.FC<{ className?: string }> = ({ className }) => {
  const { isDark } = useThemeStore();

  return (
    <div className={className}>
      <Canvas
        camera={{ position: [0, 0, 8], fov: 75 }}
        style={{ background: 'transparent' }}
        gl={{ antialias: true, alpha: true }}
      >
        <ambientLight intensity={isDark ? 0.4 : 0.6} />
        <pointLight position={[10, 10, 10]} intensity={1.5} />
        <pointLight position={[-10, -10, -10]} intensity={0.8} color="#8B5CF6" />
        <spotLight position={[0, 10, 0]} intensity={1} angle={0.3} penumbra={1} />
        
        <Environment preset="sunset" />
        
        <Suspense fallback={null}>
          <HeroText3D />
        </Suspense>
        <FloatingElements />
        
        <Sparkles 
          count={200} 
          scale={[15, 15, 15]} 
          size={3} 
          speed={0.6}
          color="#8B5CF6"
        />
        
        <OrbitControls 
          enableZoom={false} 
          enablePan={false} 
          autoRotate 
          autoRotateSpeed={1}
          maxPolarAngle={Math.PI / 1.8}
          minPolarAngle={Math.PI / 2.2}
        />
        
        <EffectComposer>
          <Bloom 
            intensity={1.2} 
            luminanceThreshold={0.8} 
            luminanceSmoothing={0.9}
          />
          <DepthOfField 
            focusDistance={0.02} 
            focalLength={0.05} 
            bokehScale={3}
          />
        </EffectComposer>
      </Canvas>
    </div>
  );
};