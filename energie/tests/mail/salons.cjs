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
    admin.setDefaultTimeout(9000);
    await admin.getByLabel("Thème libre").fill("Géographie");
    await admin.getByLabel("Public et niveau").fill("Sixième");
    await admin.locator("input[type=file]").setInputFiles({name:"fiches.txt",mimeType:"text/plain",buffer:Buffer.from("fiche de géographie")});
    await admin.getByText(/Générer 5/).click();
    await admin.getByText("Relire et corriger").waitFor();
    await admin.locator("details textarea").first().fill("Capitale italienne ?");
    await admin.getByText("Valider et préparer la séance").click();
    await admin.getByText("Utiliser cette série").waitFor();
    await admin.locator(".lv-sessions select").first().selectOption("10");
    await admin.getByText("Ouvrir la séance").click();
    await admin.getByText("#3 · STI2D").waitFor({ timeout: 8000 });
    const custom=await call(2,"join",{id:3})
    assert.equal(custom.questions[0].question,"Capitale italienne ?")
    assert.equal(custom.questions[0].answer,undefined)
    assert.equal(custom.questions[0].why,undefined)
    await call(2,"readPack",{pack:1},403)
    await call(2,"answer",{id:3,step:0,answer:"lamp"})
    await call(2,"answer",{id:3,step:1,answer:"C"},422)
    for(let i=1;i<=5;i++)await call(2,"answer",{id:3,step:i,answer:"A"})
    await admin.getByText("Inscriptions").first().click();
    await admin.locator("input[type=checkbox]").first().uncheck();
    await admin.getByText("Enregistrer", { exact: true }).click();
    await admin.getByText("Préparer la séance").waitFor();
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
