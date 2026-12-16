import { Suspense } from "react";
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
export function Lab({
  blocked,
  digits,
  open,
  onNear,
  onExit,
}: {
  blocked: boolean;
  digits: (string | null)[];
  open: boolean;
  onNear: (id: string | null) => void;
  onExit: () => void;
}) {
  return (
    <SceneError>
      <Suspense fallback={<p>Ouverture du laboratoire…</p>}>
        <Canvas
          gl={{ antialias: false }}
          dpr={[1, 1.35]}
          shadows
          camera={{ position: [0, 5, 9], fov: 55 }}
        >
          <color attach="background" args={["#9ecfd7"]} />
          <ambientLight intensity={1.6} />
          <directionalLight
            castShadow
            position={[5, 12, 4]}
            intensity={2.2}
            shadow-mapSize={[512, 512]}
          />
          <KeyboardControls map={controls}>
            <Physics>
              <Box
                position={[0, -0.2, 0]}
                size={[15, 0.4, 18]}
                color="#8da7a6"
              />
              {[-1, 1].map((side) => (
                <group key={side}>
                  <Box
                    position={[side * 7.1, 2, 0]}
                    size={[0.3, 4, 16]}
                    color="#dfe4d7"
                  />
                  <Box
                    position={[side * 4.2, 2, -8]}
                    size={[5.6, 4, 0.3]}
                    color="#21505c"
                  />
                  <Box
                    position={[side * 1.35, 0.01, 0]}
                    size={[0.08, 0.015, 16]}
                    color="#ffe29c"
                    solid={false}
                  />
                  {[-5, 0, 5].map((z) => (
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
              <Box position={[0, 2, 8]} size={[14, 4, 0.3]} color="#c6d3c7" />
              <Box
                position={[0, 3.6, -8]}
                size={[2.8, 0.8, 0.3]}
                color="#193542"
              />
              {!open && (
                <Box
                  position={[0, 1.6, -8]}
                  size={[2.8, 3.2, 0.3]}
                  color="#122d35"
                />
              )}
              {digits.map((digit, i) => (
                <Box
                  key={i}
                  position={[(i - 2.5) * 0.39, 3.59, -7.8]}
                  size={[0.3, 0.18, 0.1]}
                  color={digit ? "#68ffbc" : "#f59948"}
                  solid={false}
                />
              ))}
              <Html center position={[0, 3, -7.6]} distanceFactor={10}>
                <span className="tag">
                  {open
                    ? "Sortie ouverte ↗"
                    : "Sortie • " + digits.filter(Boolean).length + "/6"}
                </span>
              </Html>
              {stations.map(({ position: [x, , z], label, id }, i) => (
                <group key={id}>
                  <Box
                    position={[x, 0.48, z]}
                    size={[2, 0.96, 1.2]}
                    color="#1e4652"
                  />
                  <Box
                    position={[x, 1, z]}
                    size={[2.1, 0.09, 1.28]}
                    color={digits[i] ? "#51e1a6" : "#f8b14d"}
                  />
                  <group
                    position={[x, 1.06, z]}
                    rotation={[0, x < 0 ? 0.65 : -0.65, 0]}
                  >
                    <Display i={i} />
                  </group>
                  <Html center position={[x, 2.48, z]} distanceFactor={8}>
                    <span className={"tag " + (digits[i] ? "ok" : "")}>
                      {digits[i] ? "✓ " : ""}0{i + 1} · {label}
                    </span>
                  </Html>
                </group>
              ))}
              <Player
                items={stations}
                blocked={blocked}
                unlocked={open}
                onNear={onNear}
                onExit={onExit}
              />
            </Physics>
          </KeyboardControls>
        </Canvas>
      </Suspense>
    </SceneError>
  );
}
