import { Workshop } from "./Workshop";
import { useState, useEffect } from "react";
import { Blackout } from "./Blackout";
import "./levelmap.css";
import { salon, suits, type Room, type Data } from "./salon";
export function Sessions({
  nonce,
  admin,
  close,
}: {
  nonce: string;
  admin: boolean;
  close: () => void;
}) {
  const [data, set] = useState<Data>(),
    [room, join] = useState<Room>(),
    [error, fail] = useState(""),
    [busy, wait] = useState(false);
  const [pack, selectPack] = useState(0);
  const [group, select] = useState(0),
    [theme, choose] = useState(""),
    [difficulty, level] = useState("Découverte"),
    [ids, mark] = useState<number[]>([]),
    [edit, change] = useState(0),
    [search, filter] = useState("");
  async function refresh(op = "list", fields = {}) {
    wait(true);
    fail("");
    try {
      if (op !== "list") await salon(nonce, op, fields);
      set(await salon(nonce, "list"));
      if (["create", "edit", "close"].includes(op)) {
        select(0);
        mark([]);
        change(0);
        filter("");
      }
    } catch (e) {
      fail(e instanceof Error ? e.message : "Erreur de connexion");
    } finally {
      wait(false);
    }
  }
  useEffect(() => {
    void refresh();
  }, []);
  if (room)
    return (
      <Blackout
        nonce={nonce}
        room={room}
        exit={() => {
          join(undefined);
          void refresh();
        }}
      />
    );
  const contacts = data?.contacts ?? [];
  const classes = new Map(
    contacts.filter((c) => c.classId).map((c) => [c.classId, c.group]),
  );
  return (
    <main className="levels">
      <div className="lv-wrap">
        <div className="lv-head">
          <small>BLACKOUT · MULTIJOUEUR</small>
          <button onClick={close}>Retour à l’accueil</button>
        </div>
        <h1>Séances de classe</h1>
        {admin && data && (
          <Workshop
            nonce={nonce}
            packs={data.packs ?? []}
            select={async (id) => {
              await refresh();
              selectPack(id);
              change(0);
              requestAnimationFrame(() =>
                document
                  .querySelector(".lv-sessions")
                  ?.scrollIntoView({ behavior: "smooth" }),
              );
            }}
          />
        )}
        <p>
          Retrouvez les joueurs de votre chapitre. Vos réponses et vos objectifs
          sont personnels et sauvegardés par salon.
        </p>
        {error && <p role="alert">{error}</p>}
        {data && (
          <div className="lv-grid">
            <section>
              <h2>Mon avatar</h2>
              {["Ambre", "Lagon", "Rose", "Lime", "Iris", "Givre"].map(
                (name, i) => (
                  <button
                    key={i}
                    style={{
                      borderBottom: "5px solid " + suits[i],
                      margin: "3px",
                    }}
                    aria-pressed={i === data.avatar}
                    disabled={busy}
                    onClick={() => refresh("avatar", { avatar: i })}
                  >
                    {i === data.avatar ? "✓ " : ""}
                    {name}
                  </button>
                ),
              )}
              <h2>Séances ouvertes</h2>
              <button disabled={busy} onClick={() => refresh()}>
                Actualiser
              </button>
              {!data.rooms.length && (
                <p>Aucun salon disponible pour le moment.</p>
              )}
              {data.rooms.map((r) => (
                <article key={r.id}>
                  <small>
                    #{r.id} · {r.label}
                  </small>
                  <h3>
                    {r.theme} · {r.difficulty}
                  </h3>
                  <p>
                    {r.online} en ligne{" "}
                    {admin && " · " + r.members?.length + " inscrits"}
                  </p>
                  <button disabled={busy} onClick={() => join(r)}>
                    Rejoindre →
                  </button>
                  {admin && (
                    <>
                      <button
                        onClick={() => {
                          change(r.id);
                          select(r.class_id);
                          mark(r.members ?? []);
                          choose(r.theme);
                          level(r.difficulty);
                          filter("");
                        }}
                      >
                        Inscriptions
                      </button>
                      <button
                        disabled={busy}
                        onClick={() =>
                          confirm(
                            "Fermer ce salon pour tous ses participants ?",
                          ) && refresh("close", { id: r.id })
                        }
                      >
                        Terminer
                      </button>
                    </>
                  )}
                </article>
              ))}
            </section>
            {admin && (
              <section className="lv-sessions">
                <h2>
                  {edit ? "Inscriptions · #" + edit : "Préparer la séance"}
                </h2>
                <label>
                  Classe
                  <select
                    disabled={!!edit}
                    value={group}
                    onChange={(e) => {
                      const n = Number(e.target.value);
                      select(n);
                      mark(
                        contacts
                          .filter((c) => n && c.classId === n)
                          .map((c) => c.id),
                      );
                      filter("");
                    }}
                  >
                    <option value={0}>Choisir…</option>
                    {Array.from(classes, ([id, label]) => (
                      <option key={id} value={id}>
                        {label}
                      </option>
                    ))}
                  </select>
                </label>
                {edit ? (
                  <p>
                    {theme} · {difficulty}
                  </p>
                ) : (
                  <label>
                    Parcours
                    <select
                      value={pack}
                      onChange={(e) => selectPack(Number(e.target.value))}
                    >
                      <option value={0}>Choisir une série validée…</option>
                      {data.packs?.map((p) => (
                        <option value={p.id} key={p.id}>
                          #{p.id} · {p.theme} · {p.level}
                        </option>
                      ))}
                    </select>
                  </label>
                )}
                {group > 0 && (
                  <>
                    <p>{ids.length} élèves sélectionnés</p>
                    <button
                      onClick={() =>
                        mark(
                          contacts
                            .filter((c) => c.classId === group)
                            .map((c) => c.id),
                        )
                      }
                    >
                      Toute la classe
                    </button>
                    <button onClick={() => mark([])}>Désélectionner</button>
                    <label>
                      Recherche
                      <input
                        value={search}
                        placeholder="Nom ou autre classe"
                        onChange={(e) => filter(e.target.value)}
                      />
                    </label>
                    <div style={{ maxHeight: 235, overflow: "auto" }}>
                      {contacts
                        .filter((c) =>
                          search
                            ? (c.name + " " + c.group)
                                .toLowerCase()
                                .includes(search.toLowerCase())
                            : c.classId === group || ids.includes(c.id),
                        )
                        .map((c) => (
                          <label
                            key={c.id}
                            style={{ gridTemplateColumns: "22px 1fr" }}
                          >
                            <input
                              type="checkbox"
                              checked={ids.includes(c.id)}
                              onChange={(e) =>
                                mark(
                                  e.target.checked
                                    ? [...ids, c.id]
                                    : ids.filter((n) => n !== c.id),
                                )
                              }
                            />
                            {c.name} · {c.group}
                          </label>
                        ))}
                    </div>
                    <button
                      disabled={busy || !ids.length || (!edit && !pack)}
                      onClick={() =>
                        refresh(edit ? "edit" : "create", {
                          id: edit,
                          classId: group,
                          pack,

                          members: ids,
                        })
                      }
                    >
                      {edit ? "Enregistrer" : "Ouvrir la séance"}
                    </button>
                    <button
                      onClick={() => {
                        change(0);
                        select(0);
                        mark([]);
                      }}
                    >
                      Annuler
                    </button>
                  </>
                )}
              </section>
            )}
          </div>
        )}
        {busy && <p>Chargement…</p>}
      </div>
    </main>
  );
}
