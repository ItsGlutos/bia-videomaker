import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer } from "@react-three/drei";
import * as THREE from "three";
import { useMediaQuery } from "../../lib/hooks";

/*
 * iPhone 12 branco — modelo procedural.
 * Proporções reais: 146,7 × 71,5 × 7,4 mm (bump até ~8,9 mm).
 * Cena normalizada com altura = 3 unidades.
 * A tela mostra uma ilha de edição: o telefone é apresentado como
 * ferramenta de pós-produção.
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

const FRAME = "#f4f1ea";
const BACK_GLASS = "#faf7f1";
const BUMP_PLATE = "#f6f3ec";
const LENS_GLASS = "#122336";
const SCREEN_OFF = "#0b0806";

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

function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/** Tela de edição: timeline, clipes e waveform. */
function useScreenTexture() {
  return useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 1024;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;

    const bg = ctx.createLinearGradient(0, 0, 0, 1024);
    bg.addColorStop(0, "#1b1411");
    bg.addColorStop(0.55, "#120d0a");
    bg.addColorStop(1, "#0a0705");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 512, 1024);

    // Top bar
    ctx.fillStyle = "rgba(247, 244, 237, 0.92)";
    ctx.font = "600 17px Arial, sans-serif";
    ctx.fillText("BIA · EDIT", 40, 58);
    ctx.textAlign = "right";
    ctx.fillStyle = "#e8b008";
    ctx.font = "600 16px 'Courier New', monospace";
    ctx.fillText("00:02:14:08", 472, 58);
    ctx.textAlign = "left";
    ctx.strokeStyle = "rgba(247,244,237,0.14)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(40, 76);
    ctx.lineTo(472, 76);
    ctx.stroke();

    // Preview frame — still in gold and marsala
    roundRectPath(ctx, 40, 96, 432, 236, 10);
    ctx.save();
    ctx.clip();
    const still = ctx.createLinearGradient(40, 96, 472, 332);
    still.addColorStop(0, "#f5cf4e");
    still.addColorStop(1, "#6b2333");
    ctx.fillStyle = still;
    ctx.fillRect(40, 96, 432, 236);
    ctx.fillStyle = "rgba(18, 13, 11, 0.72)";
    ctx.beginPath();
    ctx.arc(320, 230, 92, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(247,244,237,0.18)";
    ctx.fillRect(40, 250, 432, 82);
    ctx.restore();

    // Play glyph
    ctx.fillStyle = "rgba(247, 244, 237, 0.95)";
    ctx.beginPath();
    ctx.moveTo(116, 194);
    ctx.lineTo(116, 234);
    ctx.lineTo(148, 214);
    ctx.closePath();
    ctx.fill();

    // Timeline panel
    ctx.fillStyle = "rgba(9, 7, 5, 0.82)";
    roundRectPath(ctx, 40, 356, 432, 588, 10);
    ctx.fill();
    ctx.strokeStyle = "rgba(247,244,237,0.12)";
    ctx.lineWidth = 1;
    roundRectPath(ctx, 40, 356, 432, 588, 10);
    ctx.stroke();

    // Ruler
    ctx.fillStyle = "rgba(247,244,237,0.5)";
    ctx.font = "500 11px 'Courier New', monospace";
    for (let i = 0; i <= 10; i++) {
      const x = 76 + i * 38;
      ctx.fillRect(x, 372, 1, i % 2 === 0 ? 9 : 4);
      if (i % 2 === 0) ctx.fillText(`${i}s`, x + 3, 394);
    }

    const tracks = [
      { label: "V2", y: 430 },
      { label: "V1", y: 512 },
      { label: "A1", y: 600 },
    ];
    for (const track of tracks) {
      ctx.fillStyle = "rgba(247,244,237,0.38)";
      ctx.font = "600 11px 'Courier New', monospace";
      ctx.fillText(track.label, 48, track.y + 16);
      ctx.strokeStyle = "rgba(247,244,237,0.08)";
      ctx.beginPath();
      ctx.moveTo(76, track.y + 24);
      ctx.lineTo(472, track.y + 24);
      ctx.stroke();
    }

    const clip = (x: number, y: number, w: number, h: number, color: string) => {
      ctx.fillStyle = color;
      roundRectPath(ctx, x, y, w, h, 3);
      ctx.fill();
      ctx.fillStyle = "rgba(10, 8, 6, 0.38)";
      ctx.fillRect(x + 3, y + h - 8, w - 6, 3);
    };

    clip(84, 430, 164, 40, "#e8b008");
    clip(258, 430, 104, 40, "#832b3d");
    clip(372, 430, 82, 40, "#d4c1a9");
    clip(120, 512, 96, 40, "#832b3d");
    clip(226, 512, 176, 40, "#e8b008");

    // Audio waveform
    ctx.fillStyle = "rgba(220, 138, 151, 0.72)";
    for (let i = 0; i < 68; i++) {
      const x = 84 + i * 5.7;
      const amp = 4 + Math.abs(Math.sin(i * 0.62)) * 16;
      ctx.fillRect(x, 608 + (24 - amp), 2.4, amp * 2);
    }

    // Playhead
    ctx.strokeStyle = "#f1c224";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(296, 404);
    ctx.lineTo(296, 928);
    ctx.stroke();
    ctx.fillStyle = "#f1c224";
    ctx.beginPath();
    ctx.moveTo(288, 404);
    ctx.lineTo(304, 404);
    ctx.lineTo(296, 416);
    ctx.closePath();
    ctx.fill();

    // Footer
    ctx.fillStyle = "rgba(247,244,237,0.45)";
    ctx.font = "500 12px 'Courier New', monospace";
    ctx.fillText("SEQ 01 · 24 fps · 4K", 48, 920);
    ctx.textAlign = "right";
    ctx.fillText("100%", 464, 920);
    ctx.textAlign = "left";

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    return tex;
  }, []);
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
        metalness: 0.32,
        roughness: 0.38,
        envMapIntensity: 1.1,
      }),
    [],
  );

  return (
    <group>
      {/* Corpo em alumínio branco */}
      <mesh geometry={bodyGeometry} material={frameMaterial} />

      {/* Vidro da tela */}
      <mesh geometry={screenGeometry} position={[0, 0, FACE_Z + 0.001]}>
        <meshPhysicalMaterial
          color={SCREEN_OFF}
          metalness={0.2}
          roughness={0.14}
          clearcoat={1}
          clearcoatRoughness={0.08}
          envMapIntensity={1.2}
        />
      </mesh>

      {/* Interface de edição */}
      {screenTexture && (
        <mesh position={[0, 0, FACE_Z + 0.0025]}>
          <planeGeometry args={[SCREEN_W - 0.1, SCREEN_H - 0.1]} />
          <meshStandardMaterial
            map={screenTexture}
            emissiveMap={screenTexture}
            emissive="#ffffff"
            emissiveIntensity={0.34}
            metalness={0.1}
            roughness={0.24}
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

      {/* Traseira em vidro branco */}
      <mesh
        geometry={screenGeometry}
        position={[0, 0, -FACE_Z - 0.001]}
        rotation={[0, Math.PI, 0]}
      >
        <meshPhysicalMaterial
          color={BACK_GLASS}
          metalness={0.08}
          roughness={0.34}
          clearcoat={0.8}
          clearcoatRoughness={0.16}
          envMapIntensity={1.2}
        />
      </mesh>

      {/* Módulo de câmeras branco */}
      <mesh geometry={bumpGeometry} position={[BUMP_X, BUMP_Y, -FACE_Z - 0.02]}>
        <meshPhysicalMaterial
          color={BUMP_PLATE}
          metalness={0.25}
          roughness={0.28}
          clearcoat={0.9}
          clearcoatRoughness={0.14}
          envMapIntensity={1.2}
        />
      </mesh>

      {/* Duas lentes verticais */}
      {[BUMP_Y + 0.135, BUMP_Y - 0.135].map((y) => (
        <group key={y} position={[BUMP_X + 0.075, y, -FACE_Z - 0.05]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.138, 0.148, 0.036, 40]} />
            <meshStandardMaterial
              color="#d8d4ca"
              metalness={0.9}
              roughness={0.22}
              envMapIntensity={1.5}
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
            <meshStandardMaterial color="#c3beb2" metalness={0.9} roughness={0.24} />
          </mesh>
        </group>
      ))}

      {/* Flash + microfone */}
      <group position={[BUMP_X - 0.155, BUMP_Y + 0.13, -FACE_Z - 0.05]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.052, 0.052, 0.016, 28]} />
          <meshStandardMaterial color="#c9c3b7" metalness={0.85} roughness={0.28} />
        </mesh>
        <mesh position={[0, 0, -0.012]} rotation={[0, Math.PI, 0]}>
          <circleGeometry args={[0.036, 24]} />
          <meshStandardMaterial
            color="#f4dcae"
            emissive="#ffcf87"
            emissiveIntensity={0.32}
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
        <meshStandardMaterial color="#2a2420" metalness={0.2} roughness={0.8} />
      </mesh>

      {/* Botões laterais */}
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

      {/* Porta Lightning */}
      <mesh position={[0, -H / 2 + 0.004, 0]}>
        <boxGeometry args={[0.16, 0.014, 0.045]} />
        <meshStandardMaterial color="#b9b3a7" metalness={0.3} roughness={0.7} />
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
    if (!window.matchMedia("(pointer: fine)").matches) return;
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

    // Diagonal fixa + giro lento e contínuo + flutuação.
    group.rotation.y = -0.55 + t * 0.12;
    group.rotation.x = 0.14 + Math.sin(t * 0.42) * 0.045;
    group.rotation.z = -0.24 + Math.sin(t * 0.3) * 0.028;
    group.position.y = Math.sin(t * 0.75) * 0.075;
    group.position.x = Math.sin(t * 0.52) * 0.04;

    const k = 3.2;
    damped.current.x = THREE.MathUtils.damp(damped.current.x, pointer.current.x, k, delta);
    damped.current.y = THREE.MathUtils.damp(damped.current.y, pointer.current.y, k, delta);

    group.position.x += damped.current.x * 0.1;
    group.position.y -= damped.current.y * 0.07;
    group.rotation.x += damped.current.y * 0.08;
    group.rotation.y += damped.current.x * 0.12;
  });

  return (
    <group ref={groupRef} rotation={[0.14, -0.55, -0.24]}>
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
      <ambientLight intensity={0.85} />
      <directionalLight position={[4, 6, 7]} intensity={2.1} />
      <directionalLight position={[-6, 2, -5]} intensity={0.9} color="#cfd8e6" />
      <directionalLight position={[0, 2.5, 8]} intensity={0.75} color="#fff4dc" />
      <directionalLight position={[-2, 3, -7]} intensity={1.1} color="#e4ecff" />
      <pointLight position={[0, -3.6, 3.4]} intensity={0.5} color="#ffe1c4" />

      <Environment resolution={256} frames={1}>
        <Lightformer
          form="rect"
          intensity={2.8}
          color="#ffffff"
          position={[0, 4, 5]}
          scale={[7, 3, 1]}
        />
        <Lightformer
          form="rect"
          intensity={1.4}
          color="#f7ead2"
          position={[-5, 0.5, 3]}
          rotation={[0, Math.PI / 2, 0]}
          scale={[4, 5, 1]}
        />
        <Lightformer
          form="rect"
          intensity={1.1}
          color="#e9c9c2"
          position={[5, -1, 2]}
          rotation={[0, -Math.PI / 2, 0]}
          scale={[4, 5, 1]}
        />
        <Lightformer
          form="rect"
          intensity={1.6}
          color="#f4f6fb"
          position={[0, 1, -6]}
          rotation={[0, Math.PI, 0]}
          scale={[6, 8, 1]}
        />
      </Environment>

      <PhoneRig reduced={reduced} />
      <RefreshEnvironment />

      <ContactShadows
        position={[0, -1.82, 0]}
        opacity={0.26}
        scale={7}
        blur={2.8}
        far={2.6}
        resolution={256}
        color="#2a1d17"
      />
    </>
  );
}

export default function ToolStage() {
  const reduced = usePrefersReducedMotion();
  const coarse = useMediaQuery("(pointer: coarse)");
  const wrapRef = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      (entries) => {
        setVisible(entries.some((entry) => entry.isIntersecting));
      },
      { rootMargin: "120px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div className="tool-canvas-wrap" ref={wrapRef}>
      <Canvas
        dpr={coarse ? [1, 1.25] : [1, 1.75]}
        gl={{ antialias: true, alpha: true }}
        camera={{ position: [0, 0, 6.8], fov: 30, near: 0.1, far: 40 }}
        frameloop={!visible ? "never" : reduced ? "demand" : "always"}
        className="tool-canvas"
        style={{ position: "absolute", inset: 0 }}
        aria-hidden="true"
      >
        <Scene reduced={reduced} />
      </Canvas>
    </div>
  );
}
