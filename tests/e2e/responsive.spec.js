const { test, expect } = require("@playwright/test");
const path = require("path");
test("tablet, laptop, authentication and approved home copy", async ({
  page,
}) => {
  test.setTimeout(90000);
  for (const width of [768, 1280]) {
    await page.setViewportSize({ width, height: 1024 });
    for (const route of ["/", "/cars", "/cars/4", "/login"]) {
      await page.goto(route);
      await expect(page.locator(".loading-line")).toHaveCount(0);
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth + 1,
        ),
        `${width}px ${route}`,
      ).toBeTruthy();
    }
  }
  await page.setViewportSize({ width: 1488, height: 1056 });
  await page.goto("/login");
  await page.locator(".auth-image img").evaluate((i) => i.decode());
  await page.screenshot({
    path: path.resolve(__dirname, "../../docs/design/verification/auth.png"),
    fullPage: true,
  });
  await page.goto("/");
  await expect(page.locator(".hero h1")).toHaveText(
    "La route vous appartient.",
  );
  await expect(page.locator(".hero-copy > p")).toHaveText(
    "Une citadine pour le quotidien. Un SUV pour l’évasion. Trouvez la voiture qui accompagne vos envies.",
  );
  await expect(page.locator(".search-band > button")).toHaveText(
    "Trouver ma voiture",
  );
  await expect(page.locator(".trust-strip")).toContainText("Prix en DH");
  await expect(page.locator(".trust-strip")).toContainText(
    "Disponibilité en temps réel",
  );
  await expect(page.locator(".trust-strip")).toContainText(
    "Réservation en ligne",
  );
});
