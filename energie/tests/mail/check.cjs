const { chromium, request } = require("@playwright/test"),
  assert = require("node:assert/strict");
const url = "http://127.0.0.1:19832/mission-energie/";
(async () => {
  let b = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH,
    args: ["--enable-unsafe-swiftshader"],
  });
  const pages = [];
  try {
    const api = await request.newContext();
    async function call(id, path = "", data, nonce = "abc") {
      return api.fetch(url + "?api=messages" + path, {
        method: data ? "POST" : "GET",
        headers: { "X-Fake": String(id), "X-WP-Nonce": nonce },
        data,
      });
    }
    assert.equal((await call(4)).status(), 403);
    assert.equal((await call(2, "&student=3", { body: "Non" })).status(), 403);
    assert.equal((await call(2, "", { body: "Non" }, "none")).status(), 403);
    assert.equal((await call(1, "", { body: "Non" })).status(), 400);
    assert.equal((await call(1, "&student=4", { body: "Non" })).status(), 403);
    assert.equal((await call(2, "", { body: "   " })).status(), 400);
    assert.equal((await call(2, "", { body: "a".repeat(2001) })).status(), 400);
    const open = async (id) => {
      const p = await b.newPage({
        extraHTTPHeaders: { "X-Fake": String(id) },
        viewport: { width: 980, height: 660 },
      });
      pages.push(p);
      p.setDefaultTimeout(7500);
      p.on("pageerror", (e) => console.log("JS error", e.message));
      await p.goto(url);
      await p.locator(".mail-trigger").click();
      return p;
    };
    const send = async (p, body) => {
      await p.locator("textarea").fill(body);
      await p.getByRole("button", { name: "Envoyer →" }).click();
      await p
        .locator(".mail-history article")
        .filter({ hasText: body })
        .waitFor();
    };
    let pupil = await open(2);
    await send(pupil, "Bonjour, question sur le pack.");
    await pupil.close();
    let other = await call(3, "&thread=1&contacts=1");
    let json = await other.json();
    assert.equal(json.messages.length, 0);
    assert(!json.contacts);
    assert.equal((await call(3, "", { seen: 1 })).status(), 404);
    const admin = await open(1);
    await admin.getByText("Non lu").waitFor();
    await admin
      .locator(".mail-directory button")
      .filter({ hasText: "Alice" })
      .click();
    await admin.getByText("Bonjour, question sur le pack.").waitFor();
    await send(admin, "Regarde le formulaire.");
    await admin.locator("input[type=search]").fill("benoit");
    await admin
      .locator(".mail-directory button")
      .filter({ hasText: "Benoît" })
      .click();
    await send(admin, "Nouveau fil pour Benoît");
    assert.equal(
      (await call(2, "&broadcast=1", { body: "test", confirm: 2 })).status(),
      403,
    );
    assert.equal(
      (await call(1, "&broadcast=1", { body: "test", confirm: 3 })).status(),
      409,
    );
    await admin.locator(".broadcast").click();
    await admin.locator("textarea").fill("Annonce fictive");
    admin.once("dialog", (d) => d.dismiss());
    await admin.getByText("Envoyer à tous", { exact: true }).click();
    assert.equal(
      (await (await call(3, "&thread=1")).json()).messages.length,
      1,
    );
    admin.once("dialog", (d) => d.accept());
    await admin.getByText("Envoyer à tous", { exact: true }).click();
    await admin.getByText("Message envoyé à 2 élèves.").waitFor();
    assert.equal(
      (await (await call(3, "&thread=1")).json()).messages.at(-1).body,
      "Annonce fictive",
    );
    await admin.keyboard.press("Escape");
    await admin.getByText("Tester la salle des défis →").click();
    await admin.locator(".hud .challenge-launch").click();
    await admin.locator(".challenges button:enabled", { hasText: "+ Créer un défi" }).waitFor();
    await admin.keyboard.press("Escape");
    await admin.getByText("Quitter le test").click();
    await admin.getByText("PARCOURS · 0/24").waitFor();
    await admin.close();
    pupil = await open(2);
    await pupil.getByText("Regarde le formulaire.").waitFor();
    assert.equal(await pupil.locator("article").count(), 3);
    assert.equal(await pupil.locator(".mail-directory").count(), 0);
    await pupil.keyboard.press("Escape");
    await pupil.locator(".splash .primary").click();
    await pupil
      .locator(".tag")
      .first()
      .waitFor({ state: "attached", timeout: 16000 });
    await pupil.locator(".mail-trigger").click();
    await pupil.locator("textarea").pressSequentially("aide ici");
    assert.equal(await pupil.locator(".shade").count(), 0);
    await pupil.keyboard.press("Escape");
    await pupil.keyboard.press("i");
    await pupil.locator(".shade").waitFor();
    await pupil
      .locator(".dialog .list")
      .first()
      .locator("button")
      .first()
      .click();
    await pupil.locator(".options button").first().click();
    await pupil.locator(".mail-help").click();
    await pupil.locator("textarea").fill("Question sur le poste 1");
    await pupil.keyboard.press("Escape");
    assert.equal(
      await pupil
        .locator(".options button")
        .first()
        .getAttribute("aria-pressed"),
      "true",
    );
    await pupil.close();
    const quizCall = (user, op, won = true) =>
      api.post(url + "?api=challenges", {
        headers: {
          "X-Fake": String(user),
          "X-WP-Nonce": "abc",
          ...(won ? { "X-Win": "1" } : {}),
        },
        data: op,
      });
    assert.equal((await quizCall(2, { op: "list" }, false)).status(), 403);
    const page = await b.newPage({
      extraHTTPHeaders: { "X-Fake": "2", "X-Win": "1" },
      viewport: { width: 980, height: 660 },
      permissions: ["clipboard-read", "clipboard-write"],
    });
    page.setDefaultTimeout(15000);
    await page.goto(url);
    await page.getByText("Accéder aux défis des gagnants →").click();
    await page.getByText("+ Créer un défi").click();
    await page.getByLabel("Thème du QCM").fill("Astronomie");
    await page.getByText("Copier le prompt pour l’IA").click();
    await page.getByText("✓ Consigne copiée").waitFor();
    const prompt = await page.evaluate(() => navigator.clipboard.readText());
    assert(prompt.includes("Astronomie"));
    const file = page.locator("input[type=file]");
    const upload = (buffer) =>
      file.setInputFiles({
        name: "defi.json",
        mimeType: "application/json",
        buffer: Buffer.from(buffer),
      });
    await upload("not json");
    await page.getByText(/JSON illisible/).waitFor();
    await upload(prompt.slice(prompt.indexOf("{")));
    await page.getByText("Mars", { exact: false }).first().waitFor();
    assert.equal(
      (await (await quizCall(3, { op: "list" })).json()).items.length,
      0,
    );
    await page.locator(".challenges .options button").nth(1).click();
    await page.getByText("Voir le corrigé").click();
    await page.getByText("Score · 1/1").waitFor();
    page.once("dialog", (d) => d.accept());
    await page.getByText("Publier mon défi").click();
    await page.getByText(/Défi publié dans/).waitFor();
    await page.getByText("Lancer l’épreuve · 1 question →").click();
    await page.locator(".challenges .options button").nth(1).click();
    await page.getByText("Voir le corrigé").click();
    await page.getByText("Score · 1/1").waitFor();
    await page.getByText("Nouveau tirage").waitFor();
    const entry = (await (await quizCall(3, { op: "list" })).json()).items[0];
    assert(!entry.mine);
    assert.equal(
      (
        await quizCall(3, { op: "submit", id: entry.id, answers: ["B"] })
      ).status(),
      200,
    );
    assert.equal(
      (await quizCall(1, { op: "hide", id: entry.id }, false)).status(),
      200,
    );
    await page.close();
    console.log(
      "PASS annonce à tous, refus, confirmation, victoire, consigne, JSON, brouillon, publication, autre joueur et retrait",
    );
    console.log(
      "PASS rôles, isolation, élève vers admin, réponse, nouveau fil admin, non lus, clavier et retour jeu",
    );
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(
    e.message.slice(0, 320),
    e.stack
      .split("\n")
      .filter((l) => l.includes("mail-test"))
      .join(""),
  );
  process.exitCode = 1;
});
