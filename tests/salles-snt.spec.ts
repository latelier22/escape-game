import { test, expect } from "@playwright/test";

test("atelier, inventaire commun et reprise de la session", async ({
  page,
}) => {
  await page.goto("./");
  const start = page.getByRole("button", { name: /Commencer/ });
  await expect(start).toBeEnabled();
  const web = page.getByRole("button", { name: /ATELIER HTML/ });
  await expect(web).toBeDisabled();
  const api = new URL("api", page.url()).href;
  const { csrf } = await (await page.request.get(api)).json();
  for (const [id, answer] of [
    ["energie", "460"],
    ["dns", "dns"],
    ["ip", "32"],
    ["web-title", "<h1>"],
  ]) {
    const result = await page.request.post(api, {
      headers: { "X-CSRF-Token": csrf },
      data: { id, answer },
    });
    expect((await result.json()).correct).toBe(true);
    await page.waitForTimeout(650);
  }
  await page.reload();
  await expect(web).toHaveAttribute("aria-pressed", "true");
  await expect(
    page.getByRole("button", { name: /BASE SOUS-MARINE/ }),
  ).toBeDisabled();
  await start.click();
  await expect(page.locator(".progress-text")).toContainText("1 / 5");
  await expect(page.locator(".object-label")).toHaveCount(1);
  await page.keyboard.press("i");
  await expect(page.locator(".inventory-item")).toHaveCount(4);
  await page.getByRole("button", { name: "Changer de salle" }).click();
  await page.getByRole("button", { name: /Laboratoire SNT/ }).click();
  await start.click();
  await expect(page.locator(".progress-text")).toContainText("3 / 3");
});

test("déplacement, collision au terminal et interaction", async ({ page }) => {
  await page.goto("./");
  await page.getByRole("button", { name: /Commencer/ }).click();
  await expect(page.locator(".object-label")).toHaveCount(3);
  await page.keyboard.down("ArrowUp");
  try {
    await expect(page.locator(".interact")).toContainText("Terminal réseau", {
      timeout: 15000,
    });
    // Sans collision le joueur dépasserait le terminal et perdrait le focus.
    await page.waitForTimeout(2200);
    await expect(page.locator(".interact")).toContainText("Terminal réseau");
  } finally {
    await page.keyboard.up("ArrowUp");
  }
  await page.keyboard.press("e");
  await expect(page.getByRole("dialog")).toContainText("Retrouver le serveur");
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
});
