import { useEffect, useState } from "react";
import { BlackoutWorld } from "./BlackoutWorld";
import "./blackout.css";

const zones = [
  "Hall supérieur",
  "Escalier de service",
  "Local technique",
  "Tunnel de liaison",
  "Clairière du relais",
];
const goals = [
  "Récupérez la lampe sur le socle orange.",
  "Descendez l’escalier et rejoignez le tableau électrique.",
  "Traversez le tunnel et réactivez le relais en forêt.",
  "Transmission rétablie.",
];
const actions = [
  "Ramasser la lampe",
  "Rétablir le courant",
  "Activer le relais",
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
];
export function Blackout({ nonce, exit }: { nonce: string; exit: () => void }) {
  const [saved, save] = useState(-1),
    [stage, setStage] = useState(-1),
    [spawn, start] = useState(0);
  const [world, reset] = useState(0),
    [lit, light] = useState(false),
    [busy, wait] = useState(false);
  const [loc, report] = useState({ zone: 0, near: false });
  const [panel, show] = useState<"brief" | "game" | "quiz" | "end">("brief");
  const [error, fail] = useState("");
  const quiz = puzzles[stage - 1];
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
    let active = true;
    fetch("?api=blackout", { cache: "no-store" })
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
      const r = await fetch("?api=blackout", {
        method: "POST",
        headers: { "X-WP-Nonce": nonce, "Content-Type": "application/json" },
        body: JSON.stringify({ step: stage, answer }),
      });
      const data = await r.json();
      if (!r.ok) throw Error(data.error);
      save(data.stage);
      setStage(stage + 1);
      report({ ...loc, near: false });
      if (stage === 0) light(true);
      show(stage === 2 ? "end" : "game");
    } catch (e) {
      fail(
        e instanceof Error ? e.message : "Connexion interrompue. Réessayez.",
      );
    } finally {
      wait(false);
    }
  }
  function interact() {
    if (!loc.near || busy || stage >= 3) return;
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
          stage={stage}
          spawn={spawn}
          paused={panel !== "game" || busy}
          lit={lit}
          report={(zone, near) => report({ zone, near })}
        />
      )}
      <div className="bo-top">
        <strong>
          02 <span> / </span> BLACKOUT
        </strong>
        {stage >= 0 && <span>{zones[loc.zone]}</span>}
        <button disabled={busy} onClick={exit}>
          Retour à l’accueil
        </button>
      </div>
      {panel === "game" ? (
        <>
          <div className="bo-goal">
            <small>OBJECTIFS · {stage}/3</small>
            <p>{goals[stage]}</p>
            {stage > 0 && (
              <button onClick={() => light((v) => !v)}>
                F · Lampe {lit ? "allumée" : "éteinte"}
              </button>
            )}
            <button onClick={() => enter(stage)} disabled={busy}>
              R · Me replacer
            </button>
          </div>
          <div className="bo-cross">+</div>
          <div className="bo-foot">
            {error && <p role="alert">{error}</p>}
            {loc.near && stage < 3 ? (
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
            <small>MISSION 02 &nbsp; / &nbsp; CHAPITRE 01</small>
            {panel === "brief" ? (
              <>
                <h2>Blackout</h2>
                <p>
                  La station est plongée dans le noir. Retrouvez la lampe,
                  remettez le réseau sous tension et rejoignez le relais de la
                  forêt.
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
                {saved > 0 && saved < 3 && (
                  <button onClick={() => enter(saved)}>
                    Reprendre · {saved}/3 →
                  </button>
                )}
                {saved >= 0 && (
                  <button onClick={() => enter(0)}>
                    {saved === 3
                      ? "Rejouer le chapitre"
                      : saved > 0
                        ? "Repartir du hall"
                        : "Entrer dans le hall →"}
                  </button>
                )}
                {saved > 0 && (
                  <p>Vos objectifs acquis restent enregistrés sur WP0.</p>
                )}
              </>
            ) : panel === "end" ? (
              <>
                <h2>Signal reçu !</h2>
                <p>
                  Le relais peut transmettre pendant six heures. L’alimentation
                  et la liaison radio sont rétablies.
                </p>
                <p>Chapitre 1 terminé · 3/3 objectifs enregistrés sur WP0.</p>
                <button onClick={exit}>Retour à l’accueil</button>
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
