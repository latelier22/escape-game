import { createRoot } from "react-dom/client";
import { useEffect, useState } from "react";
import { Lab } from "./lab";
import { stations } from "./questions";
import "./style.css";

type Progress = {
  digits: (string | null)[];
  solved: number[];
  open: boolean;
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
    "intro" | "game" | "book" | "quiz" | "code" | "won"
  >("intro");
  const [near, locate] = useState<string | null>(null);
  const [q, setQ] = useState(1);
  const [value, setValue] = useState("");
  const [feedback, say] = useState("");
  const [busy, wait] = useState(false);
  const station = Math.floor((q - 1) / 4);
  const item = stations[station]?.questions[(q - 1) % 4];
  const nearby = stations.findIndex((s) => s.id === near);
  const count = p?.digits.filter(Boolean).length ?? 0;
  const done = p?.solved.includes(q);
  const code = view === "code";
  const modal = view !== "game" && view !== "intro";
  function ask(n: number) {
    setQ(n);
    setValue("");
    say("");
    setView(n === 25 ? "code" : "quiz");
  }
  function visit(i: number) {
    if (!p) return;
    const start = 4 * i + 1;
    ask(
      [start, start + 1, start + 2, start + 3].find(
        (n) => !p.solved.includes(n),
      ) ?? start,
    );
  }
  useEffect(() => {
    const restore = (event: PageTransitionEvent) => {
      if (event.persisted) window.location.reload();
    };
    window.addEventListener("pageshow", restore);
    fetch("?api=1", { cache: "no-store" })
      .then(async (r) => {
        if (!r.ok) throw Error();
        setP(await r.json());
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
        ["KeyE", "KeyC", "KeyI"].includes(e.code) &&
        !e.ctrlKey &&
        !e.metaKey &&
        !e.altKey
      )
        e.preventDefault();
      else return;
      if (e.code === "KeyE" && nearby >= 0) visit(nearby);
      if (e.code === "KeyI") setView("book");
      if (e.code === "KeyC" && count === 6 && !p.open) ask(25);
    }
    window.addEventListener("keydown", handle);
    return () => window.removeEventListener("keydown", handle);
  }, [busy, p, view, nearby, error]);
  async function send(e: React.FormEvent) {
    e.preventDefault();
    if (!p || busy || !value.trim()) return;
    wait(true);
    say("");
    try {
      const r = await fetch("?api=1", {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-WP-Nonce": p.nonce },
        body: JSON.stringify({ q, answer: value }),
      });
      if (r.status === 401 || r.status === 403) {
        setError("Session expirée. Vos validations sont conservées.");
        return;
      }
      const data = await r.json();
      if (!r.ok) {
        say(data.error || "Réessayez.");
        return;
      }
      setP({ ...p, ...data });
      say(data.error);
      if (code && data.open) setView("game");
    } catch {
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
  const digits = (
    <div className="digits">
      {p.digits.map((d, i) => (
        <div key={i}>
          <small>P0{i + 1}</small>
          <b>{d ?? "–"}</b>
        </div>
      ))}
    </div>
  );
  const unlock = (
    <button
      className="primary"
      disabled={count !== 6 || p.open}
      onClick={() => ask(25)}
    >
      {p.open
        ? "Sortie ouverte"
        : count === 6
          ? "Clavier final · C"
          : "Clavier verrouillé · " + count + "/6"}
    </button>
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
            <small>STI2D &nbsp; / &nbsp; PREMIÈRE & TERMINALE</small>
            <h1>
              Rallumez le
              <br />
              <em>laboratoire.</em>
            </h1>
            <p>
              Une panne bloque le laboratoire des mobilités durables. Réactivez
              les six postes dans l’ordre de votre choix. Quatre réponses
              correctes révèlent un chiffre. Assemblez les six chiffres dans
              l’ordre des postes pour ouvrir la sortie.
            </p>
            <p>
              45 à 60 min · Équipes de 2 à 4 · Calculatrice, feuille et crayon
            </p>
            <p>
              12 QCM à choix unique, 6 réponses courtes et 6 calculs avec unité.
              Indices et formulaire disponibles à chaque poste.
            </p>
            <button className="primary" onClick={() => setView("game")}>
              {p.open
                ? "Retourner au laboratoire"
                : p.solved.length
                  ? "Reprendre · " + p.solved.length + "/24"
                  : "Entrer dans le laboratoire"}{" "}
              ↗
            </button>
            <p className="note">
              Progression enregistrée sur le compte de {p.name}. Sur un poste
              partagé, déconnectez-vous après la séance.
            </p>
          </section>
          <div className="map">
            <small>PLAN DES POSTES · {count} / 6</small>
            {stations.map((s, i) => (
              <div key={s.id}>
                <b>0{i + 1}</b>
                {s.title}
                <strong>
                  {p.digits[i]
                    ? "✓"
                    : s.questions.filter((_, k) =>
                        p.solved.includes(i * 4 + k + 1),
                      ).length + "/4"}
                </strong>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="field">
          <Lab
            blocked={modal}
            digits={p.digits}
            open={p.open}
            onNear={locate}
            onExit={() => setView("won")}
          />
          <div className="hud" inert={modal}>
            {digits}
            {unlock}
          </div>
          {view === "game" && (
            <button
              className="prompt"
              onClick={() =>
                nearby >= 0
                  ? visit(nearby)
                  : count === 6 && !p.open
                    ? ask(25)
                    : setView("book")
              }
            >
              {nearby >= 0
                ? "E · " + stations[nearby].title
                : p.open
                  ? "Traversez la porte ouverte"
                  : count === 6
                    ? "Ouvrez le clavier final · C"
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
            {view !== "won" && (
              <button
                className="close"
                disabled={busy}
                aria-label="Fermer"
                onClick={() => setView("game")}
              >
                ×
              </button>
            )}
            {view === "book" && (
              <>
                <small>PROGRESSION WP0 · {p.solved.length}/24</small>
                <h2>Carnet de bord</h2>
                {digits}
                <div className="list">
                  {stations.map((s, i) => (
                    <button key={i} onClick={() => visit(i)}>
                      0{i + 1} · {s.title}
                      <strong>
                        {
                          s.questions.filter((_, k) =>
                            p.solved.includes(i * 4 + k + 1),
                          ).length
                        }
                        /4 ↗
                      </strong>
                    </button>
                  ))}
                </div>
                <Sheet />
                {unlock}
              </>
            )}
            {view === "quiz" && (
              <>
                <small>POSTE 0{station + 1} / 06</small>
                <h2>{stations[station].title}</h2>
                <p>{stations[station].goal}</p>
                <nav>
                  {stations[station].questions.map((_, k) => {
                    const n = 4 * station + k + 1;
                    return (
                      <button
                        key={n}
                        aria-pressed={q === n}
                        disabled={busy}
                        onClick={() => ask(n)}
                      >
                        {p.solved.includes(n) ? "✓ " : ""}Q
                        {String(n).padStart(2, "0")}
                      </button>
                    );
                  })}
                </nav>
                <div key={q}>
                  <small>
                    {item.options
                      ? "QCM · UNE RÉPONSE"
                      : item.unit
                        ? "CALCUL · RÉSULTAT ET UNITÉ"
                        : "RÉPONSE COURTE · JUSTIFIEZ SI DEMANDÉ"}
                  </small>
                  <h3>{item.text}</h3>
                  {item.rule && <p>{item.rule}</p>}
                  {done ? (
                    <div className="success" role="status">
                      {p.digits[station] ? (
                        <>
                          <h2>Poste validé · chiffre {p.digits[station]}</h2>
                          {digits}
                          <button
                            className="primary"
                            onClick={() => setView("book")}
                          >
                            Voir le carnet
                          </button>
                        </>
                      ) : (
                        <>
                          ✓ Réponse enregistrée sur WP0.
                          <p>
                            <button
                              className="primary"
                              onClick={() => visit(station)}
                            >
                              Question suivante →
                            </button>
                          </p>
                        </>
                      )}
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
                </div>
              </>
            )}
            {code && (
              <>
                <small>SORTIE DU LABORATOIRE</small>
                <h2>Code de déverrouillage</h2>
                <p>Recopiez les chiffres du poste 1 au poste 6.</p>
                {digits}
                <form onSubmit={send}>
                  <input
                    aria-label="Code à six chiffres"
                    autoFocus
                    required
                    inputMode="numeric"
                    pattern="[0-9]{6}"
                    maxLength={6}
                    value={value}
                    onChange={(e) =>
                      setValue(e.target.value.replace(/[^0-9]/g, ""))
                    }
                  />
                  <p role="status">{feedback}</p>
                  <button
                    className="primary"
                    disabled={busy || value.length !== 6}
                  >
                    Ouvrir la sortie
                  </button>
                </form>
              </>
            )}
            {view === "won" && (
              <>
                <small>MISSION ACCOMPLIE · 24 / 24</small>
                <h2>Le laboratoire est de nouveau alimenté !</h2>
                <p>
                  Les six postes ont été réactivés. Votre réussite est
                  enregistrée sur WP0.
                </p>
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
