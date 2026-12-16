const { chromium, request } = require("@playwright/test");
const assert = require("node:assert/strict");
const url = "http://127.0.0.1:19832/mission-energie/";
(async () => {
  const api = await request.newContext();
  const call = (id, won, data, nonce = "abc") =>
    api.fetch(url + "?api=blackout", {
      method: data ? "POST" : "GET",
      headers: {
        "X-Fake": String(id),
        "X-WP-Nonce": nonce,
        ...(won ? { "X-Win": "1" } : {}),
      },
      data,
    });
  assert.equal((await call(3, false)).status(), 403);
  assert.equal((await call(1, false)).status(), 200);
  assert.equal((await call(3, true, { step: 2, answer: "B" })).status(), 409);
  assert.equal(
    (await call(3, true, { step: 0, answer: "lamp" }, "bad")).status(),
    403,
  );
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH,
    args: ["--enable-unsafe-swiftshader"],
  });
  const p = await browser.newPage({
    viewport: { width: 840, height: 550 },
    extraHTTPHeaders: { "X-Fake": "3", "X-Win": "1" },
  });
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("console", (m) => {
    if (m.type() === "error") console.log(m.text().slice(0, 100));
  });
  p.setDefaultTimeout(25000);
  const see = (t) => p.getByText(t).first().waitFor();
  const click = (t) => p.getByText(t).first().click();
  const travel = async (t) => {
    await p.keyboard.down("ArrowUp");
    await see(t);
    await p.keyboard.up("ArrowUp");
  };
  const shot = async (n) => {
    if (process.env.BO_SHOTS)
      await p.screenshot({ path: process.env.BO_SHOTS + n + ".png" });
  };
  try {
    await p.goto(url);
    await click("Mission 2 · Blackout");
    await click("Entrer dans le hall");
    await p.waitForTimeout(1400);
    await shot("hall");
    await travel("E · Ramasser");
    await p.keyboard.press("e");
    await see("Lampe allumée");
    await p.keyboard.press("f");
    await see("Lampe éteinte");
    await p.reload();
    await click("Reprendre · 1/3");
    await p.waitForTimeout(1000);
    await travel("Escalier de service");
    await shot("stairs");
    await travel("E · Rétablir");
    await shot("cave");
    await p.keyboard.press("e");
    await click("A · 3 en parallèle");
    await see("Réponse incorrecte");
    await click("C · 3 en série");
    await see("OBJECTIFS · 2/3");
    await p.keyboard.press("r");
    await p.waitForTimeout(1200);
    await travel("Tunnel de liaison");
    await shot("tunnel");
    await travel("Clairière du relais");
    await shot("forest");
    await travel("E · Activer");
    await p.keyboard.press("e");
    await click("B · 6 h");
    await see("Signal reçu");
    await p.reload();
    await see("Rejouer le chapitre");
    assert.equal((await (await call(3, true)).json()).stage, 3);
    assert.equal((await (await call(1, false)).json()).stage, 0);
    assert.deepEqual(errors, []);
    console.log(
      "PASS Blackout accès, lampe, reprise, escalier, QCM, tunnel, forêt, victoire et isolation",
    );
  } catch (e) {
    console.error((await p.locator("body").innerText()).slice(0, 400), errors);
    throw e;
  } finally {
    await browser.close();
    await api.dispose();
  }
})().catch((e) => {
  console.error(e.message.slice(0, 500));
  process.exitCode = 1;
});
