import { useState } from "react";
import { salon, type Data } from "./salon";
type Q = {
  question: string;
  choices: string[];
  hint: string;
  why: string;
  answer: string;
};
const levels = ["Repérer", "Comprendre", "Appliquer", "Analyser", "Synthèse"];
export function Workshop({
  nonce,
  packs,
  select,
}: {
  nonce: string;
  packs: Data["packs"];
  select: (id: number) => void;
}) {
  const [theme, name] = useState(""),
    [level, school] = useState(""),
    [text, write] = useState(""),
    [rows, set] = useState<Q[]>([]),
    [busy, wait] = useState(""),
    [error, fail] = useState(""),
    [saved, save] = useState(0);
  async function run(label: string, task: () => Promise<void>) {
    wait(label);
    fail("");
    try {
      await task();
    } catch (e) {
      fail(e instanceof Error ? e.message : "Erreur de connexion.");
    } finally {
      wait("");
    }
  }
  async function upload(files: File[]) {
    let value = text;
    for (const file of files) {
      if (file.size > 8 * 1024 * 1024)
        throw Error(file.name + " dépasse 8 Mo.");
      const form = new FormData();
      form.append("file", file);
      const r = await fetch("?api=sessions", {
        method: "POST",
        headers: { "X-WP-Nonce": nonce },
        body: form,
      });
      const d = await r.json().catch(() => {
        throw Error("Fichier refusé. Essayez un document plus court.");
      });
      if (!r.ok) throw Error(file.name + " · " + d.error);
      value += (value ? "\n\n" : "") + "Document " + file.name + "\n" + d.text;
      if (value.length > 60000)
        throw Error(
          "Le texte dépasse 60 000 caractères. Gardez les passages utiles et réessayez.",
        );
      write(value);
    }
  }
  function update(i: number, patch: Partial<Q>) {
    set(rows.map((q, j) => (i === j ? { ...q, ...patch } : q)));
    save(0);
  }
  return (
    <section className="workshop">
      <small>ATELIER PROFESSEUR · ADMIN0</small>
      <h2>Créer un parcours avec l’IA</h2>
      <fieldset disabled={!!busy}>
        <div className="work-fields">
          <label>
            Thème libre
            <input
              maxLength={100}
              value={theme}
              placeholder="Ex. La Révolution française"
              onChange={(e) => {
                name(e.target.value);
                save(0);
              }}
            />
          </label>
          <label>
            Public et niveau
            <input
              maxLength={100}
              value={level}
              placeholder="Ex. Seconde, débutants"
              onChange={(e) => {
                school(e.target.value);
                save(0);
              }}
            />
          </label>
        </div>
        <label>
          Cours et exercices · Plusieurs documents possibles
          <input
            type="file"
            multiple
            accept=".pdf,.docx,.odt,.pptx,.txt,.md"
            onChange={(e) => {
              const files = Array.from(e.target.files ?? []);
              e.target.value = "";
              void run("Lecture des documents…", () => upload(files));
            }}
          />
        </label>
        <p>
          PDF avec texte, Word DOCX, PowerPoint PPTX, ODT, TXT ou Markdown · 8
          Mo par fichier. Vérifiez les formules et complétez les figures à la
          main.
        </p>
        <label>
          Texte transmis à l’IA · {text.length} / 60 000
          <textarea
            rows={5}
            value={text}
            maxLength={60000}
            placeholder="Importez vos documents ou collez le cours ici. Sans texte, l’IA utilisera le thème seul."
            onChange={(e) => write(e.target.value)}
          />
        </label>
        <p>
          Retirez les données personnelles. Le bouton envoie le thème, le public
          et ce texte à l’IA de WP0.
        </p>
        <button
          className="accent"
          disabled={!theme.trim() || !level.trim()}
          onClick={() => {
            if (
              rows.length &&
              !confirm(
                "Remplacer les questions affichées par une nouvelle série ?",
              )
            )
              return;
            void run("L’IA prépare les cinq niveaux…", async () => {
              const d = await salon(nonce, "generate", { theme, level, text });
              set(d.questions);
              save(0);
            });
          }}
        >
          Générer 5 QCM de difficulté croissante
        </button>
        {packs.length > 0 && (
          <label>
            Bibliothèque · Relire ou adapter une série
            <select
              value=""
              onChange={(e) => {
                const pack = Number(e.target.value);
                if (
                  !pack ||
                  (((rows.length && !saved) || text) &&
                    !confirm(
                      "Charger la série et remplacer le contenu de l’atelier ?",
                    ))
                )
                  return;
                void run("Lecture…", async () => {
                  const d = await salon(nonce, "readPack", { pack });
                  name(d.theme);
                  school(d.level);
                  write("");
                  set(d.questions);
                  save(pack);
                });
              }}
            >
              <option value="">Choisir une série…</option>
              {packs.map((p) => (
                <option key={p.id} value={p.id}>
                  #{p.id} · {p.theme} · {p.level}
                </option>
              ))}
            </select>
          </label>
        )}
        {rows.length > 0 && (
          <>
            <h2>Relire et corriger</h2>
            <p>
              Vérifiez chaque bonne réponse. Les modifications d’une série
              enregistrée créent une nouvelle version.
            </p>
            {rows.map((q, i) => (
              <details key={i} open={i === 0}>
                <summary>
                  {i + 1} · {levels[i]} — {q.question}
                </summary>
                <label>
                  Question
                  <textarea
                    value={q.question}
                    maxLength={600}
                    onChange={(e) => update(i, { question: e.target.value })}
                  />
                </label>
                {q.choices.map((v, j) => (
                  <div className="work-answer" key={j}>
                    <label>
                      <input
                        type="radio"
                        name={"answer" + i}
                        checked={q.answer === "ABCD"[j]}
                        onChange={() => update(i, { answer: "ABCD"[j] })}
                      />
                      {"ABCD"[j]}
                    </label>
                    <input
                      aria-label={"Choix " + "ABCD"[j]}
                      value={v}
                      maxLength={240}
                      onChange={(e) =>
                        update(i, {
                          choices: q.choices.map((o, k) =>
                            j === k ? e.target.value : o,
                          ),
                        })
                      }
                    />
                  </div>
                ))}
                <label>
                  Indice pour l’élève
                  <input
                    maxLength={350}
                    value={q.hint}
                    onChange={(e) => update(i, { hint: e.target.value })}
                  />
                </label>
                <label>
                  Justification pour le professeur
                  <textarea
                    maxLength={600}
                    value={q.why}
                    onChange={(e) => update(i, { why: e.target.value })}
                  />
                </label>
              </details>
            ))}
            <button
              className="accent"
              onClick={() =>
                void run("Enregistrement…", async () => {
                  const id =
                    saved ||
                    (
                      await salon(nonce, "savePack", {
                        theme,
                        level,
                        questions: rows,
                      })
                    ).id;
                  save(id);
                  select(id);
                })
              }
            >
              {saved ? "Utiliser cette série" : "Valider et préparer la séance"}
            </button>
          </>
        )}
      </fieldset>
      {busy && <p role="status">{busy}</p>}
      {error && <p role="alert">{error}</p>}
    </section>
  );
}
