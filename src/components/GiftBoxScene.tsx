import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { AdaptiveDpr, RoundedBox, Sparkles } from "@react-three/drei";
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
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const context = canvas.getContext("2d");
  if (!context) return null;

  const random = seededRandom(2026);
  const center = size / 2;

  context.fillStyle = "#808080";
  context.fillRect(0, 0, size, size);

  for (let index = 0; index < 44; index += 1) {
    const angle = (index / 44) * Math.PI * 2 + (random() - 0.5) * 0.35;
    const startRadius = size * (0.18 + random() * 0.12);
    const endRadius = size * (0.46 + random() * 0.12);
    const startX = center + Math.cos(angle) * startRadius;
    const startY = center + Math.sin(angle) * startRadius;
    const endX = center + Math.cos(angle) * endRadius;
    const endY = center + Math.sin(angle) * endRadius;
    const bend = (random() - 0.5) * 0.28;

    context.strokeStyle = `rgba(255,255,255,${0.05 + random() * 0.11})`;
    context.lineWidth = 0.7 + random() * 1.8;
    context.beginPath();
    context.moveTo(startX, startY);
    context.quadraticCurveTo(
      center + Math.cos(angle + bend) * size * 0.36,
      center + Math.sin(angle + bend) * size * 0.36,
      endX,
      endY,
    );
    context.stroke();

    context.strokeStyle = `rgba(0,0,0,${0.035 + random() * 0.07})`;
    context.lineWidth = 0.6 + random() * 1.3;
    context.beginPath();
    context.moveTo(startX + Math.cos(angle + 0.12) * 2, startY + Math.sin(angle + 0.12) * 2);
    context.quadraticCurveTo(
      center + Math.cos(angle + bend + 0.1) * size * 0.34,
      center + Math.sin(angle + bend + 0.1) * size * 0.34,
      endX + Math.cos(angle + 0.1) * 3,
      endY + Math.sin(angle + 0.1) * 3,
    );
    context.stroke();
  }

  const image = context.getImageData(0, 0, size, size);
  for (let index = 0; index < image.data.length; index += 4) {
    const noise = (random() - 0.5) * 13;
    image.data[index] = Math.max(0, Math.min(255, image.data[index] + noise));
    image.data[index + 1] = image.data[index];
    image.data[index + 2] = image.data[index];
  }
  context.putImageData(image, 0, 0);

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(1, 1);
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
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const RING_FRAGMENT = `
  uniform vec3 uColor;
  uniform float uOpacity;
  varying vec2 vUv;
  void main() {
    float fade = pow(sin(vUv.x * 3.14159265), 1.7);
    float shimmer = 0.82 + 0.18 * sin(vUv.x * 40.0);
    gl_FragColor = vec4(uColor, fade * shimmer * uOpacity);
  }
`;

type RibbonOptions = {
  points: Array<[number, number, number]>;
  width: number;
  closed?: boolean;
  taper?: number;
  wave?: number;
};

function buildRibbonGeometry({
  points,
  width,
  closed = false,
  taper = 0,
  wave = 0,
}: RibbonOptions): THREE.BufferGeometry {
  const curve = new THREE.CatmullRomCurve3(
    points.map(([x, y, z]) => new THREE.Vector3(x, y, z)),
    closed,
    "catmullrom",
    0.45,
  );
  const segments = 56;
  const up = new THREE.Vector3(0, 0, 1);
  const positions: number[] = [];
  const normals: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let index = 0; index <= segments; index += 1) {
    const t = index / segments;
    const point = curve.getPointAt(t);
    const tangent = curve.getTangentAt(t).normalize();
    const side = new THREE.Vector3().crossVectors(tangent, up);
    if (side.lengthSq() < 0.00001) side.set(1, 0, 0);
    side.normalize();

    const halfWidth = (width * (1 - taper * t)) / 2;
    const lift = Math.sin(t * Math.PI * 3.2) * wave;
    const left = point.clone().addScaledVector(side, halfWidth);
    const right = point.clone().addScaledVector(side, -halfWidth);
    left.y += lift;
    right.y += lift;

    positions.push(left.x, left.y, left.z, right.x, right.y, right.z);
    uvs.push(0, t, 1, t);

    const normal = new THREE.Vector3().crossVectors(side, tangent).normalize();
    normals.push(normal.x, normal.y, normal.z, normal.x, normal.y, normal.z);

    if (index < segments) {
      const base = index * 2;
      indices.push(base, base + 1, base + 2, base + 1, base + 3, base + 2);
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setIndex(indices);
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("normal", new THREE.Float32BufferAttribute(normals, 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geometry.computeBoundingSphere();
  return geometry;
}

function useDisposableGeometry(options: RibbonOptions) {
  const geometry = useMemo(
    () => buildRibbonGeometry(options),
    // The options object is static for each ribbon instance.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );
  useEffect(() => () => geometry.dispose(), [geometry]);
  return geometry;
}

function Bow() {
  const bowMaterial = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: new THREE.Color("#C98A2E"),
        metalness: 0.2,
        roughness: 0.45,
        sheen: 0.35,
        sheenRoughness: 0.4,
        sheenColor: new THREE.Color("#F5C878"),
        emissive: new THREE.Color("#7A4E16"),
        emissiveIntensity: 0.25,
        envMapIntensity: 0.5,
        side: THREE.DoubleSide,
      }),
    [],
  );

  useEffect(() => () => bowMaterial.dispose(), [bowMaterial]);

  const largeLeft = useDisposableGeometry({
    points: [
      [0, 0.02, 0],
      [-0.2, 0.29, 0.06],
      [-0.52, 0.39, 0.1],
      [-0.73, 0.2, 0.05],
      [-0.58, -0.05, 0],
      [-0.28, -0.07, 0],
    ],
    width: 0.22,
    closed: true,
    taper: 0.16,
  });

  const largeRight = useDisposableGeometry({
    points: [
      [0, 0.02, 0],
      [0.2, 0.29, 0.06],
      [0.52, 0.39, 0.1],
      [0.73, 0.2, 0.05],
      [0.58, -0.05, 0],
      [0.28, -0.07, 0],
    ],
    width: 0.22,
    closed: true,
    taper: 0.16,
  });

  const smallLeft = useDisposableGeometry({
    points: [
      [0, 0.03, -0.04],
      [-0.14, 0.22, 0],
      [-0.36, 0.28, 0.02],
      [-0.5, 0.13, -0.01],
      [-0.38, -0.04, -0.03],
      [-0.18, -0.05, -0.04],
    ],
    width: 0.16,
    closed: true,
    taper: 0.12,
  });

  const smallRight = useDisposableGeometry({
    points: [
      [0, 0.03, -0.04],
      [0.14, 0.22, 0],
      [0.36, 0.28, 0.02],
      [0.5, 0.13, -0.01],
      [0.38, -0.04, -0.03],
      [0.18, -0.05, -0.04],
    ],
    width: 0.16,
    closed: true,
    taper: 0.12,
  });

  return (
    <group position={[0, 0.2, 0]} scale={[0.85, 0.85, 0.85]}>
      <mesh geometry={largeLeft} rotation={[0.05, 0.22, 0.08]}>
        <primitive object={bowMaterial} attach="material" />
      </mesh>
      <mesh geometry={largeRight} rotation={[0.05, -0.22, -0.08]}>
        <primitive object={bowMaterial} attach="material" />
      </mesh>
      <mesh geometry={smallLeft} position={[0, 0.01, -0.01]} rotation={[0.02, 0.3, 0.06]}>
        <primitive object={bowMaterial} attach="material" />
      </mesh>
      <mesh geometry={smallRight} position={[0, 0.01, -0.01]} rotation={[0.02, -0.3, -0.06]}>
        <primitive object={bowMaterial} attach="material" />
      </mesh>
      <mesh position={[0, 0.025, 0.035]} scale={[1.2, 0.9, 0.85]}>
        <sphereGeometry args={[0.16, 18, 12]} />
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

  useEffect(() => () => silkBump?.dispose(), [silkBump]);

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
      <RoundedBox args={[2.1, 1.25, 2.1]} radius={0.055} smoothness={3} position={[0, 0, 0]}>
        <meshPhysicalMaterial
          color="#DCB998"
          roughness={0.44}
          metalness={0}
          sheen={0.85}
          sheenRoughness={0.32}
          sheenColor="#FFE2C0"
          envMapIntensity={0.5}
          bumpMap={silkBump ?? undefined}
          bumpScale={0.018}
        />
      </RoundedBox>

      <mesh position={[0, 0.635, 0]}>
        <boxGeometry args={[2.1, 0.025, 2.1]} />
        <meshBasicMaterial color="#7B5B3F" transparent opacity={0.1} depthWrite={false} />
      </mesh>

      {[1.06, -1.06].map((z) => (
        <RoundedBox
          key={`ribbon-z-${z}`}
          args={[0.31, 1.28, 0.035]}
          radius={0.012}
          smoothness={2}
          position={[0, 0, z]}
        >
          <primitive object={goldMaterial} attach="material" />
        </RoundedBox>
      ))}

      {[1.06, -1.06].map((x) => (
        <RoundedBox
          key={`ribbon-x-${x}`}
          args={[0.035, 1.28, 0.31]}
          radius={0.012}
          smoothness={2}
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
        <RoundedBox args={[2.28, 0.3, 2.28]} radius={0.04} smoothness={3}>
          <meshPhysicalMaterial
            color="#E3C2A5"
            roughness={0.42}
            metalness={0}
            sheen={0.85}
            sheenRoughness={0.3}
            sheenColor="#FFE2C0"
            envMapIntensity={0.5}
            bumpMap={silkBump ?? undefined}
            bumpScale={0.018}
          />
        </RoundedBox>

        <RoundedBox args={[2.29, 0.032, 0.31]} radius={0.012} smoothness={2} position={[0, 0.16, 0]}>
          <primitive object={goldMaterial} attach="material" />
        </RoundedBox>
        <RoundedBox args={[0.31, 0.032, 2.29]} radius={0.012} smoothness={2} position={[0, 0.16, 0]}>
          <primitive object={goldMaterial} attach="material" />
        </RoundedBox>

        {[1.145, -1.145].map((z) => (
          <RoundedBox
            key={`lid-z-${z}`}
            args={[0.31, 0.32, 0.035]}
            radius={0.012}
            smoothness={2}
            position={[0, 0, z]}
          >
            <primitive object={goldMaterial} attach="material" />
          </RoundedBox>
        ))}
        {[1.145, -1.145].map((x) => (
          <RoundedBox
            key={`lid-x-${x}`}
            args={[0.035, 0.32, 0.31]}
            radius={0.012}
            smoothness={2}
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

function OrbitalRings() {
  const first = useRef<THREE.Mesh>(null);
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          uColor: { value: new THREE.Color("#F6DFC0") },
          uOpacity: { value: 0.18 },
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
    if (first.current) {
      first.current.rotation.z += delta * 0.1;
      first.current.rotation.y += delta * 0.035;
    }
  });

  return (
    <group position={[0, 0.1, -1.6]}>
      <mesh ref={first} rotation={[1.25, 0.15, 0.3]}>
        <torusGeometry args={[2.2, 0.018, 6, 144]} />
        <primitive object={material} attach="material" />
      </mesh>
    </group>
  );
}

function SpiralSparks() {
  const pointsRef = useRef<THREE.Points>(null);
  const isMobile = window.innerWidth < 768;
  const count = isMobile ? 130 : 190;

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
  const count = isMobile ? 8 : 11;

  const ribbonMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: new THREE.Color("#E8C382"),
        metalness: 0.1,
        roughness: 0.52,
        emissive: new THREE.Color("#7A4E16"),
        emissiveIntensity: 0.16,
        envMapIntensity: 0.45,
        transparent: true,
        opacity: 0.36,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
    [],
  );

  useEffect(() => () => ribbonMaterial.dispose(), [ribbonMaterial]);

  const geometry = useMemo(() => {
    const ribbon = new THREE.PlaneGeometry(0.045, 0.44, 1, 8);
    const position = ribbon.attributes.position;
    for (let index = 0; index < position.count; index += 1) {
      const y = position.getY(index);
      position.setZ(index, Math.sin((y + 0.22) * 3.6) * 0.022);
      position.setX(index, position.getX(index) + Math.sin(y * 4.6) * 0.008);
    }
    position.needsUpdate = true;
    ribbon.computeVertexNormals();
    return ribbon;
  }, []);

  const items = useMemo(() => {
    const random = seededRandom(5521);
    return Array.from({ length: count }, () => {
      const angle = random() * Math.PI * 2;
      const radius = 2.0 + random() * 1.15;
      return {
        x: Math.cos(angle) * radius,
        y: -1.1 + random() * 2.9,
        z: Math.sin(angle) * radius,
        phase: random() * Math.PI * 2,
        speed: 0.25 + random() * 0.35,
        scale: 0.72 + random() * 0.38,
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

function FloorShadow() {
  const texture = useMemo(() => makeShadowTexture(), []);
  useEffect(() => () => texture?.dispose(), [texture]);

  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.04, 0]}>
      <planeGeometry args={[3.6, 3.6]} />
      <meshBasicMaterial map={texture ?? undefined} transparent depthWrite={false} opacity={0.5} />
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
      new THREE.MeshStandardMaterial({
        color: new THREE.Color("#D6A044"),
        metalness: 0.35,
        roughness: 0.34,
        emissive: new THREE.Color("#7A4E16"),
        emissiveIntensity: 0.18,
        envMapIntensity: 0.7,
        side: THREE.DoubleSide,
      }),
    [],
  );

  useEffect(() => () => goldMaterial.dispose(), [goldMaterial]);

  return (
    <Canvas
      dpr={[1, 2]}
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
        gl.toneMappingExposure = 0.9;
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
      <ambientLight intensity={0.22} color="#FFF3E2" />
      <hemisphereLight args={["#FFF5E6", "#B7A7C9", 0.15]} />
      <directionalLight position={[4, 6, 3]} intensity={1} color="#FFE8C8" />
      <pointLight
        position={[2.1, 1.9, 2.7]}
        intensity={4}
        distance={9}
        decay={2}
        color="#FFD28E"
      />
      <pointLight
        position={[-2.4, 0.7, 1.4]}
        intensity={1.8}
        distance={8}
        decay={2}
        color="#E3D2FF"
      />

      <group rotation={[0.25, -0.65, 0.08]} position={[0, -0.16, 0]}>
        <GiftBox opening={opening} goldMaterial={goldMaterial} />
        <OrbitalRings />
        <SpiralSparks />
        <Sparkles
          count={window.innerWidth < 768 ? 72 : 110}
          scale={[2.4, 1.5, 2.4]}
          position={[0, 1.14, 0]}
          size={2.6}
          speed={0.35}
          opacity={0.85}
          color="#FFE2A8"
          noise={0.4}
        />
        <FloatingRibbons />
      </group>

      <FloorShadow />

      <ReadySignal onReady={onReady} />
    </Canvas>
  );
}
