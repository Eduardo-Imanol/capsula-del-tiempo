import { useEffect, useMemo, useRef, type ReactNode } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { AdaptiveDpr, RoundedBox, Sparkles } from "@react-three/drei";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { Bloom, EffectComposer } from "@react-three/postprocessing";
import * as THREE from "three";

type GiftBoxSceneProps = {
  opening: boolean;
  onReady?: () => void;
  onFail?: () => void;
};

const seededRandom = (seed: number) => {
  let value = seed;
  return () => {
    value = (value * 1664525 + 1013904223) % 4294967296;
    return value / 4294967296;
  };
};

const makeSilkBump = () => {
  const size = 512;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const context = canvas.getContext("2d");
  if (!context) return null;

  const random = seededRandom(2026);
  const center = size / 2;

  context.fillStyle = "#7c7c7c";
  context.fillRect(0, 0, size, size);

  const sink = context.createRadialGradient(center, center, 0, center, center, size * 0.52);
  sink.addColorStop(0, "rgba(20,20,20,0.36)");
  sink.addColorStop(0.34, "rgba(40,40,40,0.2)");
  sink.addColorStop(0.7, "rgba(120,120,120,0.02)");
  sink.addColorStop(1, "rgba(150,150,150,0)");
  context.fillStyle = sink;
  context.fillRect(0, 0, size, size);

  context.lineCap = "round";

  for (let index = 0; index < 78; index += 1) {
    const angle = (index / 78) * Math.PI * 2 + (random() - 0.5) * 0.34;
    const startRadius = size * (0.1 + random() * 0.16);
    const endRadius = size * (0.44 + random() * 0.16);
    const startX = center + Math.cos(angle) * startRadius;
    const startY = center + Math.sin(angle) * startRadius;
    const endX = center + Math.cos(angle) * endRadius;
    const endY = center + Math.sin(angle) * endRadius;
    const bend = (random() - 0.5) * 0.3;

    context.strokeStyle = `rgba(0,0,0,${0.1 + random() * 0.14})`;
    context.lineWidth = 2.6 + random() * 6.6;
    context.beginPath();
    context.moveTo(startX, startY);
    context.quadraticCurveTo(
      center + Math.cos(angle + bend) * size * 0.3,
      center + Math.sin(angle + bend) * size * 0.3,
      endX,
      endY,
    );
    context.stroke();

    context.strokeStyle = `rgba(255,255,255,${0.18 + random() * 0.22})`;
    context.lineWidth = 0.9 + random() * 2.1;
    context.beginPath();
    context.moveTo(startX + Math.cos(angle + 0.1) * 3, startY + Math.sin(angle + 0.1) * 3);
    context.quadraticCurveTo(
      center + Math.cos(angle + bend + 0.08) * size * 0.3,
      center + Math.sin(angle + bend + 0.08) * size * 0.3,
      endX + Math.cos(angle + 0.1) * 4,
      endY + Math.sin(angle + 0.1) * 4,
    );
    context.stroke();
  }

  for (let ring = 0; ring < 7; ring += 1) {
    const radius = size * (0.12 + ring * 0.048);
    context.strokeStyle = `rgba(255,255,255,${0.06 + random() * 0.08})`;
    context.lineWidth = 1.6 + random() * 2.6;
    context.beginPath();
    context.arc(center, center, radius, random() * Math.PI, random() * Math.PI + Math.PI * 1.4);
    context.stroke();

    context.strokeStyle = `rgba(0,0,0,${0.05 + random() * 0.07})`;
    context.lineWidth = 1.1 + random() * 2;
    context.beginPath();
    context.arc(center, center, radius + 2.5, random() * Math.PI, random() * Math.PI + Math.PI * 1.2);
    context.stroke();
  }

  const image = context.getImageData(0, 0, size, size);
  for (let index = 0; index < image.data.length; index += 4) {
    const noise = (random() - 0.5) * 16;
    image.data[index] = Math.max(0, Math.min(255, image.data[index] + noise));
    image.data[index + 1] = image.data[index];
    image.data[index + 2] = image.data[index];
  }
  context.putImageData(image, 0, 0);

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
};

const makeSparkTexture = () => {
  const size = 64;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const context = canvas.getContext("2d");
  if (!context) return null;

  const gradient = context.createRadialGradient(32, 32, 0, 32, 32, 32);
  gradient.addColorStop(0, "rgba(255,252,238,1)");
  gradient.addColorStop(0.28, "rgba(255,226,168,0.95)");
  gradient.addColorStop(0.62, "rgba(255,203,126,0.42)");
  gradient.addColorStop(1, "rgba(255,190,110,0)");
  context.fillStyle = gradient;
  context.fillRect(0, 0, size, size);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
};

const makeHaloTexture = () => {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const context = canvas.getContext("2d");
  if (!context) return null;

  const gradient = context.createRadialGradient(128, 128, 0, 128, 128, 128);
  gradient.addColorStop(0, "rgba(255,247,228,1)");
  gradient.addColorStop(0.26, "rgba(255,224,176,0.86)");
  gradient.addColorStop(0.44, "rgba(249,198,148,0.4)");
  gradient.addColorStop(0.66, "rgba(236,176,146,0.12)");
  gradient.addColorStop(0.86, "rgba(236,176,146,0)");
  gradient.addColorStop(1, "rgba(236,176,146,0)");
  context.fillStyle = gradient;
  context.fillRect(0, 0, size, size);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
};

const makeShadowTexture = () => {
  const size = 128;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const context = canvas.getContext("2d");
  if (!context) return null;

  const gradient = context.createRadialGradient(64, 64, 0, 64, 64, 64);
  gradient.addColorStop(0, "rgba(66,43,27,0.5)");
  gradient.addColorStop(0.48, "rgba(66,43,27,0.24)");
  gradient.addColorStop(0.78, "rgba(66,43,27,0.07)");
  gradient.addColorStop(1, "rgba(66,43,27,0)");
  context.fillStyle = gradient;
  context.fillRect(0, 0, size, size);

  return new THREE.CanvasTexture(canvas);
};

const makeEnvironmentMap = () => {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 256;
  const context = canvas.getContext("2d");
  if (!context) return null;

  const base = context.createLinearGradient(0, 0, 0, 256);
  base.addColorStop(0, "#f6e5d1");
  base.addColorStop(0.34, "#e9cdb2");
  base.addColorStop(0.62, "#b9aac9");
  base.addColorStop(1, "#736a8c");
  context.fillStyle = base;
  context.fillRect(0, 0, 512, 256);

  const key = context.createRadialGradient(142, 64, 0, 142, 64, 96);
  key.addColorStop(0, "rgba(255,244,226,0.9)");
  key.addColorStop(0.4, "rgba(255,226,186,0.5)");
  key.addColorStop(1, "rgba(255,226,186,0)");
  context.fillStyle = key;
  context.fillRect(0, 0, 512, 256);

  const warm = context.createRadialGradient(392, 122, 0, 392, 122, 118);
  warm.addColorStop(0, "rgba(255,208,138,0.72)");
  warm.addColorStop(0.55, "rgba(255,208,138,0.24)");
  warm.addColorStop(1, "rgba(255,208,138,0)");
  context.fillStyle = warm;
  context.fillRect(0, 0, 512, 256);

  const texture = new THREE.CanvasTexture(canvas);
  texture.mapping = THREE.EquirectangularReflectionMapping;
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
};

function SceneEnvironment() {
  const scene = useThree((state) => state.scene);
  const texture = useMemo(() => makeEnvironmentMap(), []);

  useEffect(() => {
    if (!texture) return;
    scene.environment = texture;
    return () => {
      if (scene.environment === texture) scene.environment = null;
      texture.dispose();
    };
  }, [scene, texture]);

  return null;
}

const RING_VERTEX = `
  varying vec2 vUv;
  varying float vViewZ;
  void main() {
    vUv = uv;
    vec4 viewPosition = modelViewMatrix * vec4(position, 1.0);
    vViewZ = -viewPosition.z;
    gl_Position = projectionMatrix * viewPosition;
  }
`;

const RING_FRAGMENT = `
  uniform vec3 uColor;
  uniform float uOpacity;
  varying vec2 vUv;
  varying float vViewZ;
  void main() {
    float fade = pow(sin(vUv.x * 3.14159265), 1.5);
    float shimmer = 0.86 + 0.14 * sin(vUv.x * 22.0);
    float depthFade = smoothstep(5.6, 6.4, vViewZ);
    gl_FragColor = vec4(uColor, fade * shimmer * uOpacity * depthFade);
  }
`;

type Point = [number, number, number];

function createSilkGeometry(
  width: number,
  height: number,
  depth: number,
  radius: number,
  sink: number,
) {
  const geometry = new RoundedBoxGeometry(width, height, depth, 8, radius);
  const position = geometry.attributes.position;
  const normal = geometry.attributes.normal;
  const vertex = new THREE.Vector3();
  const direction = new THREE.Vector3();

  for (let index = 0; index < position.count; index += 1) {
    vertex.fromBufferAttribute(position, index);
    direction.fromBufferAttribute(normal, index);
    const axes = [
      Math.abs(vertex.x) / (width / 2),
      Math.abs(vertex.y) / (height / 2),
      Math.abs(vertex.z) / (depth / 2),
    ].sort((a, b) => b - a);
    const faceCenter = THREE.MathUtils.clamp(1 - axes[1], 0, 1);
    const amount = sink * faceCenter * faceCenter;

    const nx = Math.abs(direction.x);
    const ny = Math.abs(direction.y);
    const nz = Math.abs(direction.z);
    let fold = 0;

    if (Math.max(nx, ny, nz) > 0.78) {
      let u = 0;
      let v = 0;

      if (nx >= ny && nx >= nz) {
        u = vertex.y / (height / 2);
        v = vertex.z / (depth / 2);
      } else if (ny >= nx && ny >= nz) {
        u = vertex.x / (width / 2);
        v = vertex.z / (depth / 2);
      } else {
        u = vertex.x / (width / 2);
        v = vertex.y / (height / 2);
      }

      const radial = Math.min(1, Math.sqrt(u * u + v * v));
      const angle = Math.atan2(v, u);
      fold = Math.sin(angle * 5 + radial * 1.5) * 0.028 * radial;
    }

    vertex.addScaledVector(direction, fold - amount);
    position.setXYZ(index, vertex.x, vertex.y, vertex.z);
  }

  position.needsUpdate = true;
  geometry.computeVertexNormals();
  return geometry;
}

function makeTube(points: Point[], radius: number, closed: boolean, segments = 56) {
  const curve = new THREE.CatmullRomCurve3(
    points.map(([x, y, z]) => new THREE.Vector3(x, y, z)),
    closed,
    "catmullrom",
    0.5,
  );
  return new THREE.TubeGeometry(curve, segments, radius, 8, closed);
}

function Bow() {
  const bowMaterial = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: new THREE.Color("#E8C382"),
        metalness: 0.6,
        roughness: 0.25,
        clearcoat: 0.4,
        clearcoatRoughness: 0.2,
        emissive: new THREE.Color("#8A5A1E"),
        emissiveIntensity: 0.28,
        envMapIntensity: 1.5,
        side: THREE.DoubleSide,
      }),
    [],
  );

  const geometries = useMemo(
    () => ({
      largeLeft: makeTube(
        [
          [0, 0.02, 0.02],
          [-0.26, 0.34, 0.08],
          [-0.66, 0.46, 0.14],
          [-0.92, 0.2, 0.06],
          [-0.72, -0.08, 0],
          [-0.34, -0.08, 0.02],
        ],
        0.14,
        true,
      ),
      largeRight: makeTube(
        [
          [0, 0.02, 0.02],
          [0.26, 0.34, 0.08],
          [0.66, 0.46, 0.14],
          [0.92, 0.2, 0.06],
          [0.72, -0.08, 0],
          [0.34, -0.08, 0.02],
        ],
        0.14,
        true,
      ),
      smallLeft: makeTube(
        [
          [0, 0.06, -0.06],
          [-0.15, 0.32, -0.02],
          [-0.44, 0.42, 0],
          [-0.6, 0.22, -0.03],
          [-0.42, 0, -0.06],
          [-0.16, -0.02, -0.07],
        ],
        0.1,
        true,
      ),
      smallRight: makeTube(
        [
          [0, 0.06, -0.06],
          [0.15, 0.32, -0.02],
          [0.44, 0.42, 0],
          [0.6, 0.22, -0.03],
          [0.42, 0, -0.06],
          [0.16, -0.02, -0.07],
        ],
        0.1,
        true,
      ),
      tailLeft: makeTube(
        [
          [-0.04, 0, 0.12],
          [-0.2, -0.35, 0.6],
          [-0.44, -0.78, 0.96],
          [-0.56, -1.18, 1.04],
        ],
        0.1,
        false,
      ),
      tailRight: makeTube(
        [
          [0.04, 0, 0.12],
          [0.2, -0.35, 0.6],
          [0.44, -0.78, 0.96],
          [0.56, -1.18, 1.04],
        ],
        0.1,
        false,
      ),
    }),
    [],
  );

  useEffect(() => {
    return () => {
      Object.values(geometries).forEach((geometry) => geometry.dispose());
      bowMaterial.dispose();
    };
  }, [geometries, bowMaterial]);

  return (
    <group position={[0, 0.17, 0]} scale={0.92}>
      <mesh geometry={geometries.largeLeft} scale={[1, 0.58, 1]} rotation={[0.08, 0.18, 0.05]}>
        <primitive object={bowMaterial} attach="material" />
      </mesh>
      <mesh geometry={geometries.largeRight} scale={[1, 0.58, 1]} rotation={[0.08, -0.18, -0.05]}>
        <primitive object={bowMaterial} attach="material" />
      </mesh>
      <mesh geometry={geometries.smallLeft} scale={[1, 0.68, 1]} rotation={[0.04, 0.26, 0.04]}>
        <primitive object={bowMaterial} attach="material" />
      </mesh>
      <mesh geometry={geometries.smallRight} scale={[1, 0.68, 1]} rotation={[0.04, -0.26, -0.04]}>
        <primitive object={bowMaterial} attach="material" />
      </mesh>
      <mesh
        geometry={geometries.tailLeft}
        scale={[1.25, 1, 0.5]}
        rotation={[0.12, 0.08, 0.06]}
      >
        <primitive object={bowMaterial} attach="material" />
      </mesh>
      <mesh
        geometry={geometries.tailRight}
        scale={[1.25, 1, 0.5]}
        rotation={[0.12, -0.08, -0.06]}
      >
        <primitive object={bowMaterial} attach="material" />
      </mesh>

      <mesh position={[0, 0.04, 0.04]} scale={[1.2, 0.95, 0.9]}>
        <sphereGeometry args={[0.185, 22, 16]} />
        <primitive object={bowMaterial} attach="material" />
      </mesh>
      <mesh position={[0, 0.04, 0.04]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.198, 0.034, 8, 28]} />
        <primitive object={bowMaterial} attach="material" />
      </mesh>
    </group>
  );
}

function GiftBox({
  opening,
  goldMaterial,
}: {
  opening: boolean;
  goldMaterial: THREE.Material;
}) {
  const lidRef = useRef<THREE.Group>(null);
  const glowRef = useRef<THREE.Mesh>(null);
  const openLightRef = useRef<THREE.PointLight>(null);
  const progress = useRef(0);
  const silkBump = useMemo(() => makeSilkBump(), []);
  const bodyGeometry = useMemo(() => createSilkGeometry(2.1, 1.25, 2.1, 0.075, 0.06), []);
  const lidGeometry = useMemo(() => createSilkGeometry(2.3, 0.32, 2.3, 0.06, 0.035), []);

  const silkMaterial = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: new THREE.Color("#F3DEC9"),
        roughness: 0.32,
        metalness: 0,
        sheen: 1,
        sheenRoughness: 0.25,
        sheenColor: new THREE.Color("#FFE8C8"),
        clearcoat: 0.2,
        clearcoatRoughness: 0.42,
        envMapIntensity: 0.25,
        bumpMap: silkBump ?? undefined,
        bumpScale: 0.16,
      }),
    [silkBump],
  );

  useEffect(
    () => () => {
      silkBump?.dispose();
      silkMaterial.dispose();
      bodyGeometry.dispose();
      lidGeometry.dispose();
    },
    [silkBump, silkMaterial, bodyGeometry, lidGeometry],
  );

  useFrame((_, delta) => {
    const target = opening ? 1 : 0;
    progress.current = THREE.MathUtils.damp(progress.current, target, opening ? 2.6 : 6, delta);

    if (lidRef.current) {
      lidRef.current.position.y = 0.78 + progress.current * 1.28;
      lidRef.current.rotation.z = progress.current * -0.14;
      lidRef.current.rotation.x = progress.current * 0.08;
    }

    if (glowRef.current) {
      const material = glowRef.current.material as THREE.MeshBasicMaterial;
      material.opacity = progress.current * 0.9;
      glowRef.current.scale.setScalar(0.35 + progress.current * 2.1);
    }

    if (openLightRef.current) {
      openLightRef.current.intensity = progress.current * 10;
    }
  });

  return (
    <group>
      <mesh geometry={bodyGeometry} position={[0, 0, 0]}>
        <primitive object={silkMaterial} attach="material" />
      </mesh>

      <mesh position={[0, 0.635, 0]}>
        <boxGeometry args={[2.1, 0.025, 2.1]} />
        <meshBasicMaterial color="#7B5B3F" transparent opacity={0.1} depthWrite={false} />
      </mesh>

      {[1.065, -1.065].map((z) => (
        <RoundedBox
          key={`ribbon-z-${z}`}
          args={[0.32, 1.29, 0.07]}
          radius={0.022}
          smoothness={3}
          position={[0, 0, z]}
        >
          <primitive object={goldMaterial} attach="material" />
        </RoundedBox>
      ))}

      {[1.065, -1.065].map((x) => (
        <RoundedBox
          key={`ribbon-x-${x}`}
          args={[0.07, 1.29, 0.32]}
          radius={0.022}
          smoothness={3}
          position={[x, 0, 0]}
        >
          <primitive object={goldMaterial} attach="material" />
        </RoundedBox>
      ))}

      <mesh ref={glowRef} position={[0, 0.52, 0]} scale={0.35}>
        <sphereGeometry args={[0.34, 16, 12]} />
        <meshBasicMaterial
          color="#FFE8B0"
          transparent
          opacity={0}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          toneMapped={false}
        />
      </mesh>
      <pointLight
        ref={openLightRef}
        position={[0, 0.7, 0.2]}
        color="#FFD28E"
        intensity={0}
        distance={5}
        decay={2}
      />

      <group ref={lidRef} position={[0, 0.78, 0]}>
        <mesh geometry={lidGeometry}>
          <primitive object={silkMaterial} attach="material" />
        </mesh>

        <RoundedBox args={[2.32, 0.06, 0.32]} radius={0.022} smoothness={3} position={[0, 0.175, 0]}>
          <primitive object={goldMaterial} attach="material" />
        </RoundedBox>
        <RoundedBox args={[0.32, 0.06, 2.32]} radius={0.022} smoothness={3} position={[0, 0.175, 0]}>
          <primitive object={goldMaterial} attach="material" />
        </RoundedBox>

        {[1.155, -1.155].map((z) => (
          <RoundedBox
            key={`lid-z-${z}`}
            args={[0.32, 0.34, 0.07]}
            radius={0.022}
            smoothness={3}
            position={[0, 0, z]}
          >
            <primitive object={goldMaterial} attach="material" />
          </RoundedBox>
        ))}
        {[1.155, -1.155].map((x) => (
          <RoundedBox
            key={`lid-x-${x}`}
            args={[0.07, 0.34, 0.32]}
            radius={0.022}
            smoothness={3}
            position={[x, 0, 0]}
          >
            <primitive object={goldMaterial} attach="material" />
          </RoundedBox>
        ))}

        <Bow />
      </group>
    </group>
  );
}

function FloatingBox({ children }: { children: ReactNode }) {
  const groupRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    if (!groupRef.current) return;
    const time = clock.elapsedTime;
    groupRef.current.position.y = -0.16 + Math.sin(time * 0.85) * 0.055;
    groupRef.current.rotation.z = Math.sin(time * 0.52) * 0.022;
    groupRef.current.rotation.x = Math.cos(time * 0.42) * 0.018;
  });

  return <group ref={groupRef}>{children}</group>;
}

function OrbitalRings() {
  const first = useRef<THREE.Mesh>(null);
  const second = useRef<THREE.Mesh>(null);
  const third = useRef<THREE.Mesh>(null);

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          uColor: { value: new THREE.Color("#F6D9A8") },
          uOpacity: { value: 0.42 },
        },
        vertexShader: RING_VERTEX,
        fragmentShader: RING_FRAGMENT,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
        toneMapped: false,
      }),
    [],
  );

  useEffect(() => () => material.dispose(), [material]);

  useFrame((_, delta) => {
    if (first.current) first.current.rotation.z += delta * 0.09;
    if (second.current) second.current.rotation.y += delta * 0.07;
    if (third.current) third.current.rotation.x += delta * 0.055;
  });

  return (
    <group position={[0, 0.18, 0]}>
      <mesh ref={first} rotation={[1.25, 0.15, 0.3]}>
        <torusGeometry args={[2.38, 0.013, 8, 160]} />
        <primitive object={material} attach="material" />
      </mesh>
      <mesh ref={second} rotation={[0.55, 1.05, -0.35]}>
        <torusGeometry args={[2.62, 0.011, 8, 160]} />
        <primitive object={material} attach="material" />
      </mesh>
      <mesh ref={third} rotation={[1.7, -0.55, 0.95]}>
        <torusGeometry args={[2.86, 0.009, 8, 160]} />
        <primitive object={material} attach="material" />
      </mesh>
    </group>
  );
}

function SpiralSparks() {
  const pointsRef = useRef<THREE.Points>(null);
  const isMobile = window.innerWidth < 768;
  const count = isMobile ? 90 : 120;

  const geometry = useMemo(() => {
    const random = seededRandom(8841);
    const positions = new Float32Array(count * 3);

    for (let index = 0; index < count; index += 1) {
      const t = index / count;
      const angle = t * Math.PI * 5.4 + random() * 0.42;
      const radius = 1.02 + Math.sin(t * Math.PI * 3.1) * 0.3 + random() * 0.26;
      const height = -0.8 + t * 2.55 + (random() - 0.5) * 0.2;
      positions[index * 3] = Math.cos(angle) * radius;
      positions[index * 3 + 1] = height;
      positions[index * 3 + 2] = Math.sin(angle) * radius;
    }

    const sparkGeometry = new THREE.BufferGeometry();
    sparkGeometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    return sparkGeometry;
  }, [count]);

  const sparkTexture = useMemo(() => makeSparkTexture(), []);

  useEffect(
    () => () => {
      geometry.dispose();
      sparkTexture?.dispose();
    },
    [geometry, sparkTexture],
  );

  useFrame(({ clock }, delta) => {
    if (!pointsRef.current) return;
    pointsRef.current.rotation.y += delta * 0.075;
    pointsRef.current.position.y = Math.sin(clock.elapsedTime * 0.32) * 0.05;
  });

  return (
    <points ref={pointsRef} geometry={geometry} frustumCulled={false}>
      <pointsMaterial
        map={sparkTexture ?? undefined}
        color="#FFE2A8"
        size={0.055}
        sizeAttenuation
        transparent
        opacity={0.92}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        toneMapped={false}
      />
    </points>
  );
}

function FloatingRibbons() {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const isMobile = window.innerWidth < 768;
  const count = isMobile ? 13 : 15;

  const ribbonMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: new THREE.Color("#E8C382"),
        metalness: 0.55,
        roughness: 0.3,
        emissive: new THREE.Color("#8A5A1E"),
        emissiveIntensity: 0.2,
        envMapIntensity: 0.9,
        transparent: true,
        opacity: 0.58,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
    [],
  );

  useEffect(() => () => ribbonMaterial.dispose(), [ribbonMaterial]);

  const geometry = useMemo(() => {
    const ribbon = new THREE.PlaneGeometry(0.06, 0.5, 1, 8);
    const position = ribbon.attributes.position;
    for (let index = 0; index < position.count; index += 1) {
      const y = position.getY(index);
      position.setZ(index, Math.sin((y + 0.25) * 3.6) * 0.026);
      position.setX(index, position.getX(index) + Math.sin(y * 4.6) * 0.01);
    }
    position.needsUpdate = true;
    ribbon.computeVertexNormals();
    return ribbon;
  }, []);

  const items = useMemo(() => {
    const random = seededRandom(5521);
    return Array.from({ length: count }, () => {
      const angle = random() * Math.PI * 2;
      const radius = 1.9 + random() * 1.15;
      return {
        x: Math.cos(angle) * radius,
        y: -1.1 + random() * 2.9,
        z: Math.sin(angle) * radius,
        phase: random() * Math.PI * 2,
        speed: 0.25 + random() * 0.35,
        scale: 0.72 + random() * 0.4,
        tilt: (random() - 0.5) * 0.7,
      };
    });
  }, [count]);

  const dummy = useMemo(() => new THREE.Object3D(), []);

  useEffect(() => () => geometry.dispose(), [geometry]);

  useEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  }, []);

  useFrame(({ clock }) => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const time = clock.elapsedTime;

    items.forEach((item, index) => {
      dummy.position.set(
        item.x + Math.sin(time * item.speed + item.phase) * 0.12,
        item.y + Math.sin(time * item.speed * 1.3 + item.phase) * 0.16,
        item.z + Math.cos(time * item.speed * 0.9 + item.phase) * 0.12,
      );
      dummy.rotation.set(
        Math.sin(time * item.speed + item.phase) * 0.5 + item.tilt,
        time * 0.25 + item.phase,
        Math.cos(time * item.speed * 0.8 + item.phase) * 0.45,
      );
      dummy.scale.setScalar(item.scale * (0.9 + Math.sin(time * 0.7 + item.phase) * 0.08));
      dummy.updateMatrix();
      mesh.setMatrixAt(index, dummy.matrix);
    });

    mesh.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[geometry, undefined, count]} frustumCulled={false}>
      <primitive object={ribbonMaterial} attach="material" />
    </instancedMesh>
  );
}

function Halo() {
  const texture = useMemo(() => makeHaloTexture(), []);
  useEffect(() => () => texture?.dispose(), [texture]);

  return (
    <sprite position={[0, 0.16, -1.7]} scale={[3.5, 3.0, 1]}>
      <spriteMaterial
        map={texture ?? undefined}
        transparent
        opacity={0.7}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        toneMapped={false}
      />
    </sprite>
  );
}

function BokehField() {
  return (
    <>
      <Sparkles
        count={10}
        scale={[7, 4.4, 1.4]}
        position={[0, 0.6, -2.5]}
        size={13}
        speed={0.12}
        opacity={0.34}
        color="#FFD9A0"
        noise={0.7}
      />
      <Sparkles
        count={10}
        scale={[6.4, 4.8, 1.2]}
        position={[0, 0.2, -2.2]}
        size={10}
        speed={0.1}
        opacity={0.28}
        color="#FFF6E6"
        noise={0.6}
      />
      <Sparkles
        count={10}
        scale={[7.4, 4.2, 1.6]}
        position={[0, 0.9, -2.8]}
        size={12}
        speed={0.14}
        opacity={0.26}
        color="#CDBBF0"
        noise={0.8}
      />
    </>
  );
}

function FloorShadow() {
  const texture = useMemo(() => makeShadowTexture(), []);
  useEffect(() => () => texture?.dispose(), [texture]);

  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.04, 0]}>
      <planeGeometry args={[3.6, 3.6]} />
      <meshBasicMaterial map={texture ?? undefined} transparent depthWrite={false} opacity={0.45} />
    </mesh>
  );
}

function ReadySignal({ onReady }: { onReady?: () => void }) {
  const fired = useRef(false);

  useFrame(() => {
    if (fired.current) return;
    fired.current = true;
    onReady?.();
  });

  return null;
}

export function GiftBoxScene({ opening, onReady, onFail }: GiftBoxSceneProps) {
  const goldMaterial = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: new THREE.Color("#E8C382"),
        metalness: 0.6,
        roughness: 0.25,
        clearcoat: 0.35,
        clearcoatRoughness: 0.2,
        emissive: new THREE.Color("#8A5A1E"),
        emissiveIntensity: 0.22,
        envMapIntensity: 1.4,
        side: THREE.DoubleSide,
      }),
    [],
  );

  useEffect(() => () => goldMaterial.dispose(), [goldMaterial]);

  const isMobile = window.innerWidth < 768;

  return (
    <Canvas
      dpr={[1, 2]}
      frameloop="always"
      camera={{ position: [0, 1.15, 6.2], fov: 40, near: 0.1, far: 30 }}
      gl={{
        antialias: false,
        alpha: true,
        stencil: false,
        powerPreference: "high-performance",
      }}
      performance={{ min: 0.5 }}
      style={{ pointerEvents: "none" }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 0.75;
        gl.outputColorSpace = THREE.SRGBColorSpace;
        gl.setClearColor(0x000000, 0);

        gl.domElement.addEventListener(
          "webglcontextlost",
          (event) => {
            event.preventDefault();
            onFail?.();
          },
          { once: true },
        );
      }}
    >
      <AdaptiveDpr pixelated={false} />
      <SceneEnvironment />
      <ambientLight intensity={0.06} color="#FFF3E2" />
      <hemisphereLight args={["#FFF5E6", "#B7A7C9", 0.06]} />
      <directionalLight position={[4, 6, 3]} intensity={0.2} color="#FFE8C8" />
      <pointLight
        position={[1.5, 1.3, 2.1]}
        intensity={2.5}
        distance={9}
        decay={2}
        color="#FFD28E"
      />
      <pointLight
        position={[0, 1.5, 0.6]}
        intensity={1}
        distance={6}
        decay={2}
        color="#FFD28E"
      />
      <pointLight
        position={[-2.4, 0.8, -2.1]}
        intensity={0.6}
        distance={9}
        decay={2}
        color="#CBB8F0"
      />
      <directionalLight position={[-3.6, 2.6, -2.2]} intensity={0.35} color="#FFC98A" />

      <Halo />
      <BokehField />

      <group rotation={[0.25, -0.65, 0.08]} position={[0, -0.16, 0]}>
        <FloatingBox>
          <GiftBox opening={opening} goldMaterial={goldMaterial} />
        </FloatingBox>
        <OrbitalRings />
        <SpiralSparks />
        <Sparkles
          count={isMobile ? 160 : 190}
          scale={[2.3, 1.9, 2.3]}
          position={[0, 1.08, 0]}
          size={3.4}
          speed={0.38}
          opacity={0.9}
          color="#FFE2A8"
          noise={0.45}
        />
        <Sparkles
          count={isMobile ? 140 : 170}
          scale={[3.5, 2.7, 3.5]}
          position={[0, 0.1, 0]}
          size={1.9}
          speed={0.24}
          opacity={0.8}
          color="#FFEFC8"
          noise={0.6}
        />
        <FloatingRibbons />
      </group>

      <FloorShadow />

      <ReadySignal onReady={onReady} />

      <EffectComposer multisampling={0}>
        <Bloom
          luminanceThreshold={0.8}
          luminanceSmoothing={0.2}
          intensity={1.4}
          mipmapBlur
          radius={0.45}
        />
      </EffectComposer>
    </Canvas>
  );
}
