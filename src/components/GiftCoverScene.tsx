import { useEffect, useMemo, useRef, type ReactNode } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { AdaptiveDpr, RoundedBox, Sparkles } from "@react-three/drei";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { Bloom, EffectComposer } from "@react-three/postprocessing";
import * as THREE from "three";

/**
 * GiftCoverScene — portada del regalo RECONSTRUIDA DESDE CERO (rama rebuild/portada-desde-cero).
 * NO es un parche de GiftBoxScene.tsx: geometría, cámara, luces y bokeh son nuevos.
 *
 * Qué cambia respecto a la versión anterior (la que se veía igual que la de Eduardo):
 * - Cámara casi frontal y un poco más baja (antes el ángulo lateral aplastaba la caja).
 * - Caja más alta y cúbica (2.05 x 1.55), con pliegues de seda MUCHO más marcados
 *   (amplitud 0.055 + bump de pliegues diagonales, antes 0.028 y casi invisible).
 * - Moño reconstruido: bucles grandes que se levantan hacia la cámara (antes yacían
 *   planos sobre la tapa y se leían como una sola masa dorada), nudo grande y colas
 *   que bajan por la cara frontal de la caja.
 * - Aros orbitales con geometría real y material dorado brillante (antes shader tenue,
 *   casi invisibles).
 * - Bokeh PEQUEÑO y disperso (antes Sparkles de tamaño 10-13 formaban la nube blanca).
 * - Más luz cálida #FFD28E y exposición 1.02 (antes 0.75, la caja salía apagada).
 *
 * Ajuste v2 (tras captura real a 390px):
 * - Exposición 0.9 y Bloom 0.7/umbral 0.9: la tapa se quemaba a blanco en v1.
 * - Pliegues más profundos (amplitud 0.085, bump 0.55, hundido 0.11): en v1 la
 *   cara frontal se leía plana y mate.
 * - Moño achatado como cinta (escala y 0.62, z 0.68, tubo 0.13): en v1 los
 *   bucles se veían como rosquillas gruesas.
 * - Aros más grandes (2.7/2.95/3.2) y tenues (opacidad 0.65): en v1 uno cruzaba
 *   la tapa y dejaba una raya brillante sobre la caja.
 * - Bokeh más visible (24 puntos, tamaño 0.3, opacidad 0.65).
 *
 * Props idénticas a GiftBoxScene: { opening, onReady, onFail }.
 * Mantiene intactos: título, micrófono, botón "Toca para abrir", onOpen, audio y fases.
 */

type GiftCoverSceneProps = {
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

/** Bump de seda: pliegues diagonales desde las esquinas hacia el centro de cada cara. */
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

  // Pliegues diagonales: líneas desde las 4 esquinas hacia el centro (como papel
  // de regalo jalado al centro de cada cara) + líneas paralelas intermedias.
  context.lineCap = "round";
  const corners: Array<[number, number]> = [
    [0, 0],
    [size, 0],
    [0, size],
    [size, size],
  ];
  for (const [cx, cy] of corners) {
    for (let i = 0; i < 9; i += 1) {
      const t = (i / 9) * 0.5 + random() * 0.06;
      const sx = cx + (center - cx) * t * 0.35;
      const sy = cy + (center - cy) * t * 0.35;
      const ex = cx + (center - cx) * (0.55 + random() * 0.4);
      const ey = cy + (center - cy) * (0.55 + random() * 0.4);
      context.strokeStyle = `rgba(0,0,0,${0.3 + random() * 0.25})`;
      context.lineWidth = 3 + random() * 6;
      context.beginPath();
      context.moveTo(sx, sy);
      context.quadraticCurveTo(
        (sx + ex) / 2 + (random() - 0.5) * 26,
        (sy + ey) / 2 + (random() - 0.5) * 26,
        ex,
        ey,
      );
      context.stroke();

      context.strokeStyle = `rgba(255,255,255,${0.25 + random() * 0.25})`;
      context.lineWidth = 1 + random() * 2;
      context.beginPath();
      context.moveTo(sx + 4, sy + 3);
      context.quadraticCurveTo((sx + ex) / 2 + 8, (sy + ey) / 2 + 8, ex + 5, ey + 4);
      context.stroke();
    }
  }

  // Arcos suaves concéntricos para dar volumen de tela.
  for (let ring = 0; ring < 6; ring += 1) {
    const radius = size * (0.14 + ring * 0.055);
    context.strokeStyle = `rgba(255,255,255,${0.1 + random() * 0.1})`;
    context.lineWidth = 2 + random() * 2.5;
    context.beginPath();
    context.arc(center, center, radius, random() * Math.PI, random() * Math.PI + Math.PI * 1.3);
    context.stroke();
    context.strokeStyle = `rgba(0,0,0,${0.08 + random() * 0.08})`;
    context.lineWidth = 1.5 + random() * 2;
    context.beginPath();
    context.arc(center, center, radius + 3, random() * Math.PI, random() * Math.PI + Math.PI * 1.1);
    context.stroke();
  }

  const image = context.getImageData(0, 0, size, size);
  for (let index = 0; index < image.data.length; index += 4) {
    const noise = (random() - 0.5) * 14;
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

type Point = [number, number, number];

/** Caja de seda con pliegues fuertes: hundido en el centro de cada cara + ondas radiales. */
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
      // Pliegues diagonales marcados, más profundos hacia los bordes.
      fold = Math.sin(angle * 4 + radial * 2.2) * 0.085 * Math.pow(radial, 1.4);
    }

    vertex.addScaledVector(direction, fold - amount);
    position.setXYZ(index, vertex.x, vertex.y, vertex.z);
  }

  position.needsUpdate = true;
  geometry.computeVertexNormals();
  return geometry;
}

function makeTube(points: Point[], radius: number, closed: boolean, segments = 64) {
  const curve = new THREE.CatmullRomCurve3(
    points.map(([x, y, z]) => new THREE.Vector3(x, y, z)),
    closed,
    "catmullrom",
    0.5,
  );
  return new THREE.TubeGeometry(curve, segments, radius, 10, closed);
}

/**
 * Moño volumétrico: los bucles se LEVANTAN hacia la cámara (rotación x negativa
 * en el grupo) en vez de yacer planos sobre la tapa. Bucles grandes + bucles
 * pequeños interiores + nudo grande + colas que bajan por la cara frontal.
 */
function Bow() {
  const bowMaterial = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: new THREE.Color("#EFC887"),
        metalness: 0.55,
        roughness: 0.22,
        clearcoat: 0.5,
        clearcoatRoughness: 0.18,
        emissive: new THREE.Color("#8A5A1E"),
        emissiveIntensity: 0.3,
        envMapIntensity: 1.6,
        side: THREE.DoubleSide,
      }),
    [],
  );

  const geometries = useMemo(
    () => ({
      // Bucles grandes: lágrimas anchas y ACHATADAS (cinta, no tubo) que se
      // abren hacia fuera y arriba. Radio menor + escala y/z baja = lazo de seda.
      largeLeft: makeTube(
        [
          [0, 0, 0.05],
          [-0.38, 0.46, 0.16],
          [-0.86, 0.58, 0.24],
          [-1.14, 0.3, 0.16],
          [-0.96, -0.06, 0.04],
          [-0.42, -0.1, 0.02],
        ],
        0.13,
        true,
      ),
      largeRight: makeTube(
        [
          [0, 0, 0.05],
          [0.38, 0.46, 0.16],
          [0.86, 0.58, 0.24],
          [1.14, 0.3, 0.16],
          [0.96, -0.06, 0.04],
          [0.42, -0.1, 0.02],
        ],
        0.13,
        true,
      ),
      // Bucles pequeños interiores, más hacia la cámara.
      smallLeft: makeTube(
        [
          [0, 0.04, 0.14],
          [-0.2, 0.36, 0.22],
          [-0.52, 0.44, 0.26],
          [-0.68, 0.22, 0.18],
          [-0.48, -0.02, 0.12],
          [-0.18, -0.04, 0.1],
        ],
        0.09,
        true,
      ),
      smallRight: makeTube(
        [
          [0, 0.04, 0.14],
          [0.2, 0.36, 0.22],
          [0.52, 0.44, 0.26],
          [0.68, 0.22, 0.18],
          [0.48, -0.02, 0.12],
          [0.18, -0.04, 0.1],
        ],
        0.09,
        true,
      ),
      // Colas: bajan por la cara frontal de la caja (z = cara frontal + 0.06).
      tailLeft: makeTube(
        [
          [-0.06, 0.02, 0.3],
          [-0.2, -0.32, 1.02],
          [-0.3, -0.85, 1.1],
          [-0.38, -1.35, 1.06],
        ],
        0.115,
        false,
      ),
      tailRight: makeTube(
        [
          [0.06, 0.02, 0.3],
          [0.2, -0.32, 1.02],
          [0.3, -0.85, 1.1],
          [0.38, -1.35, 1.06],
        ],
        0.115,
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
    <group position={[0, 0.22, 0]} rotation={[-0.22, 0, 0]} scale={1.02}>
      <mesh geometry={geometries.largeLeft} scale={[1, 0.62, 0.68]} rotation={[0.05, 0.16, 0.04]}>
        <primitive object={bowMaterial} attach="material" />
      </mesh>
      <mesh geometry={geometries.largeRight} scale={[1, 0.62, 0.68]} rotation={[0.05, -0.16, -0.04]}>
        <primitive object={bowMaterial} attach="material" />
      </mesh>
      <mesh geometry={geometries.smallLeft} scale={[1, 0.6, 0.68]} rotation={[0.02, 0.24, 0.03]}>
        <primitive object={bowMaterial} attach="material" />
      </mesh>
      <mesh geometry={geometries.smallRight} scale={[1, 0.6, 0.68]} rotation={[0.02, -0.24, -0.03]}>
        <primitive object={bowMaterial} attach="material" />
      </mesh>
      {/* Colas aplanadas como cinta sobre la cara frontal. */}
      <mesh geometry={geometries.tailLeft} scale={[1.45, 1, 0.45]} rotation={[0.06, 0.05, 0.04]}>
        <primitive object={bowMaterial} attach="material" />
      </mesh>
      <mesh geometry={geometries.tailRight} scale={[1.45, 1, 0.45]} rotation={[0.06, -0.05, -0.04]}>
        <primitive object={bowMaterial} attach="material" />
      </mesh>

      {/* Nudo grande, protagonista. */}
      <mesh position={[0, 0.02, 0.12]} scale={[1.3, 0.95, 0.95]}>
        <sphereGeometry args={[0.21, 24, 18]} />
        <primitive object={bowMaterial} attach="material" />
      </mesh>
      <mesh position={[0, 0.02, 0.12]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.22, 0.04, 10, 32]} />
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
  const bodyGeometry = useMemo(() => createSilkGeometry(2.05, 1.55, 2.05, 0.09, 0.11), []);
  const lidGeometry = useMemo(() => createSilkGeometry(2.2, 0.44, 2.2, 0.08, 0.05), []);

  const silkMaterial = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: new THREE.Color("#F7E6CC"),
        roughness: 0.28,
        metalness: 0,
        sheen: 0.75,
        sheenRoughness: 0.22,
        sheenColor: new THREE.Color("#FFE8C8"),
        clearcoat: 0.25,
        clearcoatRoughness: 0.38,
        envMapIntensity: 0.4,
        bumpMap: silkBump ?? undefined,
        bumpScale: 0.55,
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
      lidRef.current.position.y = 0.99 + progress.current * 1.35;
      lidRef.current.rotation.z = progress.current * -0.14;
      lidRef.current.rotation.x = progress.current * 0.08;
    }

    if (glowRef.current) {
      const material = glowRef.current.material as THREE.MeshBasicMaterial;
      material.opacity = progress.current * 0.9;
      glowRef.current.scale.setScalar(0.35 + progress.current * 2.1);
    }

    if (openLightRef.current) {
      openLightRef.current.intensity = progress.current * 12;
    }
  });

  return (
    <group>
      <mesh geometry={bodyGeometry} position={[0, 0, 0]}>
        <primitive object={silkMaterial} attach="material" />
      </mesh>

      <mesh position={[0, 0.79, 0]}>
        <boxGeometry args={[2.05, 0.025, 2.05]} />
        <meshBasicMaterial color="#7B5B3F" transparent opacity={0.1} depthWrite={false} />
      </mesh>

      {/* Cintas verticales del cuerpo. */}
      {[1.04, -1.04].map((z) => (
        <RoundedBox
          key={`ribbon-z-${z}`}
          args={[0.34, 1.59, 0.07]}
          radius={0.022}
          smoothness={3}
          position={[0, 0, z]}
        >
          <primitive object={goldMaterial} attach="material" />
        </RoundedBox>
      ))}
      {[1.04, -1.04].map((x) => (
        <RoundedBox
          key={`ribbon-x-${x}`}
          args={[0.07, 1.59, 0.34]}
          radius={0.022}
          smoothness={3}
          position={[x, 0, 0]}
        >
          <primitive object={goldMaterial} attach="material" />
        </RoundedBox>
      ))}

      <mesh ref={glowRef} position={[0, 0.65, 0]} scale={0.35}>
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
        position={[0, 0.85, 0.2]}
        color="#FFD28E"
        intensity={0}
        distance={5}
        decay={2}
      />

      <group ref={lidRef} position={[0, 0.99, 0]}>
        <mesh geometry={lidGeometry}>
          <primitive object={silkMaterial} attach="material" />
        </mesh>

        <RoundedBox args={[2.22, 0.07, 0.34]} radius={0.022} smoothness={3} position={[0, 0.23, 0]}>
          <primitive object={goldMaterial} attach="material" />
        </RoundedBox>
        <RoundedBox args={[0.34, 0.07, 2.22]} radius={0.022} smoothness={3} position={[0, 0.23, 0]}>
          <primitive object={goldMaterial} attach="material" />
        </RoundedBox>

        {[1.12, -1.12].map((z) => (
          <RoundedBox
            key={`lid-z-${z}`}
            args={[0.34, 0.46, 0.07]}
            radius={0.022}
            smoothness={3}
            position={[0, 0, z]}
          >
            <primitive object={goldMaterial} attach="material" />
          </RoundedBox>
        ))}
        {[1.12, -1.12].map((x) => (
          <RoundedBox
            key={`lid-x-${x}`}
            args={[0.07, 0.46, 0.34]}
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
    groupRef.current.position.y = -0.14 + Math.sin(time * 0.85) * 0.05;
    groupRef.current.rotation.z = Math.sin(time * 0.52) * 0.02;
    groupRef.current.rotation.x = Math.cos(time * 0.42) * 0.016;
  });

  return <group ref={groupRef}>{children}</group>;
}

/** Aros orbitales VISIBLES: toros dorados reales, no shader tenue. */
function OrbitalRings() {
  const first = useRef<THREE.Mesh>(null);
  const second = useRef<THREE.Mesh>(null);
  const third = useRef<THREE.Mesh>(null);

  const material = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: new THREE.Color("#F2CE8B"),
        transparent: true,
        opacity: 0.65,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        toneMapped: false,
      }),
    [],
  );

  useEffect(() => () => material.dispose(), [material]);

  useFrame((_, delta) => {
    if (first.current) first.current.rotation.z += delta * 0.1;
    if (second.current) second.current.rotation.y += delta * 0.08;
    if (third.current) third.current.rotation.x += delta * 0.06;
  });

  return (
    <group position={[0, 0.15, 0]}>
      <mesh ref={first} rotation={[1.15, 0.2, 0.25]}>
        <torusGeometry args={[2.7, 0.014, 8, 180]} />
        <primitive object={material} attach="material" />
      </mesh>
      <mesh ref={second} rotation={[0.6, 1.0, -0.3]}>
        <torusGeometry args={[2.95, 0.013, 8, 180]} />
        <primitive object={material} attach="material" />
      </mesh>
      <mesh ref={third} rotation={[1.65, -0.5, 0.9]}>
        <torusGeometry args={[3.2, 0.012, 8, 180]} />
        <primitive object={material} attach="material" />
      </mesh>
    </group>
  );
}

function SpiralSparks() {
  const pointsRef = useRef<THREE.Points>(null);
  const isMobile = window.innerWidth < 768;
  const count = isMobile ? 80 : 110;

  const geometry = useMemo(() => {
    const random = seededRandom(8841);
    const positions = new Float32Array(count * 3);

    for (let index = 0; index < count; index += 1) {
      const t = index / count;
      const angle = t * Math.PI * 5.4 + random() * 0.42;
      const radius = 1.05 + Math.sin(t * Math.PI * 3.1) * 0.3 + random() * 0.26;
      const height = -0.9 + t * 2.7 + (random() - 0.5) * 0.2;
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
        size={0.06}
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

/**
 * Bokeh PEQUEÑO: puntitos suaves dispersos al fondo (dorado, lavanda, durazno),
 * nunca una nube blanca grande. Sustituye a los Sparkles de tamaño 10-13.
 */
function BokehDots() {
  const pointsRef = useRef<THREE.Points>(null);

  const { geometry } = useMemo(() => {
    const random = seededRandom(4417);
    const count = 24;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const palette: Array<[number, number, number]> = [
      [1.0, 0.85, 0.6],
      [0.85, 0.75, 0.95],
      [1.0, 0.8, 0.65],
      [1.0, 0.96, 0.9],
    ];
    for (let i = 0; i < count; i += 1) {
      positions[i * 3] = (random() - 0.5) * 6.4;
      positions[i * 3 + 1] = -1.4 + random() * 3.6;
      positions[i * 3 + 2] = -2.4 - random() * 1.1;
      const c = palette[Math.floor(random() * palette.length)];
      colors[i * 3] = c[0];
      colors[i * 3 + 1] = c[1];
      colors[i * 3 + 2] = c[2];
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    g.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    return { geometry: g };
  }, []);

  const sparkTexture = useMemo(() => makeSparkTexture(), []);

  useEffect(
    () => () => {
      geometry.dispose();
      sparkTexture?.dispose();
    },
    [geometry, sparkTexture],
  );

  useFrame(({ clock }) => {
    if (!pointsRef.current) return;
    pointsRef.current.position.y = Math.sin(clock.elapsedTime * 0.25) * 0.06;
  });

  return (
    <points ref={pointsRef} geometry={geometry} frustumCulled={false}>
      <pointsMaterial
        map={sparkTexture ?? undefined}
        vertexColors
        size={0.3}
        sizeAttenuation
        transparent
        opacity={0.65}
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
  const count = isMobile ? 12 : 14;

  const ribbonMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: new THREE.Color("#E8C382"),
        metalness: 0.55,
        roughness: 0.3,
        emissive: new THREE.Color("#8A5A1E"),
        emissiveIntensity: 0.22,
        envMapIntensity: 0.9,
        transparent: true,
        opacity: 0.62,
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
    <sprite position={[0, 0.15, -1.7]} scale={[3.2, 2.8, 1]}>
      <spriteMaterial
        map={texture ?? undefined}
        transparent
        opacity={0.5}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        toneMapped={false}
      />
    </sprite>
  );
}

function FloorShadow() {
  const texture = useMemo(() => makeShadowTexture(), []);
  useEffect(() => () => texture?.dispose(), [texture]);

  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.12, 0]}>
      <planeGeometry args={[3.6, 3.6]} />
      <meshBasicMaterial map={texture ?? undefined} transparent depthWrite={false} opacity={0.4} />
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

export function GiftCoverScene({ opening, onReady, onFail }: GiftCoverSceneProps) {
  const goldMaterial = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: new THREE.Color("#EFC887"),
        metalness: 0.6,
        roughness: 0.22,
        clearcoat: 0.4,
        clearcoatRoughness: 0.18,
        emissive: new THREE.Color("#8A5A1E"),
        emissiveIntensity: 0.26,
        envMapIntensity: 1.5,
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
      camera={{ position: [0, 1.45, 6.6], fov: 38, near: 0.1, far: 30 }}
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
      <ambientLight intensity={0.16} color="#FFF3E2" />
      <hemisphereLight args={["#FFF5E6", "#B7A7C9", 0.12]} />
      <pointLight
        position={[2.2, 2.2, 3]}
        intensity={3.6}
        distance={10}
        decay={2}
        color="#FFD28E"
      />
      <pointLight
        position={[-2.5, 1, 2]}
        intensity={1.4}
        distance={8}
        decay={2}
        color="#FFE8C8"
      />
      <pointLight
        position={[0, 1.8, 0.8]}
        intensity={1.2}
        distance={6}
        decay={2}
        color="#FFD28E"
      />
      <pointLight
        position={[-2.4, 0.8, -2.1]}
        intensity={0.8}
        distance={9}
        decay={2}
        color="#CBB8F0"
      />
      <directionalLight position={[-3.6, 2.6, -2.2]} intensity={0.5} color="#FFC98A" />

      <Halo />
      <BokehDots />

      <group rotation={[0.1, -0.38, 0.03]} position={[0, -0.22, 0]}>
        <FloatingBox>
          <GiftBox opening={opening} goldMaterial={goldMaterial} />
        </FloatingBox>
        <OrbitalRings />
        <SpiralSparks />
        <Sparkles
          count={isMobile ? 130 : 160}
          scale={[2.4, 2, 2.4]}
          position={[0, 1.05, 0]}
          size={2.6}
          speed={0.38}
          opacity={0.9}
          color="#FFE2A8"
          noise={0.45}
        />
        <Sparkles
          count={isMobile ? 110 : 140}
          scale={[3.4, 2.6, 3.4]}
          position={[0, 0.1, 0]}
          size={1.8}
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
          luminanceThreshold={0.9}
          luminanceSmoothing={0.2}
          intensity={0.7}
          mipmapBlur
          radius={0.4}
        />
      </EffectComposer>
    </Canvas>
  );
}
