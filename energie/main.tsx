import { createRoot } from "react-dom/client";
import { useEffect, useState } from "react";
import { Lab, names } from "./lab";
import { stations } from "./questions";
import "./style.css";

type Progress = {
  rooms: number[][];
  level: number;
  ready: boolean;
  finished: boolean;
  counts: number[];
  required: number;
  solved: number[];

  nonce: string;
  name: string;
  logout: string;
};
function Sheet() {
  return (
    <details>
      <summary>Formulaire et conversions</summary>
      <ul>
        <li>Puissance constante · E (Wh) = P (W) × t (h)</li>
        <li>À tension nominale · E (Wh) ≈ U (V) × Q (Ah)</li>
        <li>Série · les tensions s’additionnent.</li>
        <li>
          Parallèle · les capacités en Ah des modules identiques s’additionnent.
        </li>
        <li>
          Distance (km) = 100 × E disponible (kWh) / consommation (kWh/100 km)
        </li>
        <li>
          Énergie cinétique · E<sub>c</sub> (J) = 0,5 × m (kg) × v² (m²/s²)
        </li>
        <li>
          Énergie récupérée = rendement × énergie disponible. Pour 80 %,
          utilisez 0,80.
        </li>
        <li>1 kWh = 1 000 Wh · 1 kJ = 1 000 J · 1 Wh = 3 600 J</li>
      </ul>
    </details>
  );
}
function App() {
  const [p, setP] = useState<Progress>();
  const [error, setError] = useState("");
  const [view, setView] = useState<
    "intro" | "game" | "book" | "quiz" | "crossing" | "won"
  >("intro");
  const [near, locate] = useState<string | null>(null);
  const [spawn, reset] = useState(0);
  const [room, enter] = useState(0);
  const vault = room === 4;
  const [unsealed, unlock] = useState(false);
  const gate = vault && near === "gate";
  function interact() {
    if (gate && p?.ready && !unsealed) unlock(true);
    else if (nearby >= 0) visit(nearby);
    else setView("book");
  }
  const [q, setQ] = useState(1);
  const [value, setValue] = useState("");
  const [feedback, say] = useState("");
  const [busy, wait] = useState(false);
  const station = Math.floor((q - 1) / 4);
  const item = stations[station]?.questions[(q - 1) % 4];
  const nearby = stations.findIndex((s) => s.id === near);
  const count = p?.counts[room] ?? 0;
  const done = p?.solved.includes(q);

  const modal = view !== "game" && view !== "intro";
  function ask(n: number) {
    setQ(n);
    setValue("");
    say("");
    setView("quiz");
  }
  function visit(i: number) {
    if (!p) return;
    ask(p.rooms[room][i]);
  }
  function move(n: number) {
    unlock(false);
    locate(null);
    say("");
    reset((x) => x + 1);
    enter(n);
    setView("game");
  }
  useEffect(() => {
    const restore = (event: PageTransitionEvent) => {
      if (event.persisted) window.location.reload();
    };
    window.addEventListener("pageshow", restore);
    fetch("?api=1", { cache: "no-store" })
      .then(async (r) => {
        if (!r.ok) throw Error();
        const data: Progress = await r.json();
        if (!data.rooms) throw Error();
        enter(Math.min(data.level, names.length - 1));
        setP(data);
      })
      .catch(() => setError("Connexion WP0 indisponible."));
    return () => window.removeEventListener("pageshow", restore);
  }, []);
  useEffect(() => {
    function handle(e: KeyboardEvent) {
      if (busy || e.repeat || !p || error) return;
      if (e.code === "Escape" && modal && view !== "won") {
        setView("game");
        return;
      }
      if (view !== "game") return;
      if (
        ["KeyE", "KeyI"].includes(e.code) &&
        !e.ctrlKey &&
        !e.metaKey &&
        !e.altKey
      )
        e.preventDefault();
      else return;
      if (e.code === "KeyE" && (gate || nearby >= 0)) interact();
      if (e.code === "KeyI") setView("book");
    }
    window.addEventListener("keydown", handle);
    return () => window.removeEventListener("keydown", handle);
  }, [busy, p, view, nearby, error, room, gate, unsealed]);
  async function send(e: React.FormEvent) {
    e.preventDefault();
    if (!value.trim()) return;
    void save(q, value);
  }
  async function save(id: number, answer: string) {
    if (!p || busy) return;
    if (id === 0) setView("crossing");
    wait(true);
    say("");
    try {
      const r = await fetch("?api=1", {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-WP-Nonce": p.nonce },
        body: JSON.stringify({ room, q: id, answer }),
      });
      if (r.status === 401 || r.status === 403) {
        setError("Session expirée. Vos validations sont conservées.");
        return;
      }
      const data = await r.json();
      if (!r.ok) {
        if (id === 0) {
          setError(data.error || "Passage impossible.");
          return;
        }
        say(data.error || "Réessayez.");
        return;
      }
      setP({ ...p, ...data });
      say(data.error);
      if (id === 0) {
        if (room + 1 < names.length) move(room + 1);
        else setView("won");
      }
    } catch {
      if (id === 0) {
        setError("Passage interrompu. Vos réponses sont conservées.");
        return;
      }
      say("Connexion interrompue. Réessayez pour confirmer la sauvegarde.");
    } finally {
      wait(false);
    }
  }
  if (error || !p)
    return (
      <main className="splash">
        <section>
          <h1>{error || "Connexion à WP0…"}</h1>
          {error && <a href="./">Se reconnecter</a>}
        </section>
      </main>
    );
  const open = vault ? p.ready && unsealed : count >= p.required;
  const checks = (p.rooms[room] ?? []).map((n) => p.solved.includes(n));
  const next = names[room + 1] ?? "Sortie finale";
  const status = open
    ? "Porte ouverte → " + next
    : p.required -
      count +
      " réponse" +
      (p.required - count === 1 ? "" : "s") +
      " avant ouverture";
  const remaining = 24 - p.solved.length;
  const finalPrompt = open
    ? "Traversez la dernière porte"
    : gate
      ? p.ready
        ? "E · Ouvrir la porte secrète"
        : "Porte verrouillée · Voir les réponses manquantes"
      : "Cherchez la porte secrète · Indice dans le carnet (I)";
  const menu = (
    <div className="list">
      {names.map((name, i) => (
        <button key={name} disabled={i > p.level} onClick={() => move(i)}>
          0{i + 1} · {name}
          <strong>
            {i > p.level
              ? "Verrouillée"
              : i === 4
                ? p.finished
                  ? "✓"
                  : p.solved.length + "/24"
                : p.counts[i] + "/6 " + (i < p.level ? "✓" : "↗")}
          </strong>
        </button>
      ))}
    </div>
  );
  return (
    <main>
      <header>
        <span className="brand">
          <b>ϟ</b> Mission Énergie
        </span>
        <span className="account">
          {p.name} · <a href={p.logout.replaceAll("&amp;", "&")}>Déconnexion</a>
        </span>
        {view === "game" && (
          <button onClick={() => setView("book")}>
            Carnet · {p.solved.length}/24
          </button>
        )}
      </header>
      {view === "intro" ? (
        <div className="splash">
          <section>
            <small>STI2D · PREMIÈRE & TERMINALE</small>
            <h1>
              Quatre salles.
              <br />
              <em>Une mission.</em>
            </h1>
            <p>
              Rétablissez l’alimentation du complexe. Chaque salle contient six
              postes avec une question chacun.
            </p>
            <p>
              <b>Quatre bonnes réponses sur six ouvrent la porte.</b> Vous
              pouvez compléter les autres postes plus tard. Après les quatre
              salles, trouvez la porte secrète. Il faut 24 bonnes réponses sur
              24 pour l’ouvrir.
            </p>
            <p>
              45 à 60 min · Équipes de 2 à 4 · Calculatrice, feuille et crayon
            </p>
            <button className="primary" onClick={() => move(room)}>
              {p.finished ? "Revoir" : p.solved.length ? "Reprendre" : "Entrer"}{" "}
              · {names[room]} ↗
            </button>
            <p className="note">
              Sauvegarde automatique sur le compte de {p.name}. Déconnectez-vous
              après la séance.
            </p>
          </section>
          <div className="map">
            <small>
              {p.finished ? "MISSION ACCOMPLIE" : "PARCOURS"} ·{" "}
              {p.solved.length}/24
            </small>
            {menu}
          </div>
        </div>
      ) : (
        <div className="field">
          <Lab
            ready={p.ready}
            spawn={spawn}
            room={room}
            checked={checks}
            blocked={modal}
            open={open}
            onNear={locate}
            onExit={() => void save(0, "")}
          />
          <div className="hud">
            {vault ? (
              <>
                <small>ÉPREUVE FINALE · {p.solved.length}/24</small>
                <h3>{names[room]}</h3>
                <span>
                  {remaining
                    ? remaining +
                      " réponse" +
                      (remaining > 1 ? "s" : "") +
                      " à compléter"
                    : open
                      ? "Porte ouverte"
                      : "Énergie complète"}
                </span>
              </>
            ) : (
              <>
                <small>
                  SALLE {room + 1}/4 · {count}/6
                </small>
                <h3>{names[room]}</h3>
                <div className="dots">
                  {checks.map((v, i) => (
                    <b key={i} className={v ? "ok" : ""}>
                      {v ? "✓" : i + 1}
                    </b>
                  ))}
                </div>
                <span>{status}</span>
              </>
            )}
          </div>
          {view === "game" && (
            <button className="prompt" onClick={interact}>
              {vault
                ? finalPrompt
                : nearby >= 0
                  ? "E · " + stations[nearby].title
                  : open
                    ? "Traversez la porte éclairée"
                    : "Approchez-vous d’un poste ou ouvrez le carnet · I"}
            </button>
          )}
          <footer>
            ZQSD ou flèches · Clic maintenu pour tourner · E pour interagir · I
            pour le carnet · Échap pour fermer
          </footer>
        </div>
      )}
      {modal && (
        <div className="shade">
          <section role="dialog" aria-modal="true" className="dialog">
            {view !== "won" && view !== "crossing" && (
              <button
                className="close"
                disabled={busy}
                aria-label="Fermer"
                onClick={() => setView("game")}
              >
                ×
              </button>
            )}
            {view === "crossing" && <h2>{next}…</h2>}
            {view === "book" && vault && (
              <>
                <small>DERNIÈRE PORTE · {p.solved.length}/24</small>
                <h2>
                  {remaining ? "Complétez les salles" : "Trouvez la sortie"}
                </h2>
                <p>
                  Les quatre portes s’ouvrent avec 4/6. La dernière exige les 24
                  bonnes réponses. Choisissez une salle pour y retourner.
                </p>
                {menu}
                <details>
                  <summary>Indice pour la dernière porte</summary>
                  <p>
                    Le cœur lumineux cache un passage. Contournez-le et examinez
                    le mur du fond. Approchez-vous du cadre et appuyez sur E.
                  </p>
                </details>
              </>
            )}
            {view === "book" && !vault && (
              <>
                <small>
                  SALLE {room + 1}/4 · {count}/6
                </small>
                <h2>{names[room]}</h2>
                <p>{status}</p>
                <div className="list">
                  {stations.map((s, i) => (
                    <button key={i} onClick={() => visit(i)}>
                      0{i + 1} · {s.title}
                      <strong>{checks[i] ? "✓" : "→"}</strong>
                    </button>
                  ))}
                </div>
                {p.level === 4 && (
                  <button className="primary" onClick={() => move(4)}>
                    Retour au cœur du complexe →
                  </button>
                )}
                <Sheet />
                <details>
                  <summary>
                    Revenir à une salle ou se replacer à l’entrée
                  </summary>
                  {menu}
                </details>
              </>
            )}
            {view === "quiz" && (
              <>
                <small>
                  {names[room]} · Poste {station + 1}/6 ·{" "}
                  {item.options
                    ? "QCM · un choix"
                    : item.unit
                      ? "Calcul avec unité"
                      : "Réponse courte"}
                </small>
                <h2>{stations[station].title}</h2>
                <h3>{item.text}</h3>
                {done ? (
                  <div className="success" role="status">
                    ✓ Réponse enregistrée · {count}/6<p>{status}</p>
                    <button className="primary" onClick={() => setView("game")}>
                      Retour dans la salle
                    </button>
                  </div>
                ) : (
                  <form onSubmit={send}>
                    {item.options ? (
                      <div className="options">
                        {item.options.map((o, i) => {
                          const letter = "ABCD"[i];
                          return (
                            <button
                              type="button"
                              disabled={busy}
                              aria-pressed={value === letter}
                              key={i}
                              onClick={() => {
                                setValue(letter);
                                say("");
                              }}
                            >
                              <b>{letter}</b>
                              {o}
                            </button>
                          );
                        })}
                      </div>
                    ) : (
                      <input
                        autoFocus
                        required
                        aria-label="Votre réponse"
                        autoComplete="off"
                        maxLength={350}
                        value={value}
                        onChange={(e) => setValue(e.target.value)}
                        placeholder={
                          item.unit
                            ? "Résultat en " + item.unit
                            : "Votre réponse en quelques mots…"
                        }
                      />
                    )}
                    <p role="status">{feedback}</p>
                    <button
                      className="primary"
                      disabled={busy || !value.trim()}
                    >
                      {busy ? "Vérification…" : "Valider la réponse →"}
                    </button>
                    <details>
                      <summary>Demander un indice</summary>
                      <p>{item.hint}</p>
                    </details>
                    <Sheet />
                  </form>
                )}
              </>
            )}
            {view === "won" && (
              <>
                <small>MISSION ACCOMPLIE · {p.solved.length}/24</small>
                <h2>Vous avez franchi la porte secrète !</h2>
                <p>
                  Les 24 réponses sont validées. Votre réussite est enregistrée
                  sur WP0.
                </p>
                {menu}
                <a href="./">Bilan de la mission</a>
              </>
            )}
          </section>
        </div>
      )}
    </main>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
