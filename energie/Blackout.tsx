import { suits, salon, type Room } from "./salon";
import { useRef } from "react";
import type { Stop } from "./LevelMap";
import { useEffect, useState } from "react";
import { BlackoutWorld } from "./BlackoutWorld";
import "./blackout.css";

const zones = [
  "Hall supérieur",
  "Escalier de service",
  "Local technique",
  "Tunnel de liaison",
  "Clairière du relais",
  "Bois des pins",
  "Pont suspendu",
  "Centrale hydraulique",
  "Ascenseur en mouvement",
  "Salle des turbines",
];
const goals = [
  "Récupérez la lampe sur le socle orange.",
  "Descendez l’escalier et rejoignez le tableau électrique.",
  "Traversez le tunnel et réactivez le relais en forêt.",
  "Trouvez la borne orange près du pont pour obtenir le badge de la centrale.",
  "Traversez le pont et entrez dans la cabine éclairée au fond de la centrale.",
  "À l’étage, avancez sur la passerelle jusqu’au pupitre de la turbine.",
  "Centrale en service.",
];
const actions = [
  "Ramasser la lampe",
  "Rétablir le courant",
  "Activer le relais",
  "Obtenir le badge",
  "Démarrer l’ascenseur",
  "Relancer la turbine",
];
const puzzles = [
  {
    title: "Alimentation de secours",
    question:
      "Le tableau demande 36 V. Quel assemblage de batteries identiques de 12 V fournit cette tension nominale ?",
    choices: ["3 en parallèle", "2 en série", "3 en série", "4 en parallèle"],
    hint: "En série, les tensions s’additionnent.",
  },
  {
    title: "Balise forestière",
    question:
      "Le relais consomme 15 W en continu. Sa réserve utile est de 90 Wh. Combien de temps peut-il transmettre ?",
    choices: ["1 h 30", "6 h", "15 h", "90 h"],
    hint: "Divisez l’énergie disponible en Wh par la puissance en W.",
  },
  {
    title: "Badge de la centrale",
    question:
      "La borne utilise un panneau photovoltaïque de 80 W. Pendant 3 h, sa puissance reste constante. Quelle énergie fournit-il ?",
    choices: ["83 Wh", "240 Wh", "240 W", "0,024 kWh"],
    hint: "Pour une puissance constante, multipliez les watts par la durée en heures.",
  },
  {
    title: "Élévation de la cabine",
    question:
      "Une cabine de 500 kg monte de 6 m. Quelle énergie potentielle gagne-t-elle ? Prenez g = 10 N/kg.",
    choices: ["3 000 J", "30 J", "300 kJ", "30 kJ"],
    hint: "E = m × g × hauteur. Un kilojoule vaut 1 000 joules.",
  },
  {
    title: "Mise en service de la turbine",
    question:
      "L’eau apporte 50 kW à la centrale. Avec un rendement global de 80 %, quelle puissance électrique est fournie ?",
    choices: ["40 kW", "40 kWh", "62,5 kW", "10 kW"],
    hint: "Multipliez la puissance reçue par le rendement exprimé en nombre décimal.",
  },
];
export function Blackout({
  nonce,
  exit,
  stop,
  room,
  map,
}: {
  nonce: string;
  exit: () => void;
  stop?: Stop;
  room?: Room;
  map?: () => void;
}) {
  const [saved, save] = useState(-1),
    [stage, setStage] = useState(-1),
    [spawn, start] = useState(0);
  const [world, reset] = useState(0),
    [lit, light] = useState(false),
    [busy, wait] = useState(false);
  const [loc, report] = useState({ zone: 0, near: false });
  const [panel, show] = useState<"brief" | "game" | "quiz" | "end">("brief");
  const [error, fail] = useState("");
  const [slot, slotSet] = useState(0);
  const [bank, bankSet] = useState(puzzles);
  const quiz = bank[stage - 1];
  const pos = useRef({ x: 0, y: 0, z: 0 });
  const [peers, peersSet] = useState<import("./BlackoutWorld").Peer[]>([]);
  const [offline, disconnect] = useState("");
  const scene = spawn >= 3 ? 2 : 1;
  useEffect(() => {
    if (!room || stage < 0) return;
    let live = true,
      timer = 0;
    peersSet([]);
    async function pulse() {
      try {
        const data = await salon(nonce, "pulse", {
          id: room!.id,
          scene,
          ...pos.current,
        });
        if (live) {
          peersSet(data.players);
          disconnect("");
        }
      } catch (e) {
        if (live) {
          peersSet([]);
          disconnect(e instanceof Error ? e.message : "Reconnexion…");
        }
      }
      if (live) timer = window.setTimeout(pulse, document.hidden ? 4000 : 1100);
    }
    timer = window.setTimeout(pulse, 350);
    return () => {
      live = false;
      clearTimeout(timer);
    };
  }, [room, scene, stage >= 0, nonce]);

  function enter(n: number) {
    setStage(n);
    start(n);
    light(n === 1);
    reset((v) => v + 1);
    report({ zone: 0, near: false });
    fail("");
    show("game");
  }
  useEffect(() => {
    if (room) {
      salon(nonce, "join", { id: room.id })
        .then((d) => {
          slotSet(d.slot);
          bankSet(puzzles.map((q, i) => ({ ...q, ...d.questions[i] })));
          save(d.stage);
        })
        .catch((e) => fail(e.message));
      return;
    }
    if (stop) {
      enter(stop[1]);
      return;
    }
    let active = true;
    fetch("?api=blackout&chapter=2", { cache: "no-store" })
      .then(async (r) => {
        const data = await r.json();
        if (!r.ok) throw Error(data.error);
        if (active) save(data.stage);
      })
      .catch((e) => {
        if (active) fail(e.message || "Rechargez le jeu.");
      });
    return () => {
      active = false;
    };
  }, []);
  async function validate(answer: string) {
    if (busy) return;
    wait(true);
    fail("");
    try {
      const r = room
        ? null
        : await fetch("?api=blackout&chapter=2" + (stop ? "&preview=1" : ""), {
            method: "POST",
            headers: {
              "X-WP-Nonce": nonce,
              "Content-Type": "application/json",
            },
            body: JSON.stringify({ step: stage, answer }),
          });
      const data = room
        ? await salon(nonce, "answer", { id: room.id, step: stage, answer })
        : await r!.json();
      if (r && !r.ok) throw Error(data.error);
      save(data.stage);
      setStage(stage + 1);
      report({ ...loc, near: false });
      if (stage === 0) light(true);
      show(stage === 2 || stage === 5 ? "end" : "game");
    } catch (e) {
      fail(
        e instanceof Error ? e.message : "Connexion interrompue. Réessayez.",
      );
    } finally {
      wait(false);
    }
  }
  function interact() {
    if (!loc.near || busy || stage >= 6) return;
    if (stage === 0) void validate("lamp");
    else {
      fail("");
      show("quiz");
    }
  }
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (busy || e.repeat) return;
      if (panel === "quiz" && e.code === "Escape") {
        fail("");
        show("game");
        return;
      }
      if (panel !== "game") return;
      if (e.code === "KeyF" && stage > 0) light((v) => !v);
      if (e.code === "KeyE") interact();
      if (e.code === "KeyR") enter(stage);
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  });
  return (
    <main className="blackout">
      {stage >= 0 && (
        <BlackoutWorld
          key={world}
          offset={room && spawn === 0 ? (slot - 2.5) * 1.25 : 0}
          peers={peers}
          position={pos}
          stage={stage}
          spawn={spawn}
          distance={stop && spawn === stop[1] ? stop[2] : undefined}
          paused={panel !== "game" || busy}
          lit={lit}
          report={(zone, near) => report({ zone, near })}
        />
      )}
      <div className="bo-top">
        <strong>
          02 <span> / </span> BLACKOUT
        </strong>
        {room && (
          <span>
            #{room.id} · {room.theme} · {room.difficulty}
          </span>
        )}
        {stage >= 0 && <span>{zones[loc.zone]}</span>}
        {map && (
          <button disabled={busy} onClick={map}>
            {stop ? "TEST · Retour à la carte" : "Carte des niveaux"}
          </button>
        )}
        <button disabled={busy} onClick={exit}>
          {room ? "Retour aux salons" : "Retour à l’accueil"}
        </button>
      </div>
      {panel === "game" ? (
        <>
          <div className="bo-goal">
            <small>
              CH. {spawn >= 3 ? 2 : 1} · {stage - (spawn >= 3 ? 3 : 0)}/3
            </small>
            <p>{loc.zone === 8 ? "Montée en cours…" : goals[stage]}</p>
            {stage >= 4 && <small>✓ BADGE CENTRALE</small>}
            {stage > 0 && (
              <button onClick={() => light((v) => !v)}>
                F · Lampe {lit ? "allumée" : "éteinte"}
              </button>
            )}
            <button onClick={() => enter(stage)} disabled={busy}>
              R · Me replacer
            </button>
          </div>
          {room && (
            <aside className="bo-roster">
              {offline || "Ensemble · " + (1 + peers.length)}
              {peers.map((p) => (
                <div key={p.uid} style={{ color: suits[p.avatar] }}>
                  ● {p.nick}
                </div>
              ))}
            </aside>
          )}
          <div className="bo-cross">+</div>
          <div className="bo-foot">
            {error && <p role="alert">{error}</p>}
            {loc.near && stage < 6 ? (
              <button disabled={busy} onClick={interact}>
                E · {actions[stage]}
              </button>
            ) : (
              <p>
                {stage === 0 && loc.zone > 0
                  ? "Lampe oubliée · R pour revenir au hall"
                  : stage === 1 && loc.zone === 2
                    ? "Approchez du socle devant la porte orange"
                    : "Suivez le balisage lumineux"}
              </p>
            )}
            <div>
              ZQSD ou ↑ ↓ · Clic maintenu ou ← → pour tourner · E pour agir
            </div>
          </div>
        </>
      ) : (
        <div className="bo-shade">
          <section>
            <small>
              MISSION 02 &nbsp; / &nbsp;{" "}
              {panel === "brief"
                ? "DEUX CHAPITRES"
                : spawn >= 3
                  ? "CHAPITRE 02"
                  : "CHAPITRE 01"}
            </small>
            {panel === "brief" ? (
              <>
                <h2>Blackout</h2>
                {room && (
                  <p>
                    {room.label} · {room.theme} · {room.difficulty}
                  </p>
                )}
                <p>
                  La station est plongée dans le noir. Retrouvez la lampe,
                  remettez le réseau sous tension et rejoignez le relais de la
                  forêt. Puis franchissez la rivière pour remettre en marche la
                  centrale hydraulique.
                </p>
                <ol>
                  {actions.map((a, i) => (
                    <li key={a}>
                      {saved > i ? "✓ " : ""}
                      {a}
                    </li>
                  ))}
                </ol>
                <p>
                  Vue subjective · ZQSD pour marcher, clic maintenu pour
                  regarder autour de vous. E pour agir, F pour la lampe, R pour
                  vous replacer.
                </p>
                {saved < 0 && !error && <p>Chargement de la sauvegarde…</p>}
                {saved >= 3 && (
                  <button onClick={() => enter(saved === 6 ? 3 : saved)}>
                    {saved === 6
                      ? "Rejouer le chapitre 2"
                      : saved === 3
                        ? "Chapitre 2 · Le barrage →"
                        : "Reprendre le chapitre 2 · " + (saved - 3) + "/3 →"}
                  </button>
                )}
                {saved > 0 && saved < 3 && (
                  <button onClick={() => enter(saved)}>
                    Reprendre · {saved}/3 →
                  </button>
                )}
                {saved >= 0 && (
                  <button onClick={() => enter(0)}>
                    {saved >= 3
                      ? "Rejouer le chapitre 1"
                      : saved > 0
                        ? "Repartir du hall"
                        : "Entrer dans le hall →"}
                  </button>
                )}
                {saved > 0 && (
                  <p>Vos objectifs acquis restent enregistrés sur WP0.</p>
                )}
              </>
            ) : panel === "end" && stage === 6 ? (
              <>
                <h2>Le barrage reprend vie !</h2>
                <p>
                  La centrale alimente le réseau.{" "}
                  {stop
                    ? "Test terminé sans sauvegarde."
                    : "Les deux chapitres sont terminés et vos six objectifs sont enregistrés sur WP0."}
                </p>
                <button onClick={exit}>
                  {room ? "Retour aux salons" : "Retour à l’accueil"}
                </button>
                <button onClick={() => enter(3)}>Rejouer le chapitre 2</button>
              </>
            ) : panel === "end" ? (
              <>
                <h2>Signal reçu !</h2>
                <p>L’alimentation et la liaison radio sont rétablies.</p>
                <p>
                  Chapitre 1 terminé ·{" "}
                  {stop
                    ? "Test sans sauvegarde"
                    : "3/3 objectifs enregistrés sur WP0."}
                </p>
                <button onClick={() => enter(3)}>
                  Chapitre 2 · Le barrage →
                </button>
                <button onClick={exit}>
                  {room ? "Retour aux salons" : "Retour à l’accueil"}
                </button>
                <button onClick={() => enter(0)}>Rejouer</button>
              </>
            ) : (
              <>
                <h2>{quiz.title}</h2>
                <p>{quiz.question}</p>
                {quiz.choices.map((a, i) => (
                  <button
                    className="bo-choice"
                    key={a}
                    disabled={busy}
                    onClick={() => validate("ABCD"[i])}
                  >
                    {"ABCD"[i]} · {a}
                  </button>
                ))}
                <details>
                  <summary>Indice</summary>
                  {quiz.hint}
                </details>
                <button
                  disabled={busy}
                  onClick={() => {
                    fail("");
                    show("game");
                  }}
                >
                  Retour au jeu
                </button>
              </>
            )}
            {error && <p role="alert">{error}</p>}
          </section>
        </div>
      )}
    </main>
  );
}
