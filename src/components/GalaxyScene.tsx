import { useEffect, useMemo, useRef, type MutableRefObject } from "react";
import { PanResponder, View } from "react-native";
import { Canvas, useFrame, useThree } from "@react-three/fiber/native";
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Color,
  Group
} from "three";
import { createRandom } from "../domain/galaxy/random";
import { generateGalaxy } from "../domain/galaxy/generateGalaxy";
import type { GalaxyConfig } from "../domain/galaxy/types";

interface OrbitState {
  azimuth: number;
  polar: number;
  distance: number;
  startAzimuth: number;
  startPolar: number;
  startDistance: number;
  pinchStartDistance: number;
}

const INITIAL_DISTANCE = Math.sqrt(8 * 8 + 13 * 13);
const MIN_DISTANCE = 7;
const MAX_DISTANCE = 30;

function touchDistance(touches: readonly { pageX: number; pageY: number }[]) {
  const first = touches[0];
  const second = touches[1];
  if (!first || !second) return 0;
  return Math.hypot(second.pageX - first.pageX, second.pageY - first.pageY);
}

function OrbitCamera({ orbit }: { orbit: MutableRefObject<OrbitState> }) {
  const { camera } = useThree();

  useFrame(() => {
    const { azimuth, polar, distance } = orbit.current;
    camera.position.set(
      distance * Math.sin(polar) * Math.sin(azimuth),
      distance * Math.cos(polar),
      distance * Math.sin(polar) * Math.cos(azimuth)
    );
    camera.lookAt(0, 0, 0);
  });

  return null;
}

function GalaxyParticles({ config }: { config: GalaxyConfig }) {
  const group = useRef<Group>(null);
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

  useEffect(() => () => geometry.dispose(), [geometry]);

  useFrame((_, delta) => {
    if (group.current) group.current.rotation.y += Math.min(delta, 0.05) * 0.025;
  });

  return (
    <group ref={group}>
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
    </group>
  );
}

function Starfield() {
  const geometry = useMemo(() => {
    const random = createRandom(20261225);
    const positions = new Float32Array(900 * 3);
    for (let index = 0; index < 900; index += 1) {
      const offset = index * 3;
      positions[offset] = (random() - 0.5) * 65;
      positions[offset + 1] = (random() - 0.5) * 65;
      positions[offset + 2] = (random() - 0.5) * 65;
    }
    const buffer = new BufferGeometry();
    buffer.setAttribute("position", new BufferAttribute(positions, 3));
    return buffer;
  }, []);

  useEffect(() => () => geometry.dispose(), [geometry]);

  return (
    <points geometry={geometry}>
      <pointsMaterial
        color="#AFCBFF"
        size={0.035}
        transparent
        opacity={0.7}
        depthWrite={false}
      />
    </points>
  );
}

export function GalaxyScene({ config, resetKey }: { config: GalaxyConfig; resetKey: number }) {
  const orbit = useRef<OrbitState>({
    azimuth: 0,
    polar: Math.acos(8 / INITIAL_DISTANCE),
    distance: INITIAL_DISTANCE,
    startAzimuth: 0,
    startPolar: Math.acos(8 / INITIAL_DISTANCE),
    startDistance: INITIAL_DISTANCE,
    pinchStartDistance: 0
  });

  useEffect(() => {
    const current = orbit.current;
    const initialPolar = Math.acos(8 / INITIAL_DISTANCE);
    current.azimuth = 0;
    current.polar = initialPolar;
    current.distance = INITIAL_DISTANCE;
    current.startAzimuth = 0;
    current.startPolar = initialPolar;
    current.startDistance = INITIAL_DISTANCE;
    current.pinchStartDistance = 0;
  }, [resetKey]);

  const gestures = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,
        onPanResponderGrant: (event) => {
          const current = orbit.current;
          current.startAzimuth = current.azimuth;
          current.startPolar = current.polar;
          current.startDistance = current.distance;
          current.pinchStartDistance = touchDistance(event.nativeEvent.touches);
        },
        onPanResponderMove: (event, gestureState) => {
          const current = orbit.current;
          const touches = event.nativeEvent.touches;

          if (touches.length >= 2) {
            const nextDistance = touchDistance(touches);
            if (nextDistance > 0) {
              if (current.pinchStartDistance <= 0) {
                current.pinchStartDistance = nextDistance;
                current.startDistance = current.distance;
              }
              current.distance = Math.max(
                MIN_DISTANCE,
                Math.min(
                  MAX_DISTANCE,
                  current.startDistance * (current.pinchStartDistance / nextDistance)
                )
              );
            }
            return;
          }

          current.azimuth = current.startAzimuth - gestureState.dx * 0.006;
          current.polar = Math.max(
            0.18,
            Math.min(Math.PI - 0.18, current.startPolar - gestureState.dy * 0.006)
          );
        },
        onPanResponderTerminationRequest: () => false
      }),
    []
  );

  return (
    <View style={{ flex: 1 }} {...gestures.panHandlers}>
      <Canvas
        camera={{ position: [0, 8, 13], fov: 48 }}
        gl={{ antialias: false, alpha: false }}
      >
        <color attach="background" args={["#030611"]} />
        <ambientLight intensity={0.7} />
        <OrbitCamera orbit={orbit} />
        <GalaxyParticles config={config} />
        <Starfield />
      </Canvas>
    </View>
  );
}
