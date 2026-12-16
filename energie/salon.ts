export type Room = {
  id: number;
  label: string;
  class_id: number;
  theme: string;
  difficulty: string;
  online: number;
  members?: number[];
};
type Contact = { id: number; name: string; group: string; classId: number };
export type Data = {
  packs: { id: number; theme: string; level: string }[];
  rooms: Room[];
  contacts: Contact[];
  courses: Record<string, string[]>;
  avatar: number;
};
export const suits = [
  "#ffb545",
  "#53ddd8",
  "#ef84bf",
  "#96de62",
  "#ad9bff",
  "#e6eef5",
];
export async function salon(nonce: string, op: string, fields: object = {}) {
  const r = await fetch("?api=sessions", {
    method: "POST",
    headers: { "X-WP-Nonce": nonce, "Content-Type": "application/json" },
    body: JSON.stringify({ op, ...fields }),
    cache: "no-store",
  });
  const d = await r.json().catch(() => {
    throw Error("Réponse indisponible. Réessayez avec un extrait plus court.");
  });
  if (!r.ok) throw Error(d.error || "Connexion interrompue.");
  return d;
}
