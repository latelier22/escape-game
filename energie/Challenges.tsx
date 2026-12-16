import { useEffect, useRef, useState } from "react";
import "./challenges.css";
type Entry = {
  id: number;
  titre: string;
  theme: string;
  mine: boolean;
  tested: boolean;
  status: "draft" | "public" | "hidden";
  n: number;
  best: number | null;
};
type Question = { texte: string; choix: string[]; source?: string };
type Quiz = { titre: string; theme: string; questions: Question[] };
type Result = {
  score: number;
  correction: (Question & { explication: string; reponse: string })[];
};
const sample = {
  titre: "En orbite",
  theme: "Astronomie",
  questions: [
    {
      texte: "Quelle planète est surnommée la planète rouge ?",
      choix: ["Mercure", "Mars", "Vénus", "Neptune"],
      reponse: "B",
      explication: "Des oxydes de fer donnent cette couleur au sol martien.",
    },
  ],
};
function promptFor(theme: string) {
  return `Crée un QCM en français pour des lycéens sur le thème suivant : ${theme.trim() || "[INDIQUE TON THÈME ICI]"}.
Fournis un fichier téléchargeable defi.json en UTF-8. Si tu ne peux pas créer de fichier, renvoie uniquement le JSON brut à enregistrer sous defi.json, sans balises Markdown ni texte autour.
Crée 6 questions originales et différentes. Pour chacune, donne quatre propositions plausibles et distinctes, une seule correcte. Varie la position de la bonne réponse. Vérifie les faits et les calculs, explique brièvement chaque solution. Contenu scolaire, sans données personnelles, HTML ou liens.
Respecte les clés de ce modèle. Remplace son contenu, ne conserve pas son exemple. Le tableau choix suit l’ordre A, B, C, D. La valeur de reponse est une lettre majuscule.
Limites en caractères : titre 90, theme 60, texte 450, chaque choix 220, explication 500.
${JSON.stringify(sample, null, 2)}`;
}
export function Challenges({
  preview = false,
  nonce,
  admin,
  close,
}: {
  preview?: boolean;
  nonce: string;
  admin: boolean;
  close: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [items, list] = useState<Entry[]>([]);
  const [total, setTotal] = useState(0);
  const [last, setLast] = useState<{ score: number; total: number } | null>();
  const [draw, setDraw] = useState<{ picks: number[][]; signature: string }>();
  const [theme, change] = useState("");
  const [copied, mark] = useState(false);
  const [mode, show] = useState<"list" | "create" | "play">("list");
  const [busy, wait] = useState(false);
  const [error, fail] = useState("");
  const [info, tell] = useState("");
  const [id, pick] = useState(0);
  const [quiz, setQuiz] = useState<Quiz>();
  const [draft, isDraft] = useState(false);
  const [answers, setAnswers] = useState<string[]>([]);
  const [index, step] = useState(0);
  const [result, grade] = useState<Result>();
  const [filter, search] = useState("");
  const [tab, select] = useState<"public" | "mine">("public");
  const prompt = promptFor(theme);
  async function request(op: string, fields: object = {}) {
    const r = await fetch("?api=challenges", {
      method: "POST",
      headers: { "X-WP-Nonce": nonce, "Content-Type": "application/json" },
      body: JSON.stringify({ op, ...fields, preview }),
      cache: "no-store",
    });
    const data = await r.json();
    if (!r.ok) throw Error(data.error || "Opération impossible.");
    return data;
  }
  async function run(task: () => Promise<void>) {
    if (busy) return;
    wait(true);
    fail("");
    tell("");
    try {
      await task();
    } catch (e) {
      fail(e instanceof Error ? e.message : "Connexion interrompue.");
    } finally {
      wait(false);
    }
  }
  async function reload() {
    const data = await request("list");
    list(data.items);
    setTotal(data.finalCount);
    setLast(data.lastFinal);
    show("list");
    search("");
  }
  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    void run(reload);
    return () => dialog.close();
  }, []);
  async function start(n: number) {
    const data = n ? await request("play", { id: n }) : await request("final");
    setDraw(n ? undefined : { picks: data.picks, signature: data.signature });
    pick(n);
    setQuiz(data.quiz);
    isDraft(data.draft);
    step(0);
    setAnswers(Array(data.quiz.questions.length).fill(""));
    grade(undefined);
    show("play");
  }
  async function upload(file: File) {
    if (!file.name.toLowerCase().endsWith(".json") || file.size > 100 * 1024)
      throw Error("Choisissez un fichier .json de 100 Ko maximum.");
    let parsed: unknown;
    try {
      parsed = JSON.parse(await file.text());
    } catch {
      throw Error(
        "JSON illisible. Retirez les balises Markdown et vérifiez le fichier.",
      );
    }
    const data = await request("import", { quiz: parsed });
    await start(data.id);
  }
  function publish(n: number) {
    if (
      !confirm(
        "Publier ce défi pour les autres élèves ayant terminé ? Vérifiez le corrigé et retirez toute information personnelle.",
      )
    )
      return;
    void run(async () => {
      await request("publish", { id: n });
      select("public");
      await reload();
      tell("Défi publié dans la salle des gagnants.");
    });
  }
  function leave() {
    if (busy) return;
    if (
      mode === "play" &&
      !result &&
      answers.some(Boolean) &&
      !confirm(
        "Quitter cet essai ? Les réponses en cours seront perdues. Le QCM reste enregistré.",
      )
    )
      return;
    close();
  }
  const filtered = items.filter(
    (e) =>
      (tab === "mine" ? e.mine : e.status === "public") &&
      (e.titre + " " + e.theme)
        .toLowerCase()
        .includes(filter.trim().toLowerCase()),
  );
  const q = quiz?.questions[index];
  return (
    <dialog
      className="challenges"
      ref={ref}
      aria-label="Défis des gagnants"
      onCancel={(e) => {
        e.preventDefault();
        leave();
      }}
      onKeyDown={(e) => e.stopPropagation()}
    >
      <div className="ch-top">
        <div>
          <small>CŒUR DU COMPLEXE · APRÈS LA VICTOIRE</small>
          <h2>Défis des gagnants</h2>
        </div>
        <button disabled={busy} onClick={leave} aria-label="Fermer les défis">
          ×
        </button>
      </div>
      <div className="ch-body" key={mode + String(!!result)}>
        {error && <p role="alert">{error}</p>}
        {info && <p role="status">{info}</p>}
        {mode === "list" && (
          <>
            {preview && <p>Test admin0 · Aucun résultat enregistré</p>}
            {tab === "public" && (
              <section className="final-round">
                <small>SALLE DES GAGNANTS</small>
                <h3>Épreuve finale</h3>
                <p>
                  Une question au hasard par défi publié par un élève. Répondez
                  à tout pour découvrir votre score et le corrigé.
                </p>
                {last && (
                  <p>
                    Dernier score · {last.score}/{last.total}
                  </p>
                )}
                {total ? (
                  <button
                    className="primary"
                    disabled={busy}
                    onClick={() => void run(() => start(0))}
                  >
                    Lancer l’épreuve · {total} question{total > 1 ? "s" : ""} →
                  </button>
                ) : (
                  <p>Disponible dès le premier défi publié par un élève.</p>
                )}
              </section>
            )}
            <div className="ch-row">
              <button
                aria-pressed={tab === "public"}
                onClick={() => select("public")}
              >
                Défis publiés
              </button>
              {!preview && (
                <>
                  {" "}
                  <button
                    aria-pressed={tab === "mine"}
                    onClick={() => select("mine")}
                  >
                    Mes QCM
                  </button>
                  <button
                    className="primary"
                    disabled={busy}
                    onClick={() => {
                      mark(false);
                      fail("");
                      tell("");
                      show("create");
                    }}
                  >
                    + Créer un défi
                  </button>
                </>
              )}{" "}
            </div>
            <div className="ch-row">
              <input
                type="search"
                value={filter}
                onChange={(e) => search(e.target.value)}
                placeholder="Rechercher un thème ou un titre"
                aria-label="Rechercher un défi"
              />
              <button disabled={busy} onClick={() => void run(reload)}>
                Actualiser
              </button>
            </div>
            {!busy && !filtered.length && (
              <p>
                {tab === "mine"
                  ? "Vos brouillons et vos défis publiés apparaîtront ici."
                  : "Aucun défi à afficher. Lancez le premier défi !"}
              </p>
            )}
            {filtered.map((e) => (
              <article key={e.id}>
                <small>
                  {e.theme} · {e.n} question{e.n === 1 ? "" : "s"} ·{" "}
                  {e.status === "draft"
                    ? "Brouillon privé"
                    : e.status === "hidden"
                      ? "Retiré par admin0"
                      : "Publié"}{" "}
                  {e.mine ? "· Mon QCM" : ""}
                </small>
                <h3>{e.titre}</h3>
                {e.best !== null && (
                  <p>
                    Mon record · {e.best}/{e.n}
                  </p>
                )}
                <div className="ch-row">
                  {e.status !== "hidden" && (
                    <button
                      disabled={busy}
                      onClick={() => void run(() => start(e.id))}
                    >
                      {e.status === "draft" ? "Tester" : "Jouer"} →
                    </button>
                  )}
                  {e.mine && e.status === "draft" && e.tested && (
                    <button
                      className="primary"
                      disabled={busy}
                      onClick={() => publish(e.id)}
                    >
                      Publier
                    </button>
                  )}
                  {!preview && (e.mine || admin) && (
                    <button
                      disabled={busy}
                      onClick={() => {
                        if (
                          confirm(
                            e.mine
                              ? "Supprimer définitivement ce QCM ?"
                              : "Retirer ce défi de la salle ?",
                          )
                        )
                          void run(async () => {
                            await request(e.mine ? "remove" : "hide", {
                              id: e.id,
                            });
                            await reload();
                          });
                      }}
                    >
                      {e.mine ? "Supprimer" : "Retirer"}
                    </button>
                  )}
                </div>
              </article>
            ))}
          </>
        )}
        {mode === "create" && (
          <>
            <h3>1 · Choisissez votre thème</h3>
            <input
              placeholder="Ex. Planètes, football, cinéma…"
              aria-label="Thème du QCM"
              maxLength={60}
              value={theme}
              onChange={(e) => {
                change(e.target.value);
                mark(false);
              }}
            />
            <p>
              Copiez la consigne dans l’IA de votre choix. Ne donnez ni nom, ni
              identifiant, ni information personnelle.
            </p>
            <button
              className="primary"
              disabled={!theme.trim()}
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(prompt);
                  mark(true);
                } catch {
                  fail("Ouvrez la consigne et copiez-la manuellement.");
                }
              }}
            >
              {copied ? "✓ Consigne copiée" : "Copier le prompt pour l’IA"}
            </button>
            <details>
              <summary>Voir la consigne</summary>
              <textarea
                readOnly
                value={prompt}
                onFocus={(e) => e.target.select()}
                rows={9}
              />
            </details>
            <h3>2 · Importez le fichier JSON</h3>
            <p>
              Téléchargez le fichier fourni par l’IA ou enregistrez le texte
              brut sous <b>defi.json</b>. Le fichier peut contenir de 1 à 20
              questions à quatre choix.
            </p>
            <input
              aria-label="Importer le fichier JSON"
              type="file"
              accept=".json,application/json"
              disabled={busy}
              onChange={(e) => {
                const f = e.target.files?.[0];
                e.target.value = "";
                if (f) void run(() => upload(f));
              }}
            />
            <h3>3 · Testez avant de publier</h3>
            <p>
              Votre brouillon est privé. Répondez à toutes les questions,
              relisez chaque correction puis publiez seulement si les réponses
              de l’IA sont fiables. En cas d’erreur, corrigez le fichier et
              importez-le de nouveau.
            </p>
          </>
        )}
        {mode === "play" && quiz && q && (
          <>
            <small>
              {draft ? "Test privé" : "Défi"} · {quiz.theme}
            </small>
            <h2>{quiz.titre}</h2>
            {!result ? (
              <>
                <p>
                  Question {index + 1} / {quiz.questions.length}
                  {q.source && " · " + q.source}
                </p>
                <h3>{q.texte}</h3>
                <div className="options">
                  {q.choix.map((choice, i) => (
                    <button
                      key={i}
                      disabled={busy}
                      aria-pressed={answers[index] === "ABCD"[i]}
                      onClick={() =>
                        setAnswers((prev) =>
                          prev.map((a, j) => (index === j ? "ABCD"[i] : a)),
                        )
                      }
                    >
                      <b>{"ABCD"[i]}</b>
                      {choice}
                    </button>
                  ))}
                </div>
                <div className="ch-row">
                  <button
                    disabled={busy || !index}
                    onClick={() => step(index - 1)}
                  >
                    Précédente
                  </button>
                  {index + 1 < answers.length ? (
                    <button
                      className="primary"
                      disabled={!answers[index]}
                      onClick={() => step(index + 1)}
                    >
                      Suivante →
                    </button>
                  ) : (
                    <button
                      className="primary"
                      disabled={busy || !answers.every(Boolean)}
                      onClick={() =>
                        void run(async () =>
                          grade(
                            await (draw
                              ? request("final-submit", { ...draw, answers })
                              : request("submit", { id, answers })),
                          ),
                        )
                      }
                    >
                      Voir le corrigé
                    </button>
                  )}
                </div>
              </>
            ) : (
              <>
                <h3>
                  Score · {result.score}/{answers.length}
                </h3>
                {draft && (
                  <p>
                    Vérifiez les explications avant publication. Ce test n’est
                    visible que par vous.
                  </p>
                )}
                {result.correction.map((c, i) => (
                  <article key={i}>
                    {c.source && <p>{c.source}</p>}
                    <b>
                      {answers[i] === c.reponse ? "✓" : "✗"} {c.texte}
                    </b>
                    <p>
                      Votre réponse · {answers[i]} —{" "}
                      {c.choix["ABCD".indexOf(answers[i])]}
                    </p>
                    <p>
                      Bonne réponse · {c.reponse} —{" "}
                      {c.choix["ABCD".indexOf(c.reponse)]}
                    </p>
                    <p>{c.explication}</p>
                  </article>
                ))}
                <div className="ch-row">
                  {draft && (
                    <button
                      className="primary"
                      disabled={busy}
                      onClick={() => publish(id)}
                    >
                      Publier mon défi
                    </button>
                  )}
                  <button
                    disabled={busy}
                    onClick={() => void run(() => start(id))}
                  >
                    {draw ? "Nouveau tirage" : "Rejouer"}
                  </button>
                </div>
              </>
            )}
          </>
        )}
        {mode !== "list" && (
          <button
            disabled={busy}
            onClick={() => {
              if (
                mode === "play" &&
                !result &&
                answers.some(Boolean) &&
                !confirm("Quitter l’essai en cours ?")
              )
                return;
              if (draft) select("mine");
              void run(reload);
            }}
          >
            ← Retour aux défis
          </button>
        )}
      </div>
    </dialog>
  );
}
