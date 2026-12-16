import { useEffect, useLayoutEffect, useRef, useMemo } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { InstancedMesh, Object3D, Color, SpotLight, Mesh } from "three";
import { SceneError } from "../src/engine";

type Part = [number, number, number, number, number, number, string, number?];
const metal = "#354857",
  edge = "#81929b",
  gold = "#ffb344",
  ice = "#82ffe5";
const blocks: Part[] = [],
  neon: Part[] = [],
  trees: Part[] = [];
function panel(
  x: number,
  y: number,
  d: number,
  w: number,
  h: number,
  l: number,
  c = metal,
  a = 0,
) {
  blocks.push([x, y, d, w, h, l, c, a]);
}
function strip(
  x: number,
  y: number,
  d: number,
  w: number,
  h: number,
  l: number,
  c = gold,
) {
  neon.push([x, y, d, w, h, l, c]);
}
// Les distances augmentent vers la forêt. Le sol du hall est à quatre mètres.
panel(0, 3.8, -1, 14, 0.4, 10);
panel(0, 6.6, -6.1, 14, 5.2, 0.2);
panel(0, 9.15, -1, 14, 0.3, 10);
panel(0, 8.6, 4, 14, 1.2, 0.2);
for (const s of [-1, 1]) {
  panel(7.1 * s, 6.5, -1, 0.2, 5, 10);
  panel(4.5 * s, 6, 4.1, 5, 4, 0.2);
  panel(2.1 * s, 4, 8, 0.2, 8, 8);
  panel(4.5 * s, 2, 11.9, 5, 4, 0.2);
  panel(7.1 * s, 2, 17, 0.2, 4, 10);
  panel(4.5 * s, 2, 22, 5, 4, 0.3);
  panel(2.1 * s, 2, 30, 0.2, 4, 16);
  panel(5 * s, 2, 38, 6, 4, 0.4);
  for (let i = 0; i < 5; i++) {
    const d = -5 + i * 2;
    panel(6.6 * s, 6.5, d, 0.65, 5, 0.3);
    strip(6.3 * s, 5, d, 0.15, 1.6, 0.18, ice);
    panel(5.65 * s, 4.65, d, 1.1, 1.3, 1.7, "#657a83");
    panel(5.06 * s, 4.8, d, 0.1, 0.6, 1.3, "#122835");
    strip(5 * s, 4.9, d, 0.04, 0.05, 0.85, ice);
    panel(6.5 * s, 2, 17 + i - 2, 0.85, 4, 0.25);
    for (let n = 0; n < 3; n++)
      panel(
        6 * s,
        0.7 + n * 0.45,
        17,
        0.5,
        0.34,
        9,
        n === 1 ? "#c46332" : edge,
      );
  }
  for (let i = 0; i < 22; i++)
    strip(1.42 * s, 4.015, -5 + i * 0.4, 0.045, 0.02, 0.28);
  for (let i = 0; i < 8; i++) {
    const d = 23 + 2 * i;
    panel(1.85 * s, 2, d, 0.32, 4, 0.35, edge);
    panel(1.55 * s, 3.65, d, 0.58, 0.58, 0.35);
    strip(1.65 * s, 0.46, d, 0.05, 0.17, 0.4, ice);
    panel(1.1 * s, 3.65, 30, 0.19, 0.19, 16, "#ae6242");
  }
  for (let i = 0; i < 10; i++)
    strip(1.56 * s, 0.03, 12.5 + i, 0.075, 0.04, 0.6);
  for (let i = 0; i < 12; i++)
    strip(1.35 * s, 0.03, 38.5 + i, 0.08, 0.04, 0.45, ice);
}
panel(0, 8.1, 8, 4, 0.2, 8);
panel(0, 6, 12, 4, 4, 0.2);
for (let i = 0; i < 4; i++)
  strip(0, 4.55 + i * 0.28, 11.87, 2 - i * 0.38, 0.065, 0.04, ice);
for (let i = 0; i < 20; i++) {
  const y = 4 - (i + 1) * 0.2,
    d = 4 + i * 0.4;
  panel(0, y - 0.1, d + 0.2, 4, 0.2, 0.4, i % 2 ? edge : metal);
  strip(0, y + 0.008, d + 0.04, 3.9, 0.015, 0.065);
}
panel(0, -0.2, 17, 14, 0.4, 10);
panel(0, 4.15, 17, 14, 0.3, 10);
panel(0, -0.2, 30, 4, 0.4, 16);
panel(0, 4.15, 30, 4, 0.3, 16);
for (let i = 0; i < 8; i++) panel(0, 3.9, 23 + 2 * i, 4, 0.2, 0.35, edge);
const firstConsole = blocks.length,
  firstLight = neon.length;
for (const d of [0, 18, 51]) {
  const y = d === 0 ? 4 : 0;
  panel(0, y + 0.53, d, 1.12, 1.06, 0.78, edge);
  panel(0, y + 0.65, d - 0.4, 0.95, 0.6, 0.05, "#132534");
  strip(0, y + 1.08, d, 1.2, 0.06, 0.85, d === 51 ? ice : gold);
  for (let i = -1; i <= 1; i++)
    strip(i * 0.22, y + 0.66, d - 0.435, 0.12, 0.1, 0.03);
  if (d > 0) {
    panel(0, y + 1.48, d, 0.98, 0.68, 0.28, "#172532");
    for (let i = 0; i < 4; i++)
      strip(
        -0.25 + i * 0.16,
        y + 1.35 + i * 0.04,
        d - 0.15,
        0.09,
        0.13 + i * 0.08,
        0.03,
        ice,
      );
  }
}
for (const part of [...blocks.slice(firstConsole), ...neon.slice(firstLight)])
  part[0] += 1.12;
// Clairière, piste et pylône de transmission
panel(0, -0.25, 61, 100, 0.46, 46, "#275846");
panel(0, -0.04, 46, 3.4, 0.08, 16, "#927655");
for (let i = 0; i < 110; i++) {
  const x = (i % 2 ? 1 : -1) * (3.1 + ((i * 7.37) % 24)),
    d = 39 + ((i * 5.73) % 32);
  const h = 3 + ((i * 1.41) % 6);
  panel(x, 1, d, 0.42, 2, 0.42, "#533823");
  for (let j = 0; j < 3; j++)
    trees.push([
      x,
      1 + h * (0.25 + j * 0.23),
      d,
      h * (0.28 - j * 0.04),
      h * 0.6,
      h * (0.28 - j * 0.04),
      ["#144f48", "#23715a", "#458967"][j],
    ]);
}
for (const s of [-1, 1]) panel(s * 0.75, 5, 54, 0.22, 10, 0.22, edge, s * 0.11);
for (let i = 0; i < 7; i++)
  panel(0, 0.8 + i * 1.36, 54, 2.4 - i * 0.22, 0.14, 0.16, edge);
strip(0, 10, 54, 0.45, 0.48, 0.45, "#ff694d");
for (let i = 0; i < 24; i++)
  trees.push([
    Math.sin(i * 12) * 40,
    0,
    72 + (i % 4) * 3,
    9,
    16 + (i % 7),
    9,
    "#335269",
  ]);

function Batch({
  parts,
  lit = false,
  cone = false,
}: {
  parts: Part[];
  lit?: boolean;
  cone?: boolean;
}) {
  const ref = useRef<InstancedMesh>(null);
  useLayoutEffect(() => {
    const t = new Object3D();
    parts.forEach(([x, y, d, w, h, l, c, a], i) => {
      t.position.set(x, y, -d);
      t.scale.set(w, h, l);
      t.rotation.z = a || 0;
      t.updateMatrix();
      ref.current!.setMatrixAt(i, t.matrix);
      ref.current!.setColorAt(i, new Color(c));
    });
    ref.current!.instanceMatrix.needsUpdate = true;
    ref.current!.instanceColor!.needsUpdate = true;
  }, [parts]);
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, parts.length]}>
      {cone ? <coneGeometry args={[1, 1, 7]} /> : <boxGeometry />}
      {lit ? <meshBasicMaterial /> : <meshStandardMaterial roughness={0.83} />}
    </instancedMesh>
  );
}
const checkpoints = [-4, 2, 20, 47];
function walkable(x: number, d: number, power: boolean) {
  if (d < -5.5 || d > 52.8 || (!power && d > 21.45)) return false;
  const width =
    d < 3.65
      ? 4.6
      : d < 12.35
        ? 1.64
        : d < 21.55
          ? 5.3
          : d < 38.4
            ? 1.38
            : 2.38;
  return (
    Math.abs(x) < width &&
    ![0, 18, 51].some(
      (v) => Math.abs(v - d) < 0.76 && Math.abs(x - 1.12) < 0.87,
    )
  );
}
type Props = {
  stage: number;
  spawn: number;
  paused: boolean;
  lit: boolean;
  report: (zone: number, near: boolean) => void;
};
function Walk({ stage, spawn, paused, lit, report }: Props) {
  const { camera, gl } = useThree();
  const keys = useMemo(() => new Set<string>(), []);
  const pos = useRef({ x: 0, d: checkpoints[spawn], yaw: 0, pitch: -0.12 });
  const beam = useRef<SpotLight>(null),
    door = useRef<Mesh>(null);
  const last = useRef("");
  useEffect(() => {
    const el = gl.domElement;
    const down = (e: KeyboardEvent) => {
      if (!paused) keys.add(e.code);
    };
    const up = (e: KeyboardEvent) => keys.delete(e.code);
    const clear = () => keys.clear();
    const look = (e: PointerEvent) => {
      if (!paused && e.buttons === 1) {
        pos.current.yaw -= e.movementX * 0.004;
        pos.current.pitch = Math.max(
          -1.25,
          Math.min(0.95, pos.current.pitch - e.movementY * 0.004),
        );
      }
    };
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", clear);
    el.addEventListener("pointermove", look);
    return () => {
      clear();
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", clear);
      el.removeEventListener("pointermove", look);
    };
  }, [paused, keys, gl]);
  useFrame((_, dt) => {
    const p = pos.current,
      step = Math.min(0.12, dt);
    const key = (...codes: string[]) => Number(codes.some((c) => keys.has(c)));
    if (!paused) {
      p.yaw += (key("ArrowLeft") - key("ArrowRight")) * step * 1.8;
      const f = key("KeyZ", "KeyW", "ArrowUp") - key("KeyS", "ArrowDown");
      const r = key("KeyD") - key("KeyQ", "KeyA");
      const v = (step * 4) / Math.max(1, Math.hypot(f, r));
      const x = p.x + (r * Math.cos(p.yaw) - f * Math.sin(p.yaw)) * v;
      const d = p.d + (f * Math.cos(p.yaw) + r * Math.sin(p.yaw)) * v;
      const pass = stage >= 2 && door.current!.position.y > 3.9;
      if (walkable(x, p.d, pass)) p.x = x;
      if (walkable(p.x, d, pass)) p.d = d;
    }
    const y = Math.min(4, Math.max(0, (12 - p.d) / 2));
    camera.position.set(p.x, y + 1.58, -p.d);
    camera.rotation.set(
      p.pitch -
        (p.d > 4 && p.d < 12
          ? 0.32 * Math.sin(((p.d - 4) * Math.PI) / 8) * Math.cos(p.yaw)
          : 0),
      p.yaw,
      0,
      "YXZ",
    );
    const light = beam.current!;
    light.position.copy(camera.position);
    light.position.y -= 0.14;
    camera
      .getWorldDirection(light.target.position)
      .multiplyScalar(8)
      .add(camera.position);
    light.target.updateMatrixWorld();
    door.current!.position.y = Math.min(
      stage >= 2 ? 6 : 2,
      door.current!.position.y + step * 3,
    );
    const zone = p.d < 4 ? 0 : p.d < 12 ? 1 : p.d < 22 ? 2 : p.d < 38 ? 3 : 4;
    const near =
      stage < 3 && Math.hypot(p.x - 1.12, p.d - [0, 18, 51][stage]) < 2.65;
    if (last.current !== zone + ":" + near) {
      last.current = zone + ":" + near;
      report(zone, near);
    }
  });
  return (
    <>
      <spotLight
        ref={beam}
        color="#fff4d8"
        intensity={lit ? 95 : 0}
        distance={20}
        angle={0.49}
        penumbra={0.64}
      />
      <mesh ref={door} position={[0, 2, -22]}>
        <boxGeometry args={[4, 4, 0.26]} />
        <meshStandardMaterial color="#b05223" />
      </mesh>
    </>
  );
}
export function BlackoutWorld(props: Props) {
  const power = props.stage >= 2;
  return (
    <SceneError>
      <Canvas dpr={[1, 1.4]} camera={{ fov: 72, near: 0.045, far: 100 }}>
        <color attach="background" args={["#84b8cd"]} />
        <fog attach="fog" args={["#88b4bf", 12, 40]} />
        <hemisphereLight
          intensity={power ? 0.88 : 0.21}
          color="#b3deff"
          groundColor="#614339"
        />
        <directionalLight
          position={[6, 12, 4]}
          intensity={power ? 1.3 : 0.24}
        />
        <Batch parts={blocks} />
        <Batch parts={neon} lit />
        <Batch parts={trees} cone />
        <pointLight
          position={[0, 6, -0.2]}
          color="#ffb358"
          intensity={14}
          distance={7}
        />
        <pointLight
          position={[0, 2.8, -17]}
          color={power ? ice : "#ff5234"}
          intensity={power ? 40 : 5}
          distance={10}
        />
        {props.stage === 0 && (
          <group position={[1.12, 5.34, 0]} rotation={[0, 0, Math.PI / 2]}>
            <mesh>
              <cylinderGeometry args={[0.11, 0.12, 0.62, 12]} />
              <meshStandardMaterial color={gold} />
            </mesh>
            <mesh position={[0, 0.3, 0]}>
              <cylinderGeometry args={[0.18, 0.13, 0.19, 12]} />
              <meshBasicMaterial color="#fff7cf" />
            </mesh>
          </group>
        )}
        <Walk {...props} />
      </Canvas>
    </SceneError>
  );
}
