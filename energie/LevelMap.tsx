import { names } from "./lab";
import { stations } from "./questions";
import "./levelmap.css";

export const stops = [
  ["Hall · Lampe", 0, -4],
  ["Escalier", 1, 3],
  ["Tableau électrique", 1, 16],
  ["Tunnel", 2, 23],
  ["Relais forestier", 2, 49],
  ["Bois · Badge", 3, 5],
  ["Pont", 4, 10.5],
  ["Centrale", 4, 20.8],
  ["Cabine · Ascenseur", 4, 26],
  ["Étage · Turbines", 5, 26],
  ["Pupitre final", 5, 35],
] as const;
export type Stop = (typeof stops)[number];

export function LevelMap({
  salons,
  rooms,
  play,
  night,
  close,
}: {
  salons: () => void;
  rooms: number[][];
  play: (room: number, target?: number | "door" | "challenges") => void;
  night: (stop: Stop) => void;
  close: () => void;
}) {
  return (
    <main className="levels">
      <div className="lv-wrap">
        <div className="lv-head">
          <small>ADMIN0 · ESPACE DE TEST</small>
          <button onClick={salons}>Salons de classe</button>
          <button onClick={close}>Retour à l’accueil</button>
        </div>
        <h1>Carte des niveaux</h1>
        <p>
          Choisissez un départ. Les prérequis sont simulés. Réponses, portes et
          scores de test ne sont pas sauvegardés.
        </p>
        <div className="lv-grid">
          <section>
            <h2>01 · Mission Énergie</h2>
            {rooms.map((row, i) => (
              <article key={i}>
                <div className="lv-head">
                  <button className="lv-link" onClick={() => play(i)}>
                    {i + 1} · {names[i]} →
                  </button>
                  <button onClick={() => play(i, "door")}>Porte ouverte</button>
                </div>
                <div className="lv-q">
                  {row.map((q, j) => (
                    <button
                      key={q}
                      title={
                        stations[j].title +
                        " — " +
                        stations[j].questions[(q - 1) % 4].text
                      }
                      onClick={() => play(i, q)}
                    >
                      Q{String(q).padStart(2, "0")}
                    </button>
                  ))}
                </div>
              </article>
            ))}
            <article>
              <button className="lv-link" onClick={() => play(4)}>
                5 · Cœur du complexe · Porte secrète →
              </button>
              <button className="lv-link" onClick={() => play(4, "challenges")}>
                6 · Défis et épreuve finale →
              </button>
            </article>
          </section>
          <section>
            <h2>02 · Blackout</h2>
            {["Le relais", "Le barrage"].map((name, i) => (
              <article key={name}>
                <small>
                  CHAPITRE {i + 1} · {name}
                </small>
                {stops.map(
                  (stop, j) =>
                    Number(stop[1] >= 3) === i && (
                      <button
                        className="lv-stop"
                        key={j}
                        onClick={() => night(stop)}
                      >
                        <span>{String(j + 1).padStart(2, "0")}</span>
                        {stop[0]} <b>→</b>
                      </button>
                    ),
                )}
              </article>
            ))}
          </section>
        </div>
      </div>
    </main>
  );
}
