const { chromium, request } = require("@playwright/test"),
  assert = require("node:assert/strict");
const url = "http://127.0.0.1:19832/mission-energie/";
(async () => {
  const api = await request.newContext();
  const call = async (id, op, data = {}, status = 200) => {
    const res = await api.post(url + "?api=sessions", {
      headers: { "X-Fake": String(id), "X-WP-Nonce": "abc" },
      data: { op, ...data },
    });
    assert.equal(
      res.status(),
      status,
      op + " " + (await res.text()).slice(0, 100),
    );
    return res.json();
  };
  const room = {
    classId: 10,
    theme: "Numérique",
    difficulty: "Avancé",
    members: [2, 3],
  };
  await call(2, "create", room, 403);
  await call(1, "create", room);
  await call(1, "create", {
    ...room,
    theme: "Énergie",
    difficulty: "Découverte",
    members: [2],
  });
  await call(3, "join", { id: 2 }, 403);
  const q = await call(2, "join", { id: 1 });
  assert.notDeepEqual(
    q.questions,
    (await call(2, "join", { id: 2 })).questions,
  );
  assert.equal(q.questions.length, 5);
  const b = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH,
    args: ["--enable-unsafe-swiftshader"],
  });
  try {
    const admin = await b.newPage({ extraHTTPHeaders: { "X-Fake": "1" } });
    await admin.goto(url + "#salons");
    await admin.locator("select").first().selectOption("10");
    await admin.getByText("Ouvrir le salon").click();
    await admin.getByText("#3 · STI2D").waitFor({ timeout: 8000 });
    await admin.getByText("Inscriptions").first().click();
    await admin.locator("input[type=checkbox]").first().uncheck();
    await admin.getByText("Enregistrer", { exact: true }).click();
    await admin.getByText("Créer un salon").waitFor();
    admin.once("dialog", (d) => d.accept());
    await admin.getByText("Terminer").first().click();
    await admin.getByText("#3 · STI2D").waitFor({ state: "detached" });
    await admin.close();
    const errors = [];
    const enter = async (id) => {
      const p = await b.newPage({
        extraHTTPHeaders: { "X-Fake": String(id) },
        viewport: { width: 800, height: 580 },
      });
      p.on("pageerror", (e) => errors.push(e.message));
      await p.goto(url + "#salons");
      if (id === 2) {
        await p.getByText("Iris").click();
        await p.getByText("✓ Iris").waitFor();
      }
      await p.getByText("Rejoindre").last().click();
      await p.getByText("Entrer dans le hall").click();
      return p;
    };
    const a = await enter(2),
      c = await enter(3);
    await a
      .locator(".bo-roster")
      .getByText(/Benoît/)
      .waitFor();
    await c.locator(".bo-roster").getByText(/Alice/).waitFor();
    const pulse = () => call(1, "pulse", { id: 1, x: 0, y: 4, z: 2, scene: 1 });
    const find = async () =>
      (await pulse()).players.find((p) => p.nick === "Alice");
    const before = await find();
    assert.equal(before.avatar, 4);
    await a.keyboard.down("ArrowUp");
    await a.waitForTimeout(3300);
    await a.keyboard.up("ArrowUp");
    assert.notEqual((await find()).z, before.z);
    await call(2, "answer", { id: 1, step: 0, answer: "lamp" });
    assert.equal((await call(3, "join", { id: 1 })).stage, 0);
    assert.equal((await call(2, "join", { id: 2 })).stage, 0);
    await call(1, "edit", { id: 1, ...room, members: [2] });
    await call(3, "join", { id: 1 }, 403);
    await call(1, "close", { id: 1 });
    await call(2, "join", { id: 1 }, 403);
    assert.deepEqual(errors, []);
    console.log(
      "PASS deux navigateurs, déplacement, avatar, groupes, questions, progression, retrait et clôture",
    );
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e.message.slice(0, 400), e.stack.split("\n").slice(-3));
  process.exitCode = 1;
});
