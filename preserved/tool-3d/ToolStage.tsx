import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer } from "@react-three/drei";
import * as THREE from "three";

/*
 * iPhone 12 — modelo procedural.
 * Proporções reais: 146,7 × 71,5 × 7,4 mm (bump até ~8,9 mm).
 * Cena normalizada com altura = 3 unidades.
 */
const H = 3;
const W = H * (71.5 / 146.7);
const D = H * (7.4 / 146.7);
const R = 0.2;
const BEVEL = 0.008;

const FACE_Z = D / 2 + BEVEL;
const SCREEN_INSET = 0.06;
const SCREEN_W = W - SCREEN_INSET * 2;
const SCREEN_H = H - SCREEN_INSET * 2;
const SCREEN_R = 0.17;

const BUMP = 0.58;
const BUMP_X = W / 2 - 0.16 - BUMP / 2;
const BUMP_Y = H / 2 - 0.16 - BUMP / 2;

const FRAME = "#35343a";
const BACK_GLASS = "#23252a";
const LENS_GLASS = "#122336";

function roundedRect(w: number, h: number, r: number) {
  const s = new THREE.Shape();
  const x = -w / 2;
  const y = -h / 2;

  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);

  return s;
}

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = () => setReduced(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  return reduced;
}

function useScreenTexture() {
  const texture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 1024;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;

    const bg = ctx.createLinearGradient(0, 0, 0, 1024);
    bg.addColorStop(0, "#16202b");
    bg.addColorStop(0.46, "#0b1118");
    bg.addColorStop(1, "#06090d");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 512, 1024);

    ctx.strokeStyle = "rgba(130, 170, 210, 0.07)";
    ctx.lineWidth = 1;
    for (let x = 64; x < 512; x += 64) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 1024);
      ctx.stroke();
    }
    for (let y = 64; y < 1024; y += 64) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(512, y);
      ctx.stroke();
    }

    const vignette = ctx.createRadialGradient(256, 512, 90, 256, 512, 640);
    vignette.addColorStop(0, "rgba(0,0,0,0)");
    vignette.addColorStop(1, "rgba(0,0,0,0.6)");
    ctx.fillStyle = vignette;
    ctx.fillRect(0, 0, 512, 1024);

    // Corner framing brackets
    ctx.strokeStyle = "rgba(255,255,255,0.8)";
    ctx.lineWidth = 3;
    ctx.lineCap = "round";
    const m = 52;
    const l = 44;
    const corners: Array<[number, number, number, number]> = [
      [m, m + l, m, m],
      [m + l, m, m, m],
      [512 - m - l, m, 512 - m, m],
      [512 - m, m, 512 - m, m + l],
      [m, 1024 - m - l, m, 1024 - m],
      [m, 1024 - m, m + l, 1024 - m],
      [512 - m, 1024 - m - l, 512 - m, 1024 - m],
      [512 - m - l, 1024 - m, 512 - m, 1024 - m],
    ];
    for (const [x1, y1, x2, y2] of corners) {
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    }

    // Center reticle
    ctx.strokeStyle = "rgba(255,255,255,0.26)";
    ctx.lineWidth = 2;
    ctx.strokeRect(256 - 72, 512 - 72, 144, 144);
    ctx.strokeStyle = "rgba(255,255,255,0.45)";
    ctx.beginPath();
    ctx.moveTo(256 - 18, 512);
    ctx.lineTo(256 + 18, 512);
    ctx.moveTo(256, 512 - 18);
    ctx.lineTo(256, 512 + 18);
    ctx.stroke();

    // REC + timecode
    ctx.fillStyle = "#ff453a";
    ctx.beginPath();
    ctx.arc(60, 66, 9, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "rgba(255,255,255,0.92)";
    ctx.font = "600 20px Arial, sans-serif";
    ctx.fillText("REC", 80, 73);

    ctx.textAlign = "right";
    ctx.font = "500 18px Arial, sans-serif";
    ctx.fillText("00:12:04", 452, 73);
    ctx.textAlign = "left";

    // Bottom metadata
    ctx.font = "600 18px Arial, sans-serif";
    ctx.fillText("4K · 24", 60, 972);

    ctx.textAlign = "right";
    ctx.fillText("BIA · VÍDEO", 452, 972);
    ctx.textAlign = "left";

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    return tex;
  }, []);

  return texture;
}

function IPhone() {
  const screenTexture = useScreenTexture();

  const bodyGeometry = useMemo(() => {
    const geo = new THREE.ExtrudeGeometry(roundedRect(W, H, R), {
      depth: D,
      bevelEnabled: true,
      bevelThickness: BEVEL,
      bevelSize: BEVEL,
      bevelSegments: 3,
      curveSegments: 28,
    });
    geo.center();
    geo.computeVertexNormals();
    return geo;
  }, []);

  const screenGeometry = useMemo(
    () => new THREE.ShapeGeometry(roundedRect(SCREEN_W, SCREEN_H, SCREEN_R), 32),
    [],
  );

  const bumpGeometry = useMemo(() => {
    const geo = new THREE.ExtrudeGeometry(roundedRect(BUMP, BUMP, 0.13), {
      depth: 0.05,
      bevelEnabled: true,
      bevelThickness: 0.008,
      bevelSize: 0.012,
      bevelSegments: 3,
      curveSegments: 20,
    });
    geo.center();
    geo.computeVertexNormals();
    return geo;
  }, []);

  const notchGeometry = useMemo(
    () => new THREE.ShapeGeometry(roundedRect(0.52, 0.09, 0.045), 20),
    [],
  );

  const frameMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: FRAME,
        metalness: 0.88,
        roughness: 0.32,
        envMapIntensity: 1.15,
      }),
    [],
  );

  return (
    <group>
      {/* Aluminum body */}
      <mesh geometry={bodyGeometry} material={frameMaterial} />

      {/* Screen glass */}
      <mesh geometry={screenGeometry} position={[0, 0, FACE_Z + 0.001]}>
        <meshPhysicalMaterial
          color="#04060a"
          metalness={0.35}
          roughness={0.16}
          clearcoat={1}
          clearcoatRoughness={0.1}
          envMapIntensity={1.1}
        />
      </mesh>

      {/* Lit viewfinder UI */}
      {screenTexture && (
        <mesh position={[0, 0, FACE_Z + 0.0025]}>
          <planeGeometry args={[SCREEN_W - 0.1, SCREEN_H - 0.1]} />
          <meshStandardMaterial
            map={screenTexture}
            emissiveMap={screenTexture}
            emissive="#ffffff"
            emissiveIntensity={0.42}
            metalness={0.1}
            roughness={0.22}
            toneMapped={false}
          />
        </mesh>
      )}

      {/* Notch */}
      <mesh
        geometry={notchGeometry}
        position={[0, SCREEN_H / 2 - 0.055, FACE_Z + 0.004]}
      >
        <meshStandardMaterial color="#000000" metalness={0} roughness={0.4} />
      </mesh>

      {/* Back glass */}
      <mesh
        geometry={screenGeometry}
        position={[0, 0, -FACE_Z - 0.001]}
        rotation={[0, Math.PI, 0]}
      >
        <meshPhysicalMaterial
          color={BACK_GLASS}
          metalness={0.15}
          roughness={0.28}
          clearcoat={0.7}
          clearcoatRoughness={0.22}
          envMapIntensity={1.1}
        />
      </mesh>

      {/* Camera bump plate */}
      <mesh geometry={bumpGeometry} position={[BUMP_X, BUMP_Y, -FACE_Z - 0.02]}>
        <meshPhysicalMaterial
          color="#34363b"
          metalness={0.5}
          roughness={0.24}
          clearcoat={0.8}
          clearcoatRoughness={0.18}
          envMapIntensity={1.1}
        />
      </mesh>

      {/* Two vertical lenses */}
      {[BUMP_Y + 0.135, BUMP_Y - 0.135].map((y) => (
        <group key={y} position={[BUMP_X + 0.075, y, -FACE_Z - 0.05]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.138, 0.148, 0.036, 40]} />
            <meshStandardMaterial
              color="#7a7d85"
              metalness={0.95}
              roughness={0.2}
              envMapIntensity={1.6}
            />
          </mesh>
          <mesh position={[0, 0, -0.024]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.104, 0.104, 0.02, 40]} />
            <meshPhysicalMaterial
              color={LENS_GLASS}
              metalness={0.8}
              roughness={0.05}
              clearcoat={1}
              clearcoatRoughness={0.03}
              envMapIntensity={2}
            />
          </mesh>
          <mesh position={[0, 0, -0.036]} rotation={[0, Math.PI, 0]}>
            <circleGeometry args={[0.046, 32]} />
            <meshStandardMaterial
              color="#3f7fb0"
              emissive="#1e4d75"
              emissiveIntensity={0.8}
              metalness={0.6}
              roughness={0.12}
            />
          </mesh>
          <mesh position={[0, 0, -0.001]}>
            <torusGeometry args={[0.112, 0.006, 8, 40]} />
            <meshStandardMaterial color="#9aa0a8" metalness={0.95} roughness={0.22} />
          </mesh>
        </group>
      ))}

      {/* Flash + mic */}
      <group position={[BUMP_X - 0.155, BUMP_Y + 0.13, -FACE_Z - 0.05]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.052, 0.052, 0.016, 28]} />
          <meshStandardMaterial color="#6f6961" metalness={0.9} roughness={0.26} />
        </mesh>
        <mesh position={[0, 0, -0.012]} rotation={[0, Math.PI, 0]}>
          <circleGeometry args={[0.036, 24]} />
          <meshStandardMaterial
            color="#f4dcae"
            emissive="#ffcf87"
            emissiveIntensity={0.35}
            metalness={0.2}
            roughness={0.35}
          />
        </mesh>
      </group>

      <mesh
        position={[BUMP_X - 0.155, BUMP_Y - 0.13, -FACE_Z - 0.045]}
        rotation={[0, Math.PI, 0]}
      >
        <circleGeometry args={[0.014, 20]} />
        <meshStandardMaterial color="#070605" metalness={0.2} roughness={0.8} />
      </mesh>

      {/* Side buttons */}
      <mesh position={[-W / 2 - 0.004, 0.62, 0]} material={frameMaterial}>
        <boxGeometry args={[0.03, 0.11, 0.05]} />
      </mesh>
      <mesh position={[-W / 2 - 0.004, 0.34, 0]} material={frameMaterial}>
        <boxGeometry args={[0.03, 0.24, 0.055]} />
      </mesh>
      <mesh position={[-W / 2 - 0.004, 0.08, 0]} material={frameMaterial}>
        <boxGeometry args={[0.03, 0.24, 0.055]} />
      </mesh>
      <mesh position={[W / 2 + 0.004, 0.28, 0]} material={frameMaterial}>
        <boxGeometry args={[0.03, 0.34, 0.055]} />
      </mesh>

      {/* Bottom Lightning port */}
      <mesh position={[0, -H / 2 + 0.004, 0]}>
        <boxGeometry args={[0.16, 0.014, 0.045]} />
        <meshStandardMaterial color="#0a0908" metalness={0.3} roughness={0.7} />
      </mesh>
    </group>
  );
}

function PhoneRig({ reduced }: { reduced: boolean }) {
  const groupRef = useRef<THREE.Group>(null);
  const pointer = useRef({ x: 0, y: 0 });
  const damped = useRef({ x: 0, y: 0 });

  useEffect(() => {
    if (reduced) return;
    const onMove = (event: PointerEvent) => {
      pointer.current.x = (event.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = (event.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [reduced]);

  useFrame((state, delta) => {
    const group = groupRef.current;
    if (!group || reduced) return;

    const t = state.clock.elapsedTime;

    group.rotation.y = Math.PI - 0.44 + t * 0.15;
    group.rotation.x = 0.1 + Math.sin(t * 0.5) * 0.055;
    group.rotation.z = -0.04 + Math.sin(t * 0.37) * 0.03;
    group.position.y = Math.sin(t * 0.8) * 0.06;
    group.position.x = Math.sin(t * 0.6) * 0.03;

    const k = 3.4;
    damped.current.x = THREE.MathUtils.damp(damped.current.x, pointer.current.x, k, delta);
    damped.current.y = THREE.MathUtils.damp(damped.current.y, pointer.current.y, k, delta);

    group.position.x += damped.current.x * 0.11;
    group.position.y -= damped.current.y * 0.08;
    group.rotation.x += damped.current.y * 0.1;
    group.rotation.y += damped.current.x * 0.16;
  });

  return (
    <group ref={groupRef} rotation={[0.1, Math.PI - 0.44, -0.04]}>
      <IPhone />
    </group>
  );
}

function RefreshEnvironment() {
  const invalidate = useThree((state) => state.invalidate);

  useEffect(() => {
    let second = 0;
    const first = requestAnimationFrame(() => {
      invalidate();
      second = requestAnimationFrame(() => invalidate());
    });
    return () => {
      cancelAnimationFrame(first);
      cancelAnimationFrame(second);
    };
  }, [invalidate]);

  return null;
}

function Scene({ reduced }: { reduced: boolean }) {
  return (
    <>
      <ambientLight intensity={0.7} />
      <directionalLight position={[4, 6, 7]} intensity={2.4} />
      <directionalLight position={[-6, 2, -5]} intensity={1.15} color="#9fb6e8" />
      <directionalLight position={[0, 2.5, 8]} intensity={0.8} color="#cfd9ff" />
      <directionalLight position={[-2, 3, -7]} intensity={1.4} color="#cfe0ff" />
      <pointLight position={[0, -3.6, 3.4]} intensity={0.55} color="#ffe7cf" />

      <Environment resolution={256} frames={1}>
        <Lightformer
          form="rect"
          intensity={2.6}
          color="#ffffff"
          position={[0, 4, 5]}
          scale={[7, 3, 1]}
        />
        <Lightformer
          form="rect"
          intensity={1.2}
          color="#dfe6f2"
          position={[-5, 0.5, 3]}
          rotation={[0, Math.PI / 2, 0]}
          scale={[4, 5, 1]}
        />
        <Lightformer
          form="rect"
          intensity={1.2}
          color="#9db8ff"
          position={[5, -1, 2]}
          rotation={[0, -Math.PI / 2, 0]}
          scale={[4, 5, 1]}
        />
        <Lightformer
          form="rect"
          intensity={1.4}
          color="#e8edf8"
          position={[0, 1, -6]}
          rotation={[0, Math.PI, 0]}
          scale={[6, 8, 1]}
        />
      </Environment>

      <PhoneRig reduced={reduced} />
      <RefreshEnvironment />

      <ContactShadows
        position={[0, -1.66, 0]}
        opacity={0.34}
        scale={7}
        blur={2.7}
        far={2.4}
        resolution={256}
        color="#1a120c"
      />
    </>
  );
}

export default function ToolStage() {
  const reduced = usePrefersReducedMotion();

  return (
    <Canvas
      dpr={[1, 1.75]}
      gl={{ antialias: true, alpha: true }}
      camera={{ position: [0, 0, 6.7], fov: 32, near: 0.1, far: 40 }}
      frameloop={reduced ? "demand" : "always"}
      className="tool-canvas"
      style={{ position: "absolute", inset: 0 }}
      aria-hidden="true"
    >
      <Scene reduced={reduced} />
    </Canvas>
  );
}
