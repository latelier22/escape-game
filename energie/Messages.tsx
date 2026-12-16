import { useEffect, useRef, useState } from "react";
import "./messages.css";

type Contact = { id: number; name: string; login: string; group: string };
type Message = {
  id: number;
  mine: boolean;
  body: string;
  important: boolean;
  link: string;
  time: string;
};
type Inbox = {
  latest: Record<number, number>;
  unread: number[];
  contacts?: Contact[];
  messages?: Message[];
};
type Props = {
  role: "admin" | "student";
  nonce: string;
  open: boolean;
  toggle: (value: boolean) => void;
};
const normalize = (s: string) =>
  s
    .toLocaleLowerCase("fr")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
const datetime = new Intl.DateTimeFormat("fr-FR", {
  dateStyle: "short",
  timeStyle: "short",
});
export function Messages({ role, nonce, open, toggle }: Props) {
  const admin = role === "admin";
  const modal = useRef<HTMLDialogElement>(null);
  const history = useRef<HTMLDivElement>(null);
  const [contacts, setContacts] = useState<Contact[] | null>(null);
  const [selected, select] = useState(0);
  const [query, search] = useState("");
  const [threads, setThreads] = useState<Record<number, Message[]>>({});
  const [drafts, setDrafts] = useState<Record<number, string>>({});
  const [summary, setSummary] = useState<Inbox>({ unread: [], latest: {} });
  const [sending, sendBusy] = useState(false);
  const [failure, setFailure] = useState("");
  const [network, setNetwork] = useState("");
  const [revision, refresh] = useState(0);
  const contact = contacts?.find((c) => c.id === selected);
  const broadcast = admin && selected === -1;
  const [delivered, setDelivered] = useState(0);
  const inThread = broadcast || !admin || !!contact;
  const draft = drafts[selected] ?? "";
  const messages = threads[selected];
  const peer = broadcast ? "tous les élèves" : admin ? contact?.name : "admin0";
  const recipient = broadcast ? "" : admin ? "&student=" + selected : "";
  const url = "?api=messages" + recipient;
  async function request(
    extra: string,
    payload?: object,
    signal?: AbortSignal,
  ) {
    const res = await fetch(url + extra, {
      method: payload ? "POST" : "GET",
      headers: { "X-WP-Nonce": nonce, "Content-Type": "application/json" },
      cache: "no-store",
      signal,
      body: payload ? JSON.stringify(payload) : undefined,
    });
    const data = await res.json();
    if (!res.ok) throw Error(data.error || "Messagerie indisponible.");
    return data;
  }
  useEffect(() => {
    const el = modal.current!;
    if (open) el.showModal();
    else el.close();
  }, [open]);
  useEffect(() => {
    const controller = new AbortController();
    const signal = controller.signal;
    let timer: number;
    let active = false;
    async function load() {
      if (active || signal.aborted || document.hidden) return;
      active = true;
      clearTimeout(timer);
      try {
        const params =
          (open && inThread && !broadcast ? "&thread=1" : "") +
          (open && admin && !contacts ? "&contacts=1" : "");
        const data: Inbox = await request(params, undefined, signal);
        if (signal.aborted) return;
        if (data.contacts) setContacts(data.contacts);
        if (data.messages) {
          const rows = data.messages;
          setThreads((prev) => ({ ...prev, [selected]: rows }));
          const last = rows.filter((m) => !m.mine).at(-1);
          if (
            last &&
            !document.hidden &&
            modal.current?.open &&
            data.unread.length &&
            (!admin || data.unread.includes(selected))
          ) {
            await request("", { seen: last.id }, signal);
            data.unread = admin
              ? data.unread.filter((id) => id !== selected)
              : [];
          }
        }
        if (!signal.aborted) {
          setSummary(data);
          setNetwork("");
        }
      } catch (e) {
        if (!signal.aborted)
          setNetwork(e instanceof Error ? e.message : "Lecture impossible.");
      } finally {
        active = false;
        if (!signal.aborted)
          timer = window.setTimeout(load, open ? 6500 : 30000);
      }
    }
    void load();
    document.addEventListener("visibilitychange", load);
    return () => {
      controller.abort();
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", load);
    };
  }, [nonce, open, selected, revision, !!contacts, inThread]);
  useEffect(() => {
    const box = history.current;
    if (box && open) box.scrollTop = box.scrollHeight;
  }, [selected, open, messages?.at(-1)?.id]);
  function close() {
    toggle(false);
    setFailure("");
    search("");
    select(0);
    setContacts(null);
  }
  async function send(e: React.FormEvent) {
    e.preventDefault();
    if (!inThread || sending || !draft.trim()) return;
    const size = contacts?.length ?? 0;
    if (
      broadcast &&
      (!size ||
        !window.confirm(
          "Envoyer ce message aux " +
            size +
            " comptes élèves WP0, toutes classes confondues ? Chaque élève recevra une copie privée.",
        ))
    )
      return;
    sendBusy(true);
    setFailure("");
    try {
      const result = await request(broadcast ? "&broadcast=1" : "", {
        body: draft.trim(),
        confirm: broadcast ? size : undefined,
      });
      if (broadcast) setDelivered(result.sent);
      setDrafts((prev) => ({ ...prev, [selected]: "" }));
      refresh((n) => n + 1);
    } catch (e) {
      setFailure(e instanceof Error ? e.message : "Envoi impossible.");
    } finally {
      sendBusy(false);
    }
  }
  const filtered = (contacts ?? [])
    .filter((c) =>
      normalize([c.name, c.login, c.group].join(" ")).includes(
        normalize(query.trim()),
      ),
    )
    .sort(
      (a, b) =>
        Number(summary.unread.includes(b.id)) -
          Number(summary.unread.includes(a.id)) ||
        (summary.latest[b.id] || 0) - (summary.latest[a.id] || 0),
    );
  return (
    <>
      <button className="mail-trigger" onClick={() => toggle(true)}>
        Messages
        {summary.unread.length > 0 && (
          <b aria-label="Conversations non lues">{summary.unread.length}</b>
        )}
      </button>
      <dialog
        ref={modal}
        className={"mail " + (admin ? "teacher" : "")}
        aria-label="Messagerie privée"
        onCancel={(e) => {
          e.preventDefault();
          if (!sending) close();
        }}
        onKeyDown={(e) => e.stopPropagation()}
      >
        <div className="mail-title">
          <div>
            <small>ATELIER WEB · WP0</small>
            <h2>Messages privés</h2>
          </div>
          <button
            disabled={sending}
            aria-label="Fermer les messages"
            onClick={close}
          >
            ×
          </button>
        </div>
        {network && (
          <p role="alert">
            {network}{" "}
            <button onClick={() => refresh((n) => n + 1)}>Réessayer</button>
          </p>
        )}
        <div className={"mail-layout " + (inThread ? "selected" : "")}>
          {admin && (
            <div className="mail-directory">
              <button
                type="button"
                className="broadcast"
                disabled={!contacts?.length || sending}
                aria-pressed={broadcast}
                onClick={() => {
                  select(-1);
                  setFailure("");
                  setDelivered(0);
                }}
              >
                Tous les élèves ({contacts?.length ?? "…"})
              </button>
              <input
                type="search"
                aria-label="Rechercher un élève"
                placeholder="Nom, identifiant ou classe"
                value={query}
                onChange={(e) => search(e.target.value)}
              />
              <div>
                {!contacts ? (
                  <p>Chargement…</p>
                ) : !filtered.length ? (
                  <p>Aucun élève trouvé.</p>
                ) : (
                  filtered.map((c) => (
                    <button
                      key={c.id}
                      disabled={sending}
                      aria-pressed={selected === c.id}
                      onClick={() => {
                        select(c.id);
                        setFailure("");
                      }}
                    >
                      {summary.unread.includes(c.id) && (
                        <span className="mail-new">Non lu</span>
                      )}
                      <b>{c.name}</b>
                      <span>
                        {c.login} {c.group && "· " + c.group}
                      </span>
                    </button>
                  ))
                )}
              </div>
            </div>
          )}
          {inThread ? (
            <div className="mail-thread">
              <div className="mail-peer">
                {admin && (
                  <button
                    disabled={sending}
                    onClick={() => {
                      select(0);
                      setFailure("");
                    }}
                  >
                    ← Élèves
                  </button>
                )}
                <b>{peer}</b>
                {contact && (
                  <span>
                    {" "}
                    · {contact.login} {contact.group}
                  </span>
                )}
              </div>
              <div
                ref={history}
                className="mail-history"
                role="log"
                aria-label="Conversation"
              >
                {broadcast ? (
                  <>
                    <h3>Annonce à tous les élèves</h3>
                    <p>
                      Les {contacts?.length} comptes élèves WP0 recevront ce
                      message, même sans classe associée. La recherche ne limite
                      pas cet envoi. Les réponses restent privées.
                    </p>
                    {delivered > 0 && (
                      <p role="status">Message envoyé à {delivered} élèves.</p>
                    )}
                  </>
                ) : !messages ? (
                  <p>Chargement…</p>
                ) : messages.length === 0 ? (
                  <p>Écrivez votre premier message à {peer}.</p>
                ) : (
                  <>
                    {messages.length === 100 && (
                      <p>Les 100 derniers messages sont affichés.</p>
                    )}
                    {messages.map((m) => (
                      <article key={m.id} className={m.mine ? "mine" : ""}>
                        <div>
                          {m.mine ? "Vous" : peer} ·{" "}
                          <time dateTime={m.time}>
                            {datetime.format(new Date(m.time))}
                          </time>
                        </div>
                        {m.important && <strong>Important</strong>}
                        <p>{m.body}</p>
                        {m.link && (
                          <a
                            href={m.link}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            Ouvrir le lien ↗
                          </a>
                        )}
                      </article>
                    ))}
                  </>
                )}
              </div>
              <form onSubmit={send}>
                <label htmlFor="private-note">Écrire à {peer}</label>
                <textarea
                  id="private-note"
                  maxLength={2000}
                  rows={3}
                  disabled={sending}
                  placeholder="Votre message…"
                  value={draft}
                  onChange={(e) => {
                    setDrafts({ ...drafts, [selected]: e.target.value });
                    setDelivered(0);
                    setFailure("");
                  }}
                />
                {failure && <p role="alert">{failure}</p>}
                <div>
                  <span>{draft.length} / 2 000</span>
                  <button
                    className="primary"
                    disabled={!draft.trim() || sending || !!network}
                  >
                    {sending
                      ? "Envoi…"
                      : broadcast
                        ? "Envoyer à tous"
                        : "Envoyer →"}
                  </button>
                </div>
              </form>
            </div>
          ) : (
            <div className="mail-empty">
              Choisissez un élève pour lui écrire ou lire ses messages.
            </div>
          )}
        </div>
      </dialog>
    </>
  );
}
