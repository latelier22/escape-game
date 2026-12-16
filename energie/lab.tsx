import { Suspense, useRef } from "react";
import { Canvas } from "@react-three/fiber";
import { KeyboardControls, Html } from "@react-three/drei";
import { Physics } from "@react-three/rapier";
import { Box, Player, SceneError, controls } from "../src/engine";
import { stations } from "./questions";

function Display({ i }: { i: number }) {
  const dark = "#173443",
    amber = "#ffad43",
    mint = "#55dbb3";
  if (i === 0)
    return (
      <group rotation={[-0.46, 0, 0]}>
        <Box
          position={[0, 0.45, 0]}
          size={[1.65, 0.96, 0.08]}
          color="#153f77"
          solid={false}
        />
        {[-0.8, -0.4, 0, 0.4, 0.8].map((x) => (
          <Box
            key={x}
            position={[x, 0.45, 0.05]}
            size={[0.016, 0.93, 0.01]}
            color="#badeff"
            solid={false}
          />
        ))}
        {[0, 0.3, 0.6, 0.9].map((y) => (
          <Box
            key={y}
            position={[0, y, 0.05]}
            size={[1.6, 0.015, 0.01]}
            color="#badeff"
            solid={false}
          />
        ))}
      </group>
    );
  if (i === 1)
    return (
      <>
        <Box
          position={[0, 0.56, 0]}
          size={[1.24, 1.14, 0.6]}
          color={dark}
          solid={false}
        />
        {[0.2, 0.46, 0.72, 0.98].map((y) => (
          <Box
            key={y}
            position={[0, y, 0.31]}
            size={[1, 0.12, 0.02]}
            color={mint}
            solid={false}
          />
        ))}
      </>
    );
  if (i === 2)
    return (
      <>
        {Array.from({ length: 8 }, (_, n) => (
          <group
            key={n}
            position={[((n % 4) - 1.5) * 0.37, 0.36, n < 4 ? 0.19 : -0.19]}
          >
            <mesh>
              <cylinderGeometry args={[0.16, 0.16, 0.72, 16]} />
              <meshStandardMaterial color={n % 2 ? mint : amber} />
            </mesh>
            <mesh position={[0, 0.39, 0]}>
              <cylinderGeometry args={[0.07, 0.07, 0.06, 12]} />
              <meshStandardMaterial color={dark} />
            </mesh>
          </group>
        ))}
      </>
    );
  if (i === 3)
    return (
      <>
        <Box
          position={[0, 0.35, 0]}
          size={[1.78, 0.38, 0.77]}
          color={amber}
          solid={false}
        />
        <Box
          position={[-0.12, 0.66, 0]}
          size={[0.98, 0.32, 0.7]}
          color="#317b8e"
          solid={false}
        />
        {[-0.55, 0.55].flatMap((x) =>
          [-0.39, 0.39].map((z) => (
            <mesh
              key={x + ":" + z}
              position={[x, 0.21, z]}
              rotation={[Math.PI / 2, 0, 0]}
            >
              <cylinderGeometry args={[0.215, 0.215, 0.12, 24]} />
              <meshStandardMaterial color={dark} />
            </mesh>
          )),
        )}
      </>
    );
  if (i === 4)
    return (
      <group position={[0, 0.58, 0]}>
        <mesh>
          <torusGeometry args={[0.45, 0.14, 10, 32]} />
          <meshStandardMaterial color={dark} />
        </mesh>
        {[0, 1, 2].map((n) => (
          <group key={n} rotation={[0, 0, (n * Math.PI) / 3]}>
            <Box
              position={[0, 0, 0]}
              size={[0.81, 0.06, 0.06]}
              color="#96abb3"
              solid={false}
            />
          </group>
        ))}
        <Box
          position={[0.41, 0, 0.11]}
          size={[0.23, 0.52, 0.2]}
          color="#ec6942"
          solid={false}
        />
      </group>
    );
  return (
    <>
      <Box
        position={[0, 0.55, 0]}
        size={[1.58, 1, 0.14]}
        color={dark}
        solid={false}
      />
      {[0.3, 0.51, 0.41, 0.76, 0.62].map((h, n) => (
        <Box
          key={n}
          position={[(n - 2) * 0.26, 0.17 + h / 2, 0.08]}
          size={[0.18, h, 0.025]}
          color={n === 3 ? amber : mint}
          solid={false}
        />
      ))}
    </>
  );
}
export const names = [
  "Laboratoire des mobilités",
  "Halle des turbines",
  "Terrasse solaire",
  "Station orbitale",
  "Cœur du complexe",
];
const palettes = [
  ["#9ecfd7", "#8da7a6", "#dfe4d7", "#21505c", "#1e4652", "#ffe29c"],
  ["#7b625c", "#60514f", "#944b36", "#6e3c36", "#353f4a", "#ffc641"],
  ["#92d8ff", "#dbc59f", "#e7dbc8", "#65867d", "#35605d", "#fafff3"],
  ["#081031", "#323250", "#272647", "#121936", "#49447e", "#8bf6ea"],
];
function Setting({ room }: { room: number }) {
  if (room === 1)
    return (
      <>
        {[-1, 1].map((side) => (
          <group key={side}>
            <group position={[side * 4.4, 2.7, -7.76]}>
              <mesh rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[1.3, 1.3, 0.12, 32]} />
                <meshStandardMaterial color="#162c35" />
              </mesh>
              <mesh>
                <torusGeometry args={[1.32, 0.1, 8, 32]} />
                <meshStandardMaterial color="#ffac46" />
              </mesh>
              {Array.from({ length: 8 }, (_, n) => (
                <group key={n} rotation={[0, 0, (n * Math.PI) / 4]}>
                  <Box
                    position={[0, 0.62, 0.1]}
                    size={[0.27, 1, 0.1]}
                    color="#bbc5c8"
                    solid={false}
                  />
                </group>
              ))}
            </group>
            {[0.6, 1.2, 3.2].map((y) => (
              <mesh
                key={y}
                position={[side * 6.8, y, 0]}
                rotation={[Math.PI / 2, 0, 0]}
              >
                <cylinderGeometry args={[0.15, 0.15, 16, 12]} />
                <meshStandardMaterial color="#d58d46" />
              </mesh>
            ))}
          </group>
        ))}
        {[-6, -2, 2, 6].map((z) => (
          <group key={z}>
            <Box
              position={[0, 4, z]}
              size={[14, 0.35, 0.3]}
              color="#354553"
              solid={false}
            />
            <Box
              position={[0, 3.8, z]}
              size={[5, 0.08, 0.2]}
              color="#ffe595"
              solid={false}
            />
          </group>
        ))}
      </>
    );
  if (room === 2)
    return (
      <>
        {[-1, 1].map((side) => (
          <group key={side}>
            <group position={[side * 5, 0, -12]}>
              <mesh position={[0, 2.6, 0]}>
                <cylinderGeometry args={[0.12, 0.28, 5.2, 10]} />
                <meshStandardMaterial color="#fffae8" />
              </mesh>
              {[0, 1, 2].map((i) => (
                <group
                  key={i}
                  position={[0, 5.2, 0]}
                  rotation={[0, 0, (i * Math.PI * 2) / 3 + 0.3]}
                >
                  <Box
                    position={[0, 1.52, 0]}
                    size={[0.24, 3.04, 0.17]}
                    color="#fffae8"
                    solid={false}
                  />
                </group>
              ))}
            </group>
            {[-6, -3, 0, 3, 6].map((z) => (
              <group
                key={z}
                position={[side * 7.6, 1.5, z]}
                rotation={[-0.8, side * -1.4, 0]}
              >
                <Box
                  position={[0, 0, 0]}
                  size={[2.8, 1.65, 0.09]}
                  color="#184a80"
                  solid={false}
                />
                {[-1, -0.5, 0, 0.5, 1].map((x) => (
                  <Box
                    key={x}
                    position={[x, 0, 0.055]}
                    size={[0.03, 1.62, 0.02]}
                    color="#c3e6ee"
                    solid={false}
                  />
                ))}
              </group>
            ))}
          </group>
        ))}
        <mesh position={[-10, 7, -24]}>
          <sphereGeometry args={[2, 20, 16]} />
          <meshBasicMaterial color="#fff4a8" />
        </mesh>
      </>
    );
  if (room === 3)
    return (
      <>
        <group position={[-4, 4.1, -7.5]} rotation={[0.35, 0, 0.34]}>
          <mesh>
            <sphereGeometry args={[1.35, 32, 20]} />
            <meshStandardMaterial color="#ff9763" emissive="#a93921" />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[2.2, 0.075, 8, 52]} />
            <meshBasicMaterial color="#ffda91" />
          </mesh>
        </group>
        {Array.from({ length: 74 }, (_, n) => (
          <mesh
            key={n}
            position={[((n * 5.61) % 16) - 8, 1 + ((n * 2.39) % 7), -7.79]}
          >
            <sphereGeometry args={[0.017 + (n % 4) * 0.007, 6, 4]} />
            <meshBasicMaterial color="#fafaff" />
          </mesh>
        ))}
        {[-6, -2, 2, 6].map((z) => (
          <group key={z} position={[0, 0, z]}>
            <mesh>
              <torusGeometry args={[6.85, 0.108, 8, 32, Math.PI]} />
              <meshBasicMaterial color="#8fefff" />
            </mesh>
          </group>
        ))}
      </>
    );
  return null;
}
const layouts = [
  [
    [-4.3, 3.2],
    [-5, -0.6],
    [-3.6, -5],
    [3.6, -5],
    [5, -0.6],
    [4.3, 3.2],
  ],
  [
    [-3.1, -4.7],
    [-5, 3],
    [3.25, 0.25],
    [4.8, 4],
    [-3.25, 0.25],
    [3.1, -4.7],
  ],
  [
    [4, 3],
    [-3.25, -5],
    [5, -1],
    [-4, 3],
    [3.25, -5],
    [-5, -1],
  ],
  [
    [-5, -2],
    [3, 2],
    [5, -2],
    [-3, 2],
    [-3, -5.7],
    [3, -5.7],
  ],
];

function Vault({ open, ready }: { open: boolean; ready: boolean }) {
  const light = ready ? "#61ffcb" : "#ffbd50";
  return (
    <>
      <pointLight position={[0, 3, 2]} color="#ffac59" intensity={23} />
      <Box position={[0, -0.2, 0]} size={[15, 0.4, 18]} color="#213044" />
      <Box position={[0, 2, 8]} size={[14, 4, 0.3]} color="#273950" />
      {[-1, 1].map((side) => (
        <group key={side}>
          <Box
            position={[side * 7, 2, 0]}
            size={[0.3, 4, 16]}
            color="#24364a"
          />
          <Box
            position={[side * 4.2, 2, -8]}
            size={[5.6, 4, 0.3]}
            color="#334c58"
          />
          {[-6, -3, 0, 3, 6].map((z) => (
            <group key={z}>
              <Box
                position={[side * 6.7, 2, z]}
                size={[0.3, 4, 0.4]}
                color="#ad754b"
              />
              <Box
                position={[side * 6.53, 2, z]}
                size={[0.04, 3.55, 0.09]}
                color="#fdb452"
                solid={false}
              />
            </group>
          ))}
          <Box
            position={[side * 1.35, 1.58, -7.77]}
            size={[0.07, 3.16, 0.09]}
            color={light}
            solid={false}
          />
        </group>
      ))}
      <Box position={[0, 3.6, -8]} size={[2.8, 0.8, 0.3]} color="#334c58" />
      {!open ? (
        <Box position={[0, 1.6, -8]} size={[2.8, 3.2, 0.3]} color="#192531" />
      ) : (
        <Box
          position={[0, 0.015, -7.4]}
          size={[2.65, 0.025, 2.4]}
          color="#59ffc5"
          solid={false}
        />
      )}
      <Box
        position={[0, 3.18, -7.78]}
        size={[2.7, 0.1, 0.1]}
        color={light}
        solid={false}
      />
      {/* La cloison masque le sas depuis le point de départ. */}
      <Box position={[0, 2.2, -2]} size={[6.5, 4.4, 1.2]} color="#112233" />
      {[-2.65, -1.85, 1.85, 2.65].map((x) => (
        <group key={x}>
          <Box
            position={[x, 2.1, -1.34]}
            size={[0.68, 4, 0.15]}
            color="#30445c"
            solid={false}
          />
          {Array.from({ length: 10 }, (_, i) => (
            <Box
              key={i}
              position={[x, 0.42 + i * 0.38, -1.24]}
              size={[0.47, 0.07, 0.05]}
              color={i % 3 ? "#8ababf" : light}
              solid={false}
            />
          ))}
        </group>
      ))}
      {[0.55, 1, 1.35].map((r) => (
        <mesh key={r} position={[0, 2.15, -1.34]}>
          <torusGeometry args={[r, 0.045, 8, 48]} />
          <meshBasicMaterial color={light} />
        </mesh>
      ))}
      <mesh position={[0, 2.15, -1.25]}>
        <icosahedronGeometry args={[0.41, 0]} />
        <meshStandardMaterial
          color={light}
          emissive={light}
          emissiveIntensity={0.5}
        />
      </mesh>
    </>
  );
}
export function Lab({
  winner,
  ready,
  room,
  spawn,
  blocked,
  checked,
  open,
  onNear,
  onExit,
}: {
  ready: boolean;
  room: number;
  spawn: number;
  winner: boolean;
  blocked: boolean;
  checked: boolean[];
  open: boolean;
  onNear: (id: string | null) => void;
  onExit: () => void;
}) {
  // Keep the label portal stable while the canvas attaches its event target.
  const labels = useRef<HTMLDivElement>(null!);
  const [sky, floor, wall, back, base, stripe] = palettes[room] ?? ["#0c182b"];
  const vault = room === 4;
  const items = vault
    ? []
    : stations.map((s, i) => ({
        ...s,
        position: [layouts[room][i][0], 0, layouts[room][i][1]] as [
          number,
          number,
          number,
        ],
      }));
  const low = room === 2;
  return (
    <SceneError>
      <Suspense fallback={<p>Ouverture du laboratoire…</p>}>
        <div ref={labels} style={{position:"relative",height:"100%"}}>
        <Canvas
          gl={{ antialias: false }}
          dpr={[1, 1.35]}
          shadows
          camera={{ position: [0, 5, 9], fov: 55 }}
        >
          <color attach="background" args={[sky]} />
          <ambientLight intensity={1.6} />
          <directionalLight
            castShadow
            position={[5, 12, 4]}
            intensity={2.2}
            shadow-mapSize={[512, 512]}
          />
          <KeyboardControls map={controls}>
            <Physics key={spawn}>
              {vault ? (
                <Vault open={open} ready={ready} />
              ) : (
                <>
                  {" "}
                  <Setting room={room} />
                  <Box
                    position={[0, -0.2, 0]}
                    size={[15, 0.4, 18]}
                    color={floor}
                  />
                  {[-1, 1].map((side) => (
                    <group key={side}>
                      <Box
                        position={[side * 7.1, low ? 0.55 : 2, 0]}
                        size={[0.3, low ? 1.1 : 4, 16]}
                        color={wall}
                      />
                      <Box
                        position={[side * 4.2, low ? 0.55 : 2, -8]}
                        size={[5.6, low ? 1.1 : 4, 0.3]}
                        color={back}
                      />
                      <Box
                        position={[side * 1.35, 0.01, 0]}
                        size={[0.08, 0.015, 16]}
                        color={stripe}
                        solid={false}
                      />
                      {room === 0 &&
                        [-5, 0, 5].map((z) => (
                          <group key={z}>
                            <Box
                              position={[side * 6.92, 2.4, z]}
                              size={[0.08, 1.6, 3.8]}
                              color="#79bbc9"
                              solid={false}
                            />
                            <Box
                              position={[side * 6.9, 1.5, z]}
                              size={[0.12, 0.1, 3.95]}
                              color="#e2aa52"
                              solid={false}
                            />
                          </group>
                        ))}
                    </group>
                  ))}
                  <Box position={[0, 2, 8]} size={[14, 4, 0.3]} color={wall} />
                  <Box
                    position={[0, 3.6, -8]}
                    size={[2.8, 0.8, 0.3]}
                    color="#193542"
                  />
                  {[-1, 1].map((side) => (
                    <Box
                      key={side}
                      position={[side * 1.41, 1.65, -7.84]}
                      size={[0.12, 3.3, 0.18]}
                      color={open ? "#41fbb2" : "#ffc05c"}
                    />
                  ))}
                  {open && (
                    <group>
                      <Box
                        position={[0, 0.013, -7.42]}
                        size={[2.6, 0.02, 2.2]}
                        color="#56edbd"
                        solid={false}
                      />
                      {[-1, 1].map((side) => (
                        <group
                          key={side}
                          position={[side * 0.38, 0.04, -6.8]}
                          rotation={[0, -side * 0.72, 0]}
                        >
                          <Box
                            position={[0, 0, 0]}
                            size={[1.1, 0.02, 0.15]}
                            color="#0b5348"
                            solid={false}
                          />
                        </group>
                      ))}
                    </group>
                  )}
                  {!open && (
                    <Box
                      position={[0, 1.6, -8]}
                      size={[2.8, 3.2, 0.3]}
                      color="#122d35"
                    />
                  )}
                  {checked.map((digit, i) => (
                    <Box
                      key={i}
                      position={[(i - 2.5) * 0.39, 3.59, -7.8]}
                      size={[0.3, 0.18, 0.1]}
                      color={digit ? "#68ffbc" : "#f59948"}
                      solid={false}
                    />
                  ))}
                  <Html portal={labels} center position={[0, 3, -7.6]} distanceFactor={10}>
                    <span className="tag">
                      {open
                        ? "→ " + (names[room + 1] ?? "Sortie finale")
                        : "Porte • " + checked.filter(Boolean).length + "/4"}
                    </span>
                  </Html>
                  {items.map(({ position: [x, , z], label, id }, i) => (
                    <group key={id}>
                      <Box
                        position={[x, 0.48, z]}
                        size={[2, 0.96, 1.2]}
                        color={base}
                      />
                      <Box
                        position={[x, 1, z]}
                        size={[2.1, 0.09, 1.28]}
                        color={checked[i] ? "#51e1a6" : "#f8b14d"}
                      />
                      <group
                        position={[x, 1.06, z]}
                        rotation={[0, x < 0 ? 0.65 : -0.65, 0]}
                      >
                        <Display i={i} />
                      </group>
                      <Html portal={labels} center position={[x, 2.48, z]} distanceFactor={8}>
                        <span className={"tag " + (checked[i] ? "ok" : "")}>
                          {checked[i] ? "✓ " : ""}0{i + 1} · {label}
                        </span>
                      </Html>
                    </group>
                  ))}
                </>
              )}
              {vault && winner && (
                <group>
                  <Box
                    position={[-2.8, 0.53, 1.1]}
                    size={[1.45, 1.06, 0.78]}
                    color="#155654"
                  />
                  <Box
                    position={[-2.8, 1.12, 1.1]}
                    size={[1.55, 0.12, 0.87]}
                    color="#ffc441"
                  />
                  <Box
                    position={[-2.8, 1.65, 1]}
                    size={[1.36, 0.97, 0.16]}
                    color="#083642"
                  />
                  <Box
                    position={[-2.8, 1.65, 1.1]}
                    size={[1.18, 0.79, 0.05]}
                    color="#64dfae"
                    solid={false}
                  />
                  <Html portal={labels} center position={[-2.8, 2.55, 1.1]} distanceFactor={8}>
                    <span className="tag ok">★ Défis des gagnants</span>
                  </Html>
                </group>
              )}
              <Player
                autoBalance={false}
                items={
                  vault
                    ? winner
                      ? [{ id: "challenges", position: [-2.8, 0, 1.1] }]
                      : [{ id: "gate", position: [0, 0, -7.7] }]
                    : items
                }
                blocked={blocked}
                unlocked={open}
                onNear={onNear}
                onExit={onExit}
              />
            </Physics>
          </KeyboardControls>
        </Canvas>
        </div>
      </Suspense>
    </SceneError>
  );
}
