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
    await admin.close();
    pupil = await open(2);
    await pupil.getByText("Regarde le formulaire.").waitFor();
    assert.equal(await pupil.locator("article").count(), 2);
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
