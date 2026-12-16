/// <reference types="vite/client" />
import { createRoot } from "react-dom/client";
import {
  Component,
  Suspense,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { KeyboardControls, Html, useKeyboardControls } from "@react-three/drei";
import { Physics, RigidBody } from "@react-three/rapier";
import Ecctrl from "ecctrl";
import { Group } from "three";
import "./style.css";

type Item = {
  id: string;
  type: string;
  position: [number, number, number];
  title: string;
  label: string;
  question: string;
  hint: string;
  points: number;
  reward: string;
};
type Mission = {
  room?: string;
  objective?: string;
  hidden?: boolean;
  id: string;
  title: string;
  description: string;
  objects: Item[];
};
const base = import.meta.env.BASE_URL;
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
  items,
  blocked,
  onNear,
  onExit,
  unlocked,
}: {
  items: Item[];
  blocked: boolean;
  onNear: (id: string | null) => void;
  onExit: () => void;
  unlocked: boolean;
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
function Prop({
  item,
  solved,
  hidden,
}: {
  hidden: boolean;
  item: Item;
  solved: boolean;
}) {
  const [x, , z] = item.position;
  const accent = solved ? "#6bd6a1" : "#e9bb68";
  return (
    <group>
      <Box
        position={[x, 0.65, z]}
        size={item.type === "computer" ? [1.7, 1.3, 0.8] : [1.1, 1.3, 0.85]}
        color={item.type === "safe" ? "#3b5558" : "#44716d"}
      />
      {item.type === "book" ? (
        <group>
          {[0, 1, 2].map((n) => (
            <Box
              key={n}
              position={[x, 1.36 + n * 0.12, z]}
              size={[0.68, 0.11, 0.44]}
              color={["#a54e37", "#245068", accent][n]}
            />
          ))}
        </group>
      ) : item.type === "planter" ? (
        <group>
          <Box
            position={[x, 1.48, z]}
            size={[0.56, 0.36, 0.56]}
            color="#bd714f"
          />
          <Box
            position={[x, 1.89, z]}
            size={[0.7, 0.48, 0.7]}
            color="#42885a"
          />
        </group>
      ) : item.type === "poster" ? (
        <group>
          <Box
            position={[x, 1.94, z]}
            size={[1.1, 1.28, 0.1]}
            color="#79432e"
          />
          <Box
            position={[x, 1.94, z + 0.06]}
            size={[0.94, 1.12, 0.025]}
            color="#fff4db"
            solid={false}
          />
          {[-1, 0, 1].map((n) => (
            <Box
              key={n}
              position={[x, 1.94 + n * 0.22, z + 0.08]}
              size={[0.62, 0.08, 0.015]}
              color="#44716d"
              solid={false}
            />
          ))}
        </group>
      ) : item.type === "drawer" ? (
        <group>
          {[0, 1, 2].map((n) => (
            <Box
              key={n}
              position={[x, 0.23 + n * 0.42, z + 0.45]}
              size={[0.98, 0.37, 0.05]}
              color="#b68052"
              solid={false}
            />
          ))}
        </group>
      ) : item.type === "crate" ? (
        <group>
          {[0, 1, 2, 3].map((n) => (
            <Box
              key={n}
              position={[x, 0.17 + n * 0.32, z + 0.45]}
              size={[1.1, 0.29, 0.05]}
              color="#99704d"
              solid={false}
            />
          ))}
        </group>
      ) : item.type === "computer" ? (
        <>
          <Box
            position={[x, 1.75, z]}
            size={[1.1, 0.7, 0.12]}
            color="#172d35"
          />
          <Box
            position={[x, 1.75, z + 0.07]}
            size={[0.9, 0.5, 0.02]}
            color={accent}
            solid={false}
          />
        </>
      ) : (
        <>
          <Box
            position={[x, 0.7, z + 0.44]}
            size={[0.9, 1.05, 0.04]}
            color="#243e44"
            solid={false}
          />
          <Box
            position={[x + 0.28, 0.75, z + 0.49]}
            size={[0.07, 0.25, 0.05]}
            color={accent}
            solid={false}
          />
        </>
      )}
      {(!hidden || solved) && (
        <Html position={[x, 2.5, z]} center distanceFactor={9}>
          <div className={"object-label " + (solved ? "done" : "")}>
            {solved ? "✓ " : ""}
            {item.label}
          </div>
        </Html>
      )}
    </group>
  );
}
function Scenery({ id }: { id: string }) {
  if (id === "abysses")
    return (
      <group>
        <pointLight position={[0, 4, 0]} color="#43edff" intensity={38} />
        {[-1, 1].flatMap((side) =>
          [-5, 0, 5].map((z) => (
            <group
              key={side + ":" + z}
              position={[side * 6.82, 2, z]}
              rotation={[0, (-side * Math.PI) / 2, 0]}
            >
              <mesh>
                <circleGeometry args={[1.18, 40]} />
                <meshBasicMaterial color="#087eaa" />
              </mesh>
              <mesh>
                <torusGeometry args={[1.18, 0.095, 8, 40]} />
                <meshStandardMaterial color="#eba54e" />
              </mesh>
              {[-0.5, 0, 0.4].map((x, i) => (
                <mesh
                  key={x}
                  position={[x, 0.42 * i - 0.52, 0.03]}
                  scale={[1, 0.45, 0.18]}
                >
                  <sphereGeometry args={[0.26, 12, 8]} />
                  <meshBasicMaterial color="#73f5df" />
                </mesh>
              ))}
            </group>
          )),
        )}
        {[-6, -2, 2, 6].map((z) => (
          <group key={z}>
            <Box
              position={[0, 3.8, z]}
              size={[14, 0.24, 0.25]}
              color="#bc8039"
              solid={false}
            />
            <Box
              position={[0, 3.65, z]}
              size={[4, 0.06, 0.18]}
              color="#a6fffa"
              solid={false}
            />
          </group>
        ))}
      </group>
    );
  if (id === "orbite")
    return (
      <group>
        <pointLight position={[0, 4, 0]} intensity={46} color="#bb8aff" />
        <group position={[3.9, 3.8, -7.2]} rotation={[0.4, 0, -0.32]}>
          <mesh>
            <sphereGeometry args={[1.23, 32, 20]} />
            <meshStandardMaterial color="#ff9465" emissive="#a33429" />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[1.94, 0.085, 8, 64]} />
            <meshBasicMaterial color="#ffddb0" />
          </mesh>
        </group>
        {Array.from({ length: 64 }, (_, i) => (
          <mesh
            key={i}
            position={[((i * 3.71) % 13) - 6.5, 1 + ((i * 1.73) % 6), -7.79]}
          >
            <sphereGeometry args={[0.018 + (i % 3) * 0.009, 6, 4]} />
            <meshBasicMaterial color="#eaeaff" />
          </mesh>
        ))}
        {[-1, 1].map((side) => (
          <group key={side}>
            <Box
              position={[side * 1.4, 0.02, 0]}
              size={[0.09, 0.025, 16]}
              color="#aa82ff"
              solid={false}
            />
            {[-5, -2, 1, 4, 7].map((z) => (
              <Box
                key={z}
                position={[side * 6.8, 1.8, z]}
                size={[0.08, 3.5, 0.1]}
                color="#9175ff"
                solid={false}
              />
            ))}
          </group>
        ))}
      </group>
    );
  return null;
}

function World({
  mission,
  solved,
  blocked,
  onNear,
  onExit,
}: {
  mission: Mission;
  solved: string[];
  blocked: boolean;
  onNear: (id: string | null) => void;
  onExit: () => void;
}) {
  const deep = mission.id === "abysses",
    orbit = mission.id === "orbite",
    web = mission.id === "atelier-web";
  const [sky, wall, floor, trim] = deep
    ? ["#052337", "#10475c", "#173441", "#146577"]
    : orbit
      ? ["#07091f", "#191832", "#302945", "#11112d"]
      : web
        ? ["#ffedd4", "#eed6ad", "#ad815f", "#885646"]
        : ["#bdd2ce", "#e9e7d8", "#d6cdb6", "#6a918a"];
  const unlocked = mission.objects.every((i) => solved.includes(i.id));
  return (
    <>
      <color attach="background" args={[sky]} />
      <fog attach="fog" args={[sky, 15, 40]} />
      <ambientLight intensity={1.3} />
      <directionalLight
        position={[5, 10, 5]}
        intensity={2.5}
        castShadow
        shadow-mapSize={[512, 512]}
      />
      <Physics>
        <Box position={[0, -0.2, 0]} size={[16, 0.4, 18]} color={floor} />
        <Box position={[-7, 1.8, 0]} size={[0.3, 3.6, 16]} color={wall} />
        <Box position={[7, 1.8, 0]} size={[0.3, 3.6, 16]} color={wall} />
        <Box position={[0, 1.8, 8]} size={[14, 3.6, 0.3]} color={wall} />
        <Box position={[-4.2, 1.8, -8]} size={[5.6, 3.6, 0.3]} color={trim} />
        <Box position={[4.2, 1.8, -8]} size={[5.6, 3.6, 0.3]} color={trim} />
        {!unlocked && (
          <Box position={[0, 1.5, -8]} size={[2.8, 3, 0.25]} color="#244d4b" />
        )}
        <Box position={[0, 3.25, -8]} size={[2.8, 0.5, 0.3]} color={trim} />
        <Html position={[0, 3, -7.8]} center distanceFactor={10}>
          <div className="exit-label">
            {unlocked
              ? "SORTIE OUVERTE · TRAVERSE LA PORTE ↗"
              : "SORTIE VERROUILLÉE"}
          </div>
        </Html>
        <Scenery id={mission.id} />
        {!deep && !orbit && (
          <>
            {[-4, 0, 4].map((x) => (
              <Box
                key={x}
                position={[x, 0.01, 1]}
                size={[0.025, 0.025, 13]}
                color="#b6ad96"
                solid={false}
              />
            ))}
            {[0, 4].map((z) => (
              <group key={z}>
                <Box
                  position={[-5.7, 1, z]}
                  size={[1.6, 0.12, 1]}
                  color="#b79a73"
                />
                <Box
                  position={[-5.7, 0.45, z]}
                  size={[0.15, 0.9, 0.6]}
                  color="#526b6d"
                />
              </group>
            ))}
            {[-3, 1, 5].map((z) => (
              <Box
                key={z}
                position={[6.8, 2.1, z]}
                size={[0.04, 1.5, 2.4]}
                color="#9ccbd0"
                solid={false}
              />
            ))}
          </>
        )}
        {mission.objects.map((item) => (
          <Prop
            hidden={!!mission.hidden}
            key={item.id}
            item={item}
            solved={solved.includes(item.id)}
          />
        ))}
        <Player
          items={mission.objects}
          blocked={blocked}
          onNear={onNear}
          onExit={onExit}
          unlocked={unlocked}
        />
      </Physics>
    </>
  );
}
function App() {
  const [rooms, setRooms] = useState<Mission[]>([]);
  const [index, select] = useState(0);
  const mission = rooms[index];
  const [scene, reset] = useState(0);
  const [loadError, fail] = useState(false);
  function choose(n: number) {
    if (n > limit || !rooms[n]) return;
    setStarted(false);
    setWon(false);
    setInventory(false);
    setNear(null);
    setActive(null);
    select(n);
    reset((v) => v + 1);
  }
  async function loadRooms() {
    fail(false);
    try {
      const manifest = await fetch(base + "levels.json");
      if (!manifest.ok) throw Error();
      const files: string[] = await manifest.json();
      if (!files.length) throw Error();
      const list = await Promise.all(
        files.map(async (file) => {
          const response = await fetch(base + file);
          if (!response.ok) throw Error();
          const room: Mission = await response.json();
          if (!room.objects?.length) throw Error();
          return room;
        }),
      );
      setRooms(list);
    } catch {
      fail(true);
    }
  }
  const [started, setStarted] = useState(false);
  const [solved, setSolved] = useState<string[]>([]);
  const [csrf, setCsrf] = useState("");
  const incomplete = rooms.findIndex((room) =>
    room.objects.some((o) => !solved.includes(o.id)),
  );
  const limit = incomplete < 0 ? rooms.length - 1 : incomplete;
  useEffect(() => {
    if (csrf && rooms.length && !started) select(limit);
  }, [csrf, rooms]);
  const [near, setNear] = useState<string | null>(null);
  const [active, setActive] = useState<Item | null>(null);
  const [answer, setAnswer] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [hint, setHint] = useState(false);
  const [busy, setBusy] = useState(false);
  const [won, setWon] = useState(false);
  const [inventory, setInventory] = useState(false);
  async function loadSession() {
    try {
      const r = await fetch(base + "api");
      const data = await r.json();
      if (!r.ok) throw Error(data.error);
      setSolved(data.solved);
      setCsrf(data.csrf);
      setError("");
    } catch {
      setError(
        "Connexion au serveur indisponible. Lance le service PHP pour valider et sauvegarder les énigmes.",
      );
    }
  }
  useEffect(() => {
    void loadRooms();
    void loadSession();
  }, []);
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (busy) return;
      if (e.code === "Escape") {
        setActive(null);
        setInventory(false);
      }
      if ((e.target as HTMLElement)?.tagName === "INPUT" || e.repeat) return;
      if (e.code === "KeyE" && started && !active && !won && !inventory) {
        const item = mission?.objects.find((i) => i.id === near);
        if (item && !solved.includes(item.id)) {
          setActive(item);
          setAnswer("");
          setMessage("");
          setHint(false);
        }
      }
      if (e.code === "KeyI" && started && !active && !won)
        setInventory((v) => !v);
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [near, mission, started, active, won, solved, inventory, busy]);
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!active || busy) return;
    setBusy(true);
    setMessage("");
    try {
      const r = await fetch(base + "api", {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-CSRF-Token": csrf },
        body: JSON.stringify({ id: active.id, answer }),
      });
      const data = await r.json();
      if (!r.ok) throw Error(data.error);
      setSolved(data.solved);
      if (data.correct) {
        setMessage("Système rétabli. Objet ajouté à l’inventaire.");
      } else setMessage("Ce n’est pas la bonne réponse. Essaie à nouveau.");
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "Serveur inaccessible.");
    } finally {
      setBusy(false);
    }
  }
  const collected = rooms
    .flatMap((room) => room.objects)
    .filter((i) => solved.includes(i.id));
  const total = mission?.objects.length || 0;
  const points = mission?.objects.reduce((sum, o) => sum + o.points, 0) ?? 0;
  const completed = mission?.objects.filter((i) => solved.includes(i.id)) ?? [];
  return (
    <main>
      <header>
        <a className="brand" href={base}>
          <span className="brand-mark">
            S<span>3D</span>
          </span>
          <span>
            SNT ADVENTURE<small>EXPLORER. COMPRENDRE. RÉSOUDRE.</small>
          </span>
        </a>
        <div className="chapter">
          MISSION 0{index + 1} <span> / </span> {mission?.title.toUpperCase()}
        </div>
        <button
          disabled={!started || !!active || won}
          onClick={() => setInventory((v) => !v)}
        >
          Inventaire <kbd>I</kbd>
          <b>{collected.length}</b>
        </button>
      </header>
      <div className="game">
        <SceneError>
          <Suspense
            fallback={
              <div className="loading">Préparation du laboratoire…</div>
            }
          >
            {mission && (
              <Canvas
                gl={{ antialias: false }}
                shadows
                dpr={[1, 1.5]}
                camera={{ position: [0, 5, 9], fov: 55 }}
              >
                <KeyboardControls map={controls}>
                  <World
                    key={scene}
                    mission={mission}
                    solved={solved}
                    blocked={!started || !!active || inventory || won}
                    onNear={setNear}
                    onExit={() => setWon(true)}
                  />
                </KeyboardControls>
              </Canvas>
            )}
          </Suspense>
        </SceneError>
        <div className="room-tag">
          <span className="live-dot" /> {mission?.room ?? "SALLE SNT"}{" "}
          <small>
            NIVEAU {index + 1} / {rooms.length}
          </small>
        </div>
        <aside className="objective">
          <span className="eyebrow">TA MISSION</span>
          <h2>{mission?.objective ?? "Rétablir la connexion."}</h2>
          <p>
            {total} énigmes à résoudre.
            <br />
            Une sortie à déverrouiller.
          </p>
          <div className="progress">
            <span
              style={{ width: (completed.length / (total || 1)) * 100 + "%" }}
            />
          </div>
          <span className="progress-text">
            {completed.length} / {total} ÉNIGMES RÉSOLUES
          </span>
          {mission?.objects.map((i, n) => (
            <div className="task" key={i.id}>
              <span>{solved.includes(i.id) ? "✓" : `0${n + 1}`}</span>
              {mission.hidden && !solved.includes(i.id)
                ? "Cachette à découvrir"
                : i.label}
            </div>
          ))}
        </aside>
        {started && !active && !inventory && !won && near && (
          <div className="interact">
            <kbd>E</kbd>
            {solved.includes(near)
              ? "Énigme déjà résolue"
              : `Interagir · ${mission?.objects.find((i) => i.id === near)?.label}`}
          </div>
        )}
        <footer>
          <div>
            <kbd>Z Q S D</kbd> Se déplacer <kbd>SOURIS</kbd> Orienter la caméra{" "}
            <kbd>ESPACE</kbd> Sauter
          </div>
          <span>PROTOTYPE PÉDAGOGIQUE · V0.1</span>
        </footer>
      </div>
      {error && (
        <div className="server-warning" role="alert">
          {error} <button onClick={() => void loadSession()}>Réessayer</button>
        </div>
      )}
      {!started && (
        <div className="overlay intro">
          <section style={{ maxHeight: "100%", overflowY: "auto" }}>
            <span className="eyebrow">CHOISIS TA SALLE</span>
            <div>
              {rooms.map((room, n) => (
                <button
                  key={room.id}
                  disabled={n > limit}
                  aria-pressed={index === n}
                  className={index === n ? "primary" : "hint"}
                  onClick={() => choose(n)}
                  style={{ marginRight: 12 }}
                >
                  {n > limit ? "🔒 " : n < limit || incomplete < 0 ? "✓ " : ""}
                  {n + 1}. {room.room ?? "Laboratoire SNT"}
                </button>
              ))}
            </div>
            {loadError && (
              <button onClick={() => void loadRooms()}>
                Chargement impossible. Réessayer
              </button>
            )}
            <h1>{mission?.title}</h1>
            <p>{mission?.description ?? "Chargement de la mission…"}</p>
            <button
              className="primary"
              disabled={!mission || !csrf}
              onClick={() => setStarted(true)}
            >
              Commencer l’exploration <span>↗</span>
            </button>
            <small>
              Clavier et souris · ZQSD ou flèches · Maintenir le clic pour
              tourner la caméra
            </small>
          </section>
        </div>
      )}
      {active && (
        <div className="overlay">
          <section
            className="modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="puzzle-title"
          >
            <button
              className="close"
              aria-label="Fermer"
              disabled={busy}
              onClick={() => setActive(null)}
            >
              ×
            </button>
            <span className="eyebrow">
              {active.label} · {active.points} POINTS
            </span>
            <h2 id="puzzle-title">{active.title}</h2>
            <p>{active.question}</p>
            {solved.includes(active.id) ? (
              <>
                <p role="status" className="success">
                  ✓ {active.reward} obtenu.
                </p>
                <button
                  className="primary"
                  autoFocus
                  onClick={() => setActive(null)}
                >
                  Continuer l’exploration
                </button>
              </>
            ) : (
              <form onSubmit={submit}>
                <label htmlFor="answer">Ta réponse</label>
                <input
                  id="answer"
                  autoFocus
                  value={answer}
                  maxLength={120}
                  onChange={(e) => setAnswer(e.target.value)}
                  autoComplete="off"
                  required
                />
                <button className="primary" disabled={busy || !csrf}>
                  {busy ? "Vérification…" : "Valider la réponse →"}
                </button>
                <button
                  className="hint"
                  type="button"
                  onClick={() => setHint(true)}
                >
                  Besoin d’un indice ?
                </button>
                {hint && <p>{active.hint}</p>}
                <p role="status">{message}</p>
              </form>
            )}
          </section>
        </div>
      )}
      {inventory && (
        <div className="overlay">
          <section
            className="modal"
            role="dialog"
            aria-modal="true"
            aria-label="Inventaire"
          >
            <button
              autoFocus
              className="close"
              aria-label="Fermer"
              onClick={() => setInventory(false)}
            >
              ×
            </button>
            <span className="eyebrow">TES DÉCOUVERTES</span>
            <h2>Inventaire</h2>
            {collected.length ? (
              collected.map((i) => (
                <p className="inventory-item" key={i.id}>
                  ✓ {i.reward}
                </p>
              ))
            ) : (
              <p>
                Explore la salle et résous les énigmes pour collecter des
                modules.
              </p>
            )}
            <p>
              {collected.reduce((s, i) => s + i.points, 0)} points collectés
            </p>
            <button className="primary" onClick={() => choose(limit)}>
              Changer de salle
            </button>
          </section>
        </div>
      )}
      {won && (
        <div className="overlay">
          <section
            className="modal"
            role="dialog"
            aria-modal="true"
            aria-label="Mission accomplie"
          >
            <span className="eyebrow">MISSION ACCOMPLIE</span>
            <h2>
              {rooms[index + 1]
                ? "Niveau suivant débloqué !"
                : "Parcours terminé !"}
            </h2>
            <p>
              Tu as résolu les {total} énigmes de la salle « {mission?.title} ».
            </p>
            <p className="success">
              {points} / {points} points · Sortie déverrouillée
            </p>
            <button
              autoFocus
              className="primary"
              onClick={() => choose(rooms[index + 1] ? index + 1 : 0)}
            >
              {rooms[index + 1]
                ? "Entrer dans " + rooms[index + 1].title
                : "Revoir les salles"}
            </button>
          </section>
        </div>
      )}
    </main>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
