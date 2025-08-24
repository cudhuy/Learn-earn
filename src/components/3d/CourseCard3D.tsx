import React, { useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { 
  Box, 
  Text, 
  MeshDistortMaterial,
  Float,
  Environment
} from '@react-three/drei';
import { EffectComposer, Bloom } from '@react-three/postprocessing';
import * as THREE from 'three';
import { motion } from 'framer-motion';
import { useThemeStore } from '../../store/themeStore';

interface Course3DProps {
  title: string;
  color: string;
  position: [number, number, number];
}

const Course3D: React.FC<Course3DProps> = ({ title, color, position }) => {
  const meshRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);
  
  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.x = Math.sin(state.clock.elapsedTime) * 0.1;
      meshRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.7) * 0.1;
      meshRef.current.scale.setScalar(hovered ? 1.1 : 1);
    }
  });

  return (
    <Float speed={1.5} rotationIntensity={0.5} floatIntensity={1}>
      <group position={position}>
        <Box
          ref={meshRef}
          args={[2, 1.2, 0.2]}
          onPointerOver={() => setHovered(true)}
          onPointerOut={() => setHovered(false)}
        >
          <MeshDistortMaterial
            color={color}
            distort={hovered ? 0.3 : 0.1}
            speed={2}
            roughness={0.1}
            metalness={0.8}
          />
        </Box>
        <Text
          position={[0, 0, 0.2]}
          fontSize={0.2}
          color="white"
          anchorX="center"
          anchorY="middle"
          maxWidth={1.8}
        >
          {title}
        </Text>
      </group>
    </Float>
  );
};

export const CourseCard3D: React.FC<{ className?: string }> = ({ className }) => {
  const { isDark } = useThemeStore();

  const courses = [
    { title: "AI-Powered Learning", color: "#8B5CF6", position: [-2, 1, 0] as [number, number, number] },
    { title: "Blockchain Certificates", color: "#3B82F6", position: [2, 0, 0] as [number, number, number] },
    { title: "Interactive Courses", color: "#06B6D4", position: [0, -1, 0] as [number, number, number] },
  ];

  return (
    <motion.div 
      className={className}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 1 }}
    >
      <Canvas
        camera={{ position: [0, 0, 6], fov: 75 }}
        style={{ background: 'transparent' }}
        gl={{ antialias: true, alpha: true }}
      >
        <ambientLight intensity={isDark ? 0.3 : 0.5} />
        <pointLight position={[10, 10, 10]} intensity={1} />
        <pointLight position={[-10, -10, -10]} intensity={0.5} color="#8B5CF6" />
        
        <Environment preset="city" />
        
        {courses.map((course, index) => (
          <Course3D
            key={index}
            title={course.title}
            color={course.color}
            position={course.position}
          />
        ))}
        
        <EffectComposer>
          <Bloom intensity={0.8} luminanceThreshold={0.9} />
        </EffectComposer>
      </Canvas>
    </motion.div>
  );
};