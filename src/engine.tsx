import { Component, useRef, type ReactNode } from "react";
import { useFrame } from "@react-three/fiber";
import { useKeyboardControls } from "@react-three/drei";
import { RigidBody } from "@react-three/rapier";
import Ecctrl from "ecctrl";
import { Group } from "three";
const controls = [
  { name: "forward", keys: ["KeyW", "KeyZ", "ArrowUp"] },
  { name: "backward", keys: ["KeyS", "ArrowDown"] },
  { name: "leftward", keys: ["KeyA", "KeyQ", "ArrowLeft"] },
  { name: "rightward", keys: ["KeyD", "ArrowRight"] },
  { name: "jump", keys: ["Space"] },
  { name: "run", keys: ["ShiftLeft", "ShiftRight"] },
];

class SceneError extends Component<
  { children: ReactNode },
  { error: boolean }
> {
  state = { error: false };
  static getDerivedStateFromError() {
    return { error: true };
  }
  render() {
    return this.state.error ? (
      <div className="scene-error">
        La scène 3D ne peut pas démarrer. Vérifie que WebGL est activé, puis
        recharge la page.
      </div>
    ) : (
      this.props.children
    );
  }
}
function Box({
  position,
  size,
  color,
  solid = true,
}: {
  position: [number, number, number];
  size: [number, number, number];
  color: string;
  solid?: boolean;
}) {
  const mesh = (
    <mesh position={position} castShadow receiveShadow>
      <boxGeometry args={size} />
      <meshStandardMaterial color={color} roughness={0.7} />
    </mesh>
  );
  return solid ? (
    <RigidBody type="fixed" colliders="cuboid">
      {mesh}
    </RigidBody>
  ) : (
    mesh
  );
}
function Avatar({
  body,
}: {
  body: React.RefObject<React.ComponentRef<typeof Ecctrl> | null>;
}) {
  const limbs = useRef<Group>(null);
  useFrame(({ clock }) => {
    if (!limbs.current) return;
    const v = body.current?.group?.linvel();
    const speed = v ? Math.hypot(v.x, v.z) : 0;
    const swing =
      Math.sin(clock.elapsedTime * 10) * Math.min(speed / 4, 1) * 0.65;
    limbs.current.children.forEach(
      (child, i) => (child.rotation.x = swing * (i % 2 === 0 ? 1 : -1)),
    );
  });
  return (
    <group position={[0, -0.55, 0]}>
      <mesh position={[0, 0.55, 0]} castShadow>
        <capsuleGeometry args={[0.23, 0.4, 6, 10]} />
        <meshStandardMaterial color="#e5aa53" />
      </mesh>
      <mesh position={[0, 1.12, 0]} castShadow>
        <sphereGeometry args={[0.23, 16, 12]} />
        <meshStandardMaterial color="#f1cfac" />
      </mesh>
      <mesh position={[0, 1.25, -0.03]}>
        <sphereGeometry
          args={[0.235, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2]}
        />
        <meshStandardMaterial color="#293c41" />
      </mesh>
      <group ref={limbs}>
        <group position={[-0.3, 0.76, 0]}>
          <mesh position={[0, -0.2, 0]}>
            <capsuleGeometry args={[0.075, 0.3, 4, 8]} />
            <meshStandardMaterial color="#e5aa53" />
          </mesh>
        </group>
        <group position={[0.3, 0.76, 0]}>
          <mesh position={[0, -0.2, 0]}>
            <capsuleGeometry args={[0.075, 0.3, 4, 8]} />
            <meshStandardMaterial color="#e5aa53" />
          </mesh>
        </group>
        <group position={[-0.12, 0.25, 0]}>
          <mesh position={[0, -0.22, 0]}>
            <capsuleGeometry args={[0.09, 0.28, 4, 8]} />
            <meshStandardMaterial color="#263d4a" />
          </mesh>
        </group>
        <group position={[0.12, 0.25, 0]}>
          <mesh position={[0, -0.22, 0]}>
            <capsuleGeometry args={[0.09, 0.28, 4, 8]} />
            <meshStandardMaterial color="#263d4a" />
          </mesh>
        </group>
      </group>
      <mesh position={[0, 0.6, -0.25]}>
        <boxGeometry args={[0.32, 0.4, 0.17]} />
        <meshStandardMaterial color="#356d69" />
      </mesh>
    </group>
  );
}
function Player({
  autoBalance = true,
  items,
  blocked,
  onNear,
  onExit,
  unlocked,
}: {
  items: { id: string; position: [number, number, number] }[];
  blocked: boolean;
  onNear: (id: string | null) => void;
  onExit: () => void;
  unlocked: boolean;
  autoBalance?: boolean;
}) {
  const body = useRef<React.ComponentRef<typeof Ecctrl>>(null);
  const [, getKeys] = useKeyboardControls();
  const last = useRef<string | null>(null);
  useFrame(() => {
    const p = body.current?.group?.translation();
    if (!p) return;
    const closest = blocked
      ? null
      : (items
          .map((i) => ({
            id: i.id,
            d: Math.hypot(p.x - i.position[0], p.z - i.position[2]),
          }))
          .filter((i) => i.d < 2.2)
          .sort((a, b) => a.d - b.d)[0]?.id ?? null);
    if (last.current !== closest) {
      last.current = closest;
      onNear(closest);
    }
    if (p.y < -5) {
      body.current?.group?.setTranslation({ x: 0, y: 2, z: 3 }, true);
      body.current?.group?.setLinvel({ x: 0, y: 0, z: 0 }, true);
    }
    if (p.y >= 0 && !blocked && unlocked && p.z < -7.3 && Math.abs(p.x) < 1.2)
      onExit();
    void getKeys;
  });
  return (
    <Ecctrl
      autoBalance={autoBalance}
      ref={body}
      position={[0, 2, 3]}
      disableControl={blocked}
      maxVelLimit={3.5}
      sprintMult={1.6}
      camInitDis={-5}
      camMaxDis={-7}
      camMinDis={-2}
      characterInitDir={Math.PI}
      camInitDir={{ x: 0.3, y: Math.PI }}
    >
      <Avatar body={body} />
    </Ecctrl>
  );
}
export { Box, Player, SceneError, controls };
