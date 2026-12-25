import { useMemo } from "react";
import { Canvas } from "@react-three/fiber/native";
import { AdditiveBlending, BufferAttribute, BufferGeometry, Color, Points, PointsMaterial } from "three";
import { generateGalaxy } from "../domain/galaxy/generateGalaxy";
import type { GalaxyConfig } from "../domain/galaxy/types";

function GalaxyParticles({ config }: { config: GalaxyConfig }) {
  const geometry = useMemo(() => {
    const particles = generateGalaxy(config);
    const positions = new Float32Array(particles.length * 3);
    const colors = new Float32Array(particles.length * 3);

    particles.forEach((particle, index) => {
      const offset = index * 3;
      positions[offset] = particle.x;
      positions[offset + 1] = particle.y;
      positions[offset + 2] = particle.z;

      const color = new Color(particle.color);
      colors[offset] = color.r * particle.brightness;
      colors[offset + 1] = color.g * particle.brightness;
      colors[offset + 2] = color.b * particle.brightness;
    });

    const buffer = new BufferGeometry();
    buffer.setAttribute("position", new BufferAttribute(positions, 3));
    buffer.setAttribute("color", new BufferAttribute(colors, 3));
    return buffer;
  }, [config]);

  return (
    <points geometry={geometry}>
      <pointsMaterial
        size={0.055}
        vertexColors
        transparent
        opacity={0.92}
        depthWrite={false}
        sizeAttenuation
        blending={AdditiveBlending}
      />
    </points>
  );
}

function Starfield() {
  const geometry = useMemo(() => {
    const positions = new Float32Array(900 * 3);
    for (let index = 0; index < 900; index += 1) {
      const offset = index * 3;
      positions[offset] = (Math.random() - 0.5) * 65;
      positions[offset + 1] = (Math.random() - 0.5) * 65;
      positions[offset + 2] = (Math.random() - 0.5) * 65;
    }
    const buffer = new BufferGeometry();
    buffer.setAttribute("position", new BufferAttribute(positions, 3));
    return buffer;
  }, []);

  return (
    <points geometry={geometry}>
      <pointsMaterial color="#AFCBFF" size={0.035} transparent opacity={0.7} />
    </points>
  );
}

export function GalaxyScene({ config }: { config: GalaxyConfig }) {
  return (
    <Canvas camera={{ position: [0, 8, 13], fov: 48 }} gl={{ antialias: false, alpha: false }}>
      <color attach="background" args={["#030611"]} />
      <ambientLight intensity={0.7} />
      <GalaxyParticles config={config} />
      <Starfield />
    </Canvas>
  );
}
