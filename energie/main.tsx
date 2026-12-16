import { Sessions } from "./SessionAdmin";
import { LevelMap, type Stop } from "./LevelMap";
import { Blackout } from "./Blackout";
import { createRoot } from "react-dom/client";
import { useEffect, useState } from "react";
import { Lab, names } from "./lab";
import { stations } from "./questions";
import "./style.css";
import { Challenges } from "./Challenges";
import { Messages } from "./Messages";

type Progress = {
  mailRole: "admin" | "student" | null;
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
  const [lobby, setLobby] = useState(location.hash === "#salons");
  const [night, setNight] = useState(false);
  const [challenges, showChallenges] = useState(false);
  const [mailOpen, toggleMail] = useState(false);
  const [real, setP] = useState<Progress>();
  const [trial, simulate] = useState<Progress>();
  const [map, showMap] = useState(false);
  const [stop, chooseStop] = useState<Stop>();
  const p = trial ?? real;
  function navigateMap(open: boolean) {
    history.replaceState(null, "", location.pathname + (open ? "#carte" : ""));
    simulate(undefined);
    chooseStop(undefined);
    setPreview(false);
    showChallenges(false);
    toggleMail(false);
    setNight(false);
    setView("intro");
    enter(real?.level ?? 0);
    showMap(open);
  }
  const [error, setError] = useState("");
  const [view, setView] = useState<
    "intro" | "game" | "book" | "quiz" | "crossing" | "won"
  >("intro");
  const [near, locate] = useState<string | null>(null);
  const [spawn, reset] = useState(0);
  const [room, enter] = useState(0);
  const vault = room === 4;
  const [preview, setPreview] = useState(false);
  const testing = preview && vault && p?.mailRole === "admin";
  const winner = testing || (!!p?.finished && !!p.mailRole);
  const [unsealed, unlock] = useState(false);
  const gate = vault && near === "gate";
  function interact() {
    if (vault && winner) showChallenges(true);
    else if (gate && p?.ready && !unsealed) unlock(true);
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
  function move(n: number, test = false) {
    setPreview(test && n === 4 && p?.mailRole === "admin");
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
        if (data.mailRole === "admin" && location.hash === "#carte")
          showMap(true);
        if (
          window.location.hash === "#blackout" &&
          (data.mailRole === "admin" ||
            (data.finished && data.mailRole === "student"))
        )
          setNight(true);
        if (
          window.location.hash === "#defis" &&
          data.finished &&
          data.mailRole
        ) {
          move(4);
          showChallenges(true);
        }
      })
      .catch(() => setError("Connexion WP0 indisponible."));
    return () => window.removeEventListener("pageshow", restore);
  }, []);
  useEffect(() => {
    function handle(e: KeyboardEvent) {
      if (challenges || mailOpen || busy || e.repeat || !p || error) return;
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
      if (e.code === "KeyE" && (gate || nearby >= 0 || (vault && winner)))
        interact();
      if (e.code === "KeyI") setView("book");
    }
    window.addEventListener("keydown", handle);
    return () => window.removeEventListener("keydown", handle);
  }, [
    busy,
    p,
    view,
    nearby,
    error,
    room,
    gate,
    unsealed,
    mailOpen,
    challenges,
    near,
    winner,
  ]);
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
      const r = await fetch(trial ? "?api=1&preview=1" : "?api=1", {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-WP-Nonce": p.nonce },
        body: JSON.stringify({
          room,
          q: id,
          answer,
          ...(trial ? { solved: p.solved, level: p.level } : {}),
        }),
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
      if (trial) simulate({ ...p, ...data });
      else setP({ ...p, ...data });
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
  if (lobby && p.mailRole)
    return (
      <Sessions
        nonce={p.nonce}
        admin={p.mailRole === "admin"}
        close={() => {
          history.replaceState(null, "", location.pathname);
          setLobby(false);
        }}
      />
    );
  if (map && real?.mailRole === "admin")
    return (
      <>
        {challenges && (
          <Challenges
            admin
            preview
            nonce={real.nonce}
            close={() => showChallenges(false)}
          />
        )}
        <LevelMap
          salons={() => {
            navigateMap(false);
            setLobby(true);
          }}
          rooms={real.rooms}
          close={() => navigateMap(false)}
          night={(target) => {
            showMap(false);
            chooseStop(target);
            setNight(true);
          }}
          play={(n, target) => {
            if (target === "challenges") {
              showChallenges(true);
              return;
            }
            const solved = real.rooms.slice(0, n).flat();
            if (target === "door")
              solved.push(...real.rooms[n].slice(0, real.required));
            const counts = real.rooms.map(
              (row) => row.filter((q) => solved.includes(q)).length,
            );
            simulate({
              ...real,
              solved,
              counts,
              level: n,
              ready: n === 4,
              finished: false,
            });
            showMap(false);
            move(n);
            if (typeof target === "number") ask(target);
          }}
        />
      </>
    );
  if (night)
    return (
      <Blackout
        stop={stop}
        map={real?.mailRole === "admin" ? () => navigateMap(true) : undefined}
        nonce={p.nonce}
        exit={() => {
          navigateMap(false);
        }}
      />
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
  const testButton =
    p.mailRole === "admin" ? (
      <button
        className="primary"
        onClick={() => (trial ? navigateMap(true) : move(4, true))}
      >
        {trial ? "Retour à la carte" : "Tester la salle des défis →"}
      </button>
    ) : null;
  const launch = winner ? (
    <button
      className="primary challenge-launch"
      onClick={() => showChallenges(true)}
    >
      Défis des gagnants →
    </button>
  ) : null;
  const finalPrompt = winner
    ? near === "challenges"
      ? "E · Défis des gagnants"
      : "E · Jouer ou créer un défi"
    : open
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
      {challenges && ((winner && vault) || p.mailRole === "admin") && (
        <Challenges
          preview={!!trial}
          nonce={p.nonce}
          admin={p.mailRole === "admin"}
          close={() => showChallenges(false)}
        />
      )}
      <header>
        <span className="brand">
          <b>ϟ</b> Mission Énergie
        </span>
        {p.mailRole === "admin" && (
          <button
            className="lv-launch"
            disabled={busy}
            onClick={() => navigateMap(true)}
          >
            {trial ? "TEST · Retour à la carte" : "Carte des niveaux"}
          </button>
        )}
        {p.mailRole === "admin" && view === "intro" && (
          <button onClick={() => showChallenges(true)}>Gérer les défis</button>
        )}
        {p.mailRole && !trial && (
          <Messages
            role={p.mailRole}
            nonce={p.nonce}
            open={mailOpen}
            toggle={toggleMail}
          />
        )}
        {!trial && (
          <span className="account">
            {p.name} ·{" "}
            <a href={p.logout.replaceAll("&amp;", "&")}>Déconnexion</a>
          </span>
        )}
        {testing && (
          <button
            onClick={() => {
              setPreview(false);
              enter(p.level);
              setView("intro");
            }}
          >
            Quitter le test
          </button>
        )}
        {view === "game" && (
          <button onClick={() => setView("book")}>
            Carnet · {p.solved.length}/24
          </button>
        )}
      </header>
      {view === "intro" ? (
        <div className="splash">
          <section>
            {p.mailRole && (
              <button
                className="night-launch"
                onClick={() => {
                  history.replaceState(null, "", "#salons");
                  setLobby(true);
                }}
              >
                {p.mailRole === "admin"
                  ? "Atelier IA et séances de classe →"
                  : "Mes séances de classe →"}
              </button>
            )}
            <small>STI2D · PREMIÈRE & TERMINALE</small>
            {p.finished && (
              <>
                <p>
                  Mission accomplie ! Retrouvez les défis sans refaire le
                  parcours.
                </p>
                <button
                  className="primary"
                  onClick={() => {
                    move(4);
                    showChallenges(true);
                  }}
                >
                  Accéder aux défis des gagnants →
                </button>
              </>
            )}
            {(p.mailRole === "admin" ||
              (p.finished && p.mailRole === "student")) && (
              <button
                className="night-launch"
                onClick={() => {
                  history.replaceState(null, "", "#blackout");
                  setNight(true);
                }}
              >
                Mission 2 · Blackout →
              </button>
            )}
            <h1>
              Quatre salles.
              <br />
              <em>Une mission.</em>
            </h1>
            <p>
              Rétablissez l’alimentation du complexe. Chaque salle contient six
              postes avec une question chacun. Sélectionnez une réponse parmi
              quatre, puis validez.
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
            {testButton}
            {!p.finished &&
              (p.ready ? (
                <>
                  <p>
                    24/24 ! Il reste à trouver la porte secrète. Appuyez sur E
                    près de la porte, puis traversez-la.
                  </p>
                  <button className="primary" onClick={() => move(4)}>
                    Trouver la porte secrète →
                  </button>
                </>
              ) : (
                <>
                  {remaining === 0 && (
                    <p>
                      24/24 ! Traversez les portes ouvertes dans l’ordre pour
                      rejoindre le cœur du complexe.
                    </p>
                  )}
                  <button className="primary" onClick={() => move(room)}>
                    {p.solved.length ? "Reprendre" : "Entrer"} · {names[room]} ↗
                  </button>
                </>
              ))}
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
            winner={winner}
            ready={testing || p.ready}
            spawn={spawn}
            room={room}
            checked={checks}
            blocked={modal || mailOpen || challenges}
            open={open}
            onNear={locate}
            onExit={() => {
              if (!testing) void save(0, "");
            }}
          />
          <div className="hud">
            {vault ? (
              <>
                {launch}
                <small>
                  {testing ? (
                    "MODE TEST · ADMIN0"
                  ) : (
                    <>ÉPREUVE FINALE · {p.solved.length}/24</>
                  )}
                </small>
                <h3>{names[room]}</h3>
                <span>
                  {testing
                    ? "Progression inchangée"
                    : remaining
                      ? remaining +
                        " réponse" +
                        (remaining > 1 ? "s" : "") +
                        " à compléter"
                      : open
                        ? "Porte ouverte"
                        : winner
                          ? "Mission accomplie"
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
            {view === "book" && vault && winner && (
              <>
                <small>
                  {testing ? "MODE TEST · ADMIN0" : "MISSION ACCOMPLIE"}
                </small>
                <h2>Défis des gagnants</h2>
                {launch}
                {menu}
              </>
            )}
            {view === "book" && vault && !winner && (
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
                {testButton}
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
            {trial && view === "quiz" && (
              <button disabled={busy} onClick={() => navigateMap(true)}>
                Retour à la carte
              </button>
            )}
            {view === "quiz" && (
              <>
                <small>
                  {names[room]} · Poste {station + 1}/6 · QCM · une seule bonne
                  réponse
                </small>
                <h2>{stations[station].title}</h2>
                <h3>{item.text}</h3>
                {done ? (
                  <div className="success" role="status">
                    ✓{" "}
                    {trial ? "Réponse correcte en test" : "Réponse enregistrée"}{" "}
                    · {count}/6<p>{status}</p>
                    <button className="primary" onClick={() => setView("game")}>
                      Retour dans la salle
                    </button>
                  </div>
                ) : (
                  <form onSubmit={send}>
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
                    <p role="status">{feedback}</p>
                    <button
                      className="primary"
                      disabled={busy || !value.trim()}
                    >
                      {busy ? "Vérification…" : "Valider la réponse →"}
                    </button>
                    {p.mailRole === "student" && (
                      <button
                        type="button"
                        className="mail-help"
                        onClick={() => toggleMail(true)}
                      >
                        Écrire à admin0
                      </button>
                    )}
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
                  {trial
                    ? "Test terminé sans sauvegarde."
                    : "Les 24 réponses sont validées. Votre réussite est enregistrée sur WP0."}
                </p>
                {launch}
                {menu}
                {trial ? (
                  <button onClick={() => navigateMap(true)}>
                    Retour à la carte
                  </button>
                ) : (
                  <a href="./">Bilan de la mission</a>
                )}
              </>
            )}
          </section>
        </div>
      )}
    </main>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
