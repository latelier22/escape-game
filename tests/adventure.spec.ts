import { test, expect } from "@playwright/test";
test("validation serveur, protection CSRF et sauvegarde", async ({
  request,
}) => {
  const session = await request.get("api");
  expect(session.ok()).toBeTruthy();
  const { csrf } = await session.json();
  const forbidden = await request.post("api", {
    data: { id: "dns", answer: "DNS" },
  });
  expect(forbidden.status()).toBe(403);
  const wrong = await request.post("api", {
    headers: { "X-CSRF-Token": csrf },
    data: { id: "dns", answer: "HTTP" },
  });
  expect((await wrong.json()).correct).toBe(false);
  await new Promise((resolve) => setTimeout(resolve, 650));
  const correct = await request.post("api", {
    headers: { "X-CSRF-Token": csrf },
    data: { id: "dns", answer: " DNS " },
  });
  expect((await correct.json()).correct).toBe(true);
  const saved = await request.get("api");
  expect((await saved.json()).solved).toContain("dns");
  const config = await request.get("mission.json");
  expect(JSON.stringify(await config.json())).not.toContain('"answer"');
});
test("accueil et inventaire au clavier", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("./");
  await expect(
    page.getByRole("heading", { name: /Le réseau perdu/ }),
  ).toBeVisible();
  await page.getByRole("button", { name: /Commencer/ }).click();
  await expect(page.locator("canvas")).toBeVisible();
  await expect(page.locator(".object-label")).toHaveCount(3);
  await page.waitForTimeout(1000);
  await expect(page.locator(".scene-error")).toHaveCount(0);
  expect(errors).toEqual([]);
  const exitX = () => page.locator(".exit-label").evaluate(el=>el.getBoundingClientRect().x);
  const initial = await exitX();
  await page.mouse.move(400,340);
  await page.mouse.down();
  await page.mouse.move(570,340,{steps:3});
  await page.mouse.up();
  await expect.poll(async()=>Math.abs(await exitX()-initial)).toBeGreaterThan(15);
  await page.keyboard.press("KeyI");
  await expect(page.getByRole("dialog", { name: "Inventaire" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
});
test("les trois salles suivantes sont verrouillées au départ", async ({
  page,
}) => {
  await page.goto("./");
  await expect(page.locator("[aria-pressed]:disabled")).toHaveCount(3);
  await expect(
    page.getByRole("button", { name: /ATELIER HTML/ }),
  ).toBeDisabled();
  await page.reload();
  await expect(page.locator("[aria-pressed=true]")).toContainText(
    "Laboratoire SNT",
  );
});
