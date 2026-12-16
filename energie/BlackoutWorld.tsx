import { suits } from "./salon";
import { Group } from "three";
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
const dam: Part[] = [],
  signals: Part[] = [],
  pines: Part[] = [],
  trunks: number[][] = [];
const pine = "#23584a",
  steel = "#244359",
  concrete = "#8ea6a7",
  orange = "#df7839";
function structure(
  x: number,
  y: number,
  d: number,
  w: number,
  h: number,
  l: number,
  c = steel,
  a = 0,
) {
  dam.push([x, y, d, w, h, l, c, a]);
}
structure(0, -0.52, 1, 80, 1, 18, pine);
structure(0, -0.52, 30, 80, 1, 28, pine);
structure(0, -0.78, 13, 85, 0.2, 6, "#279cb1");
for (let i = 0; i < 80; i++) {
  const x = ((i * 17.78) % 63) - 31;
  const d = 10.4 + ((i * 3.71) % 5.2);
  signals.push([x, -0.668, d, 0.3 + (i % 4) * 0.35, 0.01, 0.04, "#8edce5"]);
}
for (let i = 0; i < 150; i++) {
  const x = ((i * 13.73) % 48) - 24,
    d = ((i * 17.3) % 46) - 9;
  if ((d > 9 && d < 17) || Math.abs(x) < (d > 17 ? 9 : 3.3)) continue;
  trunks.push([x, d]);
  const h = 4 + ((i * 3.49) % 5);
  structure(x, 1, d, 0.46, 2, 0.46, "#5f4439");
  for (let j = 0; j < 3; j++)
    pines.push([
      x,
      1 + h * (0.25 + j * 0.24),
      d,
      h * (0.27 - j * 0.045),
      h * 0.6,
      h * (0.27 - j * 0.045),
      ["#103f3b", pine, "#44825c"][j],
    ]);
}
for (let i = 0; i < 25; i++)
  pines.push([
    i * 3 - 36,
    0,
    49 + ((i * 13) % 7),
    8,
    18 + ((i * 7) % 15),
    8,
    "#526b81",
  ]);
for (let i = 0; i < 19; i++)
  structure(
    0,
    -0.1,
    10 + i / 3,
    3.8,
    0.2,
    0.316,
    i % 2 ? "#a47c59" : "#866147",
  );
structure(0, -0.08, 4, 3.4, 0.16, 12, "#aa8961");
structure(0, -0.08, 18, 3.6, 0.16, 4, concrete);
structure(0, -0.12, 24, 16, 0.24, 8, concrete);
structure(0, 6.6, 20, 16, 5.2, 0.36, steel);
structure(0, 10, 30, 16, 0.4, 20, steel);
structure(0, 5.84, 34, 16, 0.32, 12, concrete);
structure(0, 5, 40, 16, 10, 0.4, steel);
structure(0, 6.1, 34, 2.7, 0.2, 11.8, steel);
for (const s of [-1, 1]) {
  for (let i = 0; i < 5; i++) {
    const d = 10 + i * 1.5;
    structure(s * 1.8, 0.59, d, 0.14, 1.3, 0.14, steel);
    signals.push([s * 1.8, 1.28, d, 0.2, 0.14, 0.2, ice]);
  }
  structure(s * 1.8, 1.05, 13, 0.1, 0.1, 6.2, orange);
  structure(s * 4.9, 2, 20, 6.2, 4, 0.4, concrete);
  structure(s * 1.84, 2, 19.74, 0.19, 4, 0.15, orange);
  structure(s * 8, 5, 30, 0.4, 10, 20, steel);
  structure(s * 1.86, 5, 26, 0.18, 10, 4, steel);
  for (let i = 0; i < 7; i++) {
    structure(s * 1.5, 6.72, 28 + i * 1.75, 0.1, 1.4, 0.1, orange);
    structure(s * 6.6, 2, 20.8 + i, 1, 4, 0.65, steel);
    signals.push([s * 1.2, 6.21, 29 + i * 1.4, 0.06, 0.02, 0.78, ice]);
  }
  structure(s * 1.5, 7.36, 33.5, 0.1, 0.1, 11, orange);
  signals.push([s * 1.7, 5, 24, 0.08, 10, 0.08, gold]);
  for (let i = 0; i < 4; i++) {
    structure(s * 4.7, 6.5, 19.76, 5.5, 0.52, 0.15, steel);
    signals.push([s * 4.7, 5 + i, 19.75, 5.5, 0.54, 0.08, "#70c6cb"]);
  }
  for (let i = 0; i < 12; i++) {
    signals.push([s * 1.32, 0.035, -1 + i * 0.9, 0.09, 0.04, 0.47, gold]);
    signals.push([s * 1.32, 0.035, 16.3 + i * 0.65, 0.09, 0.04, 0.35, ice]);
  }
}
structure(0, 4.2, 19.7, 16, 0.38, 0.8, orange);
structure(0, 5, 28, 16, 2, 0.2, steel);
for (let i = 0; i < 5; i++)
  signals.push([0, 1 + i * 0.8, 27.88, 2.9, 0.05, 0.05, ice]);
for (const [d, y] of [
  [7, 0],
  [37, 6.2],
]) {
  structure(1.12, y + 0.65, d, 1, 1.3, 0.68, orange);
  structure(1.12, y + 1.5, d, 1.14, 0.6, 0.35, steel);
  signals.push([1.12, y + 1.52, d - 0.19, 0.9, 0.36, 0.04, ice]);
  signals.push([1.12, y + 1.88, d, 1.15, 0.06, 0.38, gold]);
}
function allowedDam(x: number, d: number, stage: number, high: boolean) {
  const a = Math.abs(x);
  if (high)
    return (
      d >= 24.4 && d < 39 && a < 1.17 && !(x > 0.31 && Math.abs(d - 37) < 0.74)
    );
  if (d < -5 || d > 27.5 || a > 11.8) return false;
  if (d > 9.6 && d < 16.4 && a > 1.44) return false;
  if (stage === 3 && d > 9.4) return false;
  if (d > 19.5 && d < 20.5 && a > 1.45) return false;
  if (d >= 20.5 && a > 5.6) return false;
  if (d >= 23.6 && a > 1.15) return false;
  if (Math.abs(d - 7) < 0.75 && Math.abs(x - 1.12) < 0.83) return false;
  return !trunks.some(([tx, td]) => Math.hypot(tx - x, td - d) < 0.58);
}
function Dam({ stage }: { stage: number }) {
  return (
    <>
      <Batch parts={dam} />
      <Batch parts={signals} lit />
      <Batch parts={pines} cone />
      {stage === 3 && (
        <mesh position={[0, 0.92, -9.88]}>
          <boxGeometry args={[3.64, 0.26, 0.15]} />
          <meshStandardMaterial color={orange} />
        </mesh>
      )}
      {[-1, 1].map((s) => (
        <group key={s} position={[s * 4.3, 7, -34]}>
          <mesh>
            <cylinderGeometry args={[1.97, 1.97, 1.96, 32]} />
            <meshStandardMaterial color={steel} />
          </mesh>
          <mesh position={[0, 1, 0]}>
            <cylinderGeometry args={[1.6, 1.6, 0.28, 32]} />
            <meshStandardMaterial color={orange} />
          </mesh>
          <mesh position={[0, 1.2, 0]}>
            <cylinderGeometry args={[0.68, 0.78, 0.32, 20]} />
            <meshStandardMaterial color={concrete} />
          </mesh>
        </group>
      ))}
      <pointLight
        position={[0, 8.6, -34]}
        intensity={46}
        color={stage === 6 ? ice : gold}
      />
    </>
  );
}

const checkpoints = [-4, 2, 20, 0, 8.5, 26];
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
export type Peer = {
  x: number;
  y: number;
  z: number;
  avatar: number;
  nick: string;
  uid: number;
};
function Visitor({ peer: p }: { peer: Peer }) {
  const ref = useRef<Group>(null);
  useFrame(({ camera }, dt) => {
    const g = ref.current!;
    const a = 1 - Math.exp(-dt * 5);
    g.position.x += (p.x - g.position.x) * a;
    g.position.y += (p.y - g.position.y) * a;
    g.position.z += (p.z - g.position.z) * a;
    g.visible = camera.position.distanceTo(g.position) > 0.95;
    g.rotation.y = Math.atan2(
      camera.position.x - g.position.x,
      camera.position.z - g.position.z,
    );
  });
  const origin = useRef<[number, number, number]>([p.x, p.y, p.z]);
  const color = suits[p.avatar];
  return (
    <group ref={ref} position={origin.current}>
      <mesh position={[0, 0.88, 0]}>
        <capsuleGeometry args={[0.27, 0.48, 5, 9]} />
        <meshStandardMaterial color={color} />
      </mesh>
      <mesh position={[0, 1.58, 0]}>
        <sphereGeometry args={[0.31, 14, 9]} />
        <meshStandardMaterial color={color} />
      </mesh>
      <mesh position={[0, 1.6, 0.18]} scale={[1, 0.55, 0.68]}>
        <sphereGeometry args={[0.28, 12, 8]} />
        <meshStandardMaterial color="#102533" />
      </mesh>
      {[-1, 1].map((n) => (
        <group key={n}>
          <mesh position={[n * 0.15, 0.28, 0]}>
            <capsuleGeometry args={[0.106, 0.35, 4, 8]} />
            <meshStandardMaterial color="#203845" />
          </mesh>
          <mesh position={[n * 0.34, 0.93, 0]}>
            <capsuleGeometry args={[0.09, 0.34, 4, 8]} />
            <meshStandardMaterial color={color} />
          </mesh>
        </group>
      ))}
    </group>
  );
}
type Props = {
  offset: number;
  peers: Peer[];
  position: { current: { x: number; y: number; z: number } };
  stage: number;
  spawn: number;
  distance?: number;
  paused: boolean;
  lit: boolean;
  report: (zone: number, near: boolean) => void;
};
function Walk({
  offset,
  position,
  stage,
  spawn,
  distance,
  paused,
  lit,
  report,
}: Props) {
  const { camera, gl } = useThree();
  const keys = useMemo(() => new Set<string>(), []);
  const pos = useRef({
    x: offset,
    d: distance ?? checkpoints[spawn],
    yaw: 0,
    pitch: -0.12,
  });
  const beam = useRef<SpotLight>(null),
    door = useRef<Mesh>(null);
  const last = useRef("");
  const second = spawn >= 3;
  const cabin = useRef<Mesh>(null);
  const elapsed = useRef(spawn === 5 ? 4 : 0);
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
    const lifting = second && stage >= 5 && elapsed.current < 4;
    if (lifting && !paused)
      elapsed.current = Math.min(4, elapsed.current + step);
    const high = second && elapsed.current >= 4;
    const elevation = 3 * (1 - Math.cos((Math.PI * elapsed.current) / 4));
    if (second) cabin.current!.position.y = elevation - 0.12;
    if (!paused && !lifting) {
      p.yaw += (key("ArrowLeft") - key("ArrowRight")) * step * 1.8;
      const f = key("KeyZ", "KeyW", "ArrowUp") - key("KeyS", "ArrowDown");
      const r = key("KeyD") - key("KeyQ", "KeyA");
      const v = (step * 4) / Math.max(1, Math.hypot(f, r));
      const x = p.x + (r * Math.cos(p.yaw) - f * Math.sin(p.yaw)) * v;
      const d = p.d + (f * Math.cos(p.yaw) + r * Math.sin(p.yaw)) * v;
      const allowed = (x: number, d: number) =>
        second
          ? allowedDam(x, d, stage, high)
          : walkable(x, d, stage >= 2 && door.current!.position.y > 3.9);
      if (allowed(x, p.d)) p.x = x;
      if (allowed(p.x, d)) p.d = d;
    }
    const y = second
      ? elevation + (p.d > 28 ? 0.2 : 0)
      : Math.min(4, Math.max(0, (12 - p.d) / 2));
    position.current = { x: p.x, y, z: -p.d };
    camera.position.set(p.x, y + 1.58, -p.d);
    camera.rotation.set(
      p.pitch -
        (!second && p.d > 4 && p.d < 12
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
    if (!second)
      door.current!.position.y = Math.min(
        stage >= 2 ? 6 : 2,
        door.current!.position.y + step * 3,
      );
    const zone = second
      ? high
        ? 9
        : lifting
          ? 8
          : p.d < 10
            ? 5
            : p.d < 16
              ? 6
              : 7
      : p.d < 4
        ? 0
        : p.d < 12
          ? 1
          : p.d < 22
            ? 2
            : p.d < 38
              ? 3
              : 4;
    const near = second
      ? stage === 3
        ? Math.hypot(p.x - 1.12, p.d - 7) < 2.7
        : stage === 4
          ? p.d >= 24.5
          : stage === 5 && high && Math.hypot(p.x - 1.12, p.d - 37) < 2.7
      : stage < 3 && Math.hypot(p.x - 1.12, p.d - [0, 18, 51][stage]) < 2.65;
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
      {second ? (
        <mesh ref={cabin} position={[0, -0.12, -26]}>
          <boxGeometry args={[3.6, 0.24, 4]} />
          <meshStandardMaterial color={orange} />
        </mesh>
      ) : (
        <mesh ref={door} position={[0, 2, -22]}>
          <boxGeometry args={[4, 4, 0.26]} />
          <meshStandardMaterial color="#b05223" />
        </mesh>
      )}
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
        {props.spawn >= 3 ? (
          <Dam stage={props.stage} />
        ) : (
          <>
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
          </>
        )}
        {props.peers.map((peer) => (
          <Visitor key={peer.uid} peer={peer} />
        ))}
        <Walk {...props} />
      </Canvas>
    </SceneError>
  );
}
