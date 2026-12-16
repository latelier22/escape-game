const { chromium } = require("@playwright/test");
const assert = require("node:assert/strict");
const url = "http://127.0.0.1:19832/mission-energie/";
(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH,
    args: ["--enable-unsafe-swiftshader"],
  });
  try {
    const page = await browser.newPage({
      viewport: { width: 1160, height: 840 },
      extraHTTPHeaders: { "X-Fake": "1" },
    });
    page.setDefaultTimeout(18000);
    const errors = [],
      posts = [];
    page.on("pageerror", (e) => errors.push(e.stack.slice(0, 600), page.url()));
    page.on("request", (r) => {
      if (r.method() === "POST") posts.push(r.url());
    });
    const click = (t) => {
      return page.getByText(t).first().click();
    };
    await page.goto(url + "#carte");
    await page.locator(".lv-grid").waitFor();
    assert.equal(await page.locator(".lv-q button").count(), 24);
    assert.equal(await page.locator(".lv-stop").count(), 11);
    if (process.env.MAP_SHOT)
      await page.screenshot({ path: process.env.MAP_SHOT, fullPage: true });
    await click("Q24");
    await page.locator(".options button").first().click();
    await click("Valider la réponse");
    await page.locator(".success").waitFor();
    await page.locator(".dialog").getByText("Retour à la carte").click();
    await click("Cabine · Ascenseur");
    await click("E · Démarrer");
    await click("D · 30 kJ");
    await page.getByText("Salle des turbines").waitFor();
    await click("TEST · Retour à la carte");
    await click("Pupitre final");
    await click("E · Relancer");
    await click("A · 40 kW");
    await page.getByText("Le barrage reprend vie").waitFor();
    await click("TEST · Retour à la carte");
    await click("Défis et épreuve");
    await page.getByText("Test admin0 · Aucun résultat enregistré").waitFor();
    assert.equal(await page.getByText("+ Créer un défi").count(), 0);
    await page.getByRole("button", { name: "Fermer les défis" }).click();
    for (let i = 0; i < 4; i++) {
      await page.getByText("Porte ouverte").nth(i).click();
      await page.locator(".tag").first().waitFor({ state: "attached" });
      await click("TEST · Retour à la carte");
    }
    await click("Porte secrète");
    await page.getByText("Énergie complète").first().waitFor();
    await click("TEST · Retour à la carte");
    await click("Retour à l’accueil");
    await page.getByText("PARCOURS · 0/24").waitFor();
    assert.equal(
      (await (await page.request.get(url + "?api=blackout&chapter=2")).json())
        .stage,
      0,
    );
    assert.equal(posts.filter((v) => v.includes("preview=1")).length, 3);

    assert.deepEqual(errors, []);
    await page.setExtraHTTPHeaders({ "X-Fake": "2", "X-Win": "1" });
    await page.goto(url + "#carte");
    await page.reload();
    await page.getByText("Accéder aux défis des gagnants →").waitFor();
    assert.equal(await page.locator(".lv-grid,.lv-launch").count(), 0);
    assert.equal(
      (
        await page.request.post(url + "?api=blackout&chapter=2&preview=1", {
          headers: { "X-WP-Nonce": "abc", "X-Fake": "2", "X-Win": "1" },
          data: { step: 4, answer: "D" },
        })
      ).status(),
      403,
    );
    console.log(
      "PASS carte, Q24, ascenseur, turbine, défis, isolation, refus élève",
    );
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e.message.slice(0, 480), e.stack.split("\n").slice(-3));
  process.exitCode = 1;
});
