const { test, expect } = require("@playwright/test");
const api = process.env.SAADRENT_TEST_API_URL;
const path = require("path");
const captures = path.resolve(__dirname, "../../docs/design/verification");
async function capture(page, name) {
  await expect(page.locator(".loading-line")).toHaveCount(0);
  await page
    .locator("img")
    .evaluateAll((images) =>
      images.forEach((image) => (image.loading = "eager")),
    );
  await page.evaluate(() =>
    Promise.all(
      Array.from(document.images).map((i) => i.decode().catch(() => {})),
    ),
  );
  await page.screenshot({ path: path.join(captures, name), fullPage: true });
}

test("home, real catalog filters, sorting, empty state, images and error recovery", async ({
  page,
}) => {
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: "La route vous appartient." }),
  ).toBeVisible();
  await expect(page.locator(".vehicle-listing")).toHaveCount(3);
  await capture(page, "home.png");
  await page.screenshot({ path: path.join(captures, "home-viewport.png") });
  await page.getByRole("button", { name: "Trouver ma voiture" }).click();
  await expect(page.locator(".vehicle-listing")).toHaveCount(7);
  await page.getByLabel("Recherche marque/modèle").fill("Renault");
  await expect(page.locator(".vehicle-listing")).toHaveCount(1);
  await expect(
    page.getByRole("heading", { name: "Renault Clio", exact: true }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Réinitialiser" }).click();
  await page
    .getByRole("combobox", { name: "Catégorie", exact: true })
    .selectOption("suv");
  await expect(page.locator(".vehicle-listing")).toHaveCount(2);
  await page.getByLabel("Budget maximum (DH)").fill("700");
  await expect(page.locator(".vehicle-listing")).toHaveCount(1);
  await expect(
    page.getByRole("heading", { name: "Hyundai Tucson" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Réinitialiser" }).click();
  await expect(page.locator(".vehicle-listing")).toHaveCount(7);
  await page.getByLabel("Trier par").selectOption("price-up");
  await expect(page.locator(".vehicle-listing h3").first()).toHaveText(
    "Dacia Logan",
  );
  await capture(page, "catalog.png");
  await page.getByLabel("Recherche marque/modèle").fill("no-matching-vehicle");
  await expect(
    page.getByRole("heading", { name: "Aucun véhicule ne correspond." }),
  ).toBeVisible();
  await page.route("**/api/cars*", (route) =>
    route.fulfill({
      status: 503,
      contentType: "application/json",
      body: JSON.stringify({ message: "Catalogue indisponible" }),
    }),
  );
  await page.getByRole("button", { name: "Effacer les filtres" }).click();
  await expect(page.getByRole("alert")).toContainText("Catalogue indisponible");
  await page.unroute("**/api/cars*");
  await page.getByRole("button", { name: "Réessayer" }).click();
  await expect(page.locator(".vehicle-listing")).toHaveCount(7);
  expect(errors).toEqual([]);
});

test("booking survives authentication, creates real reservation, updates availability, dashboard and cancellation", async ({
  page,
  request,
}) => {
  await page.goto("/cars/4");
  await expect(
    page.getByRole("heading", { name: "Renault Clio", exact: true }),
  ).toBeVisible();
  const start = new Date();
  start.setDate(start.getDate() + 5);
  const end = new Date(start);
  end.setDate(end.getDate() + 3);
  await page
    .getByLabel("Départ", { exact: true })
    .fill(start.toISOString().slice(0, 10));
  await page
    .getByLabel("Retour", { exact: true })
    .fill(end.toISOString().slice(0, 10));
  await expect(page.locator(".summary-total")).toContainText("750 DH");
  await page.getByRole("heading", { name: "Votre prochaine escapade" }).click();
  await capture(page, "booking.png");
  await page.getByRole("button", { name: "Confirmer la réservation" }).click();
  await expect(page).toHaveURL(/\/login$/);
  await page.getByLabel("Email", { exact: true }).fill("wrong@example.test");
  await page.getByLabel("Mot de passe", { exact: true }).fill("incorrect");
  await page.getByRole("button", { name: "Se connecter" }).click();
  await expect(page.getByRole("alert")).toContainText("incorrect");
  await page.getByRole("link", { name: "S’inscrire", exact: true }).click();
  await page.getByLabel("Nom complet").fill("SaadRent QA");
  const customerEmail = `qa-${Date.now()}@example.test`;
  await page.getByLabel("Email", { exact: true }).fill(customerEmail);
  await page.getByLabel("Mot de passe", { exact: true }).fill("QaTest123!");
  await page.getByRole("button", { name: "Créer mon compte" }).click();
  await expect(page).toHaveURL(/\/cars\/4$/);
  await expect(page.getByLabel("Départ", { exact: true })).toHaveValue(
    start.toISOString().slice(0, 10),
  );
  await page.evaluate(() =>
    localStorage.setItem("token", "expired-test-token"),
  );
  await page.getByRole("button", { name: "Confirmer la réservation" }).click();
  await expect(page).toHaveURL(/\/login\?returnTo=/);
  await page.getByLabel("Email", { exact: true }).fill(customerEmail);
  await page.getByLabel("Mot de passe", { exact: true }).fill("QaTest123!");
  await page.getByRole("button", { name: "Se connecter" }).click();
  await expect(page).toHaveURL(/\/cars\/4$/);
  await expect(page.getByLabel("Départ", { exact: true })).toHaveValue(
    start.toISOString().slice(0, 10),
  );
  await page.getByRole("button", { name: "Confirmer la réservation" }).click();
  await expect(
    page.getByRole("heading", { name: "Réservation créée." }),
  ).toBeVisible();
  const car = await request.get(`${api}/cars/4`);
  expect((await car.json()).status).toBe("rented");
  await page
    .getByRole("link", { name: "Mes réservations", exact: true })
    .first()
    .click();
  await expect(page.locator(".reservation-row")).toHaveCount(1);
  await expect(page.locator(".reservation-row")).toContainText("En attente");
  await page
    .getByRole("link", { name: "Mon espace", exact: true })
    .first()
    .click();
  await expect(page.locator(".profile-list")).toContainText("SaadRent QA");
  await expect(page.locator(".reservation-row")).toHaveCount(1);
  await capture(page, "account.png");
  await page.goto("/reservations");
  page.once("dialog", (dialog) => dialog.accept());
  await page.getByRole("button", { name: "Annuler", exact: true }).click();
  await expect(page.locator(".reservation-row")).toContainText("Annulée");
  expect((await (await request.get(`${api}/cars/4`)).json()).status).toBe(
    "available",
  );
});

test("admin real CRUD, confirmation, authorization and mobile layouts", async ({
  page,
  request,
}) => {
  test.setTimeout(120000);
  await page.goto("/admin");
  await expect(page).toHaveURL(/\/$/);
  await page.goto("/login");
  await page.getByLabel("Email", { exact: true }).fill("admin@carrental.com");
  await page
    .getByLabel("Mot de passe", { exact: true })
    .fill(process.env.SAADRENT_DEMO_PASSWORD);
  await page.getByRole("button", { name: "Se connecter" }).click();
  await expect(page).toHaveURL(/\/dashboard$/);
  await page.getByRole("link", { name: "Administration" }).click();
  await expect(
    page.getByRole("heading", { name: "Gestion SaadRent" }),
  ).toBeVisible();
  await expect(page.locator(".sr-kpi")).toHaveCount(4);
  await capture(page, "admin.png");
  await page
    .getByRole("button", { name: "Ajouter un véhicule", exact: true })
    .click();
  await expect(page.getByLabel("Marque", { exact: true })).toBeVisible();
  await page.getByLabel("Marque", { exact: true }).fill("QA");
  await page.getByLabel("Modèle", { exact: true }).fill("Integration");
  await page
    .getByLabel("Immatriculation", { exact: true })
    .fill(`QA-${Date.now()}`);
  await page.getByLabel("Prix / jour (DH)", { exact: true }).fill("425");
  await page.getByRole("button", { name: "Créer", exact: true }).click();
  let row = page.getByRole("row").filter({ hasText: "QA Integration" });
  await expect(row).toBeVisible();
  await row.getByRole("button", { name: "Modifier", exact: true }).click();
  await page.getByLabel("Prix / jour (DH)", { exact: true }).fill("450");
  await page
    .locator("form")
    .getByRole("button", { name: "Modifier", exact: true })
    .click();
  await expect(row).toContainText("450");
  const auth = await request.post(`${api}/login`, {
    data: {
      email: "admin@carrental.com",
      password: process.env.SAADRENT_DEMO_PASSWORD,
    },
  });
  const headers = { Authorization: `Bearer ${(await auth.json()).token}` };
  const all = await (await request.get(`${api}/cars`)).json();
  const qaCar = all.find((c) => c.brand === "QA");
  const start = new Date();
  start.setDate(start.getDate() + 10);
  const end = new Date(start);
  end.setDate(end.getDate() + 2);
  const reservation = await request.post(`${api}/reservations`, {
    headers,
    data: {
      car_id: qaCar.id,
      start_date: start.toISOString().slice(0, 10),
      end_date: end.toISOString().slice(0, 10),
    },
  });
  expect(reservation.status()).toBe(201);
  const bookingId = (await reservation.json()).id;
  await page.getByRole("button", { name: "Réservations", exact: true }).click();
  await page.reload();
  await page.getByRole("button", { name: "Réservations", exact: true }).click();
  row = page.getByRole("row").filter({ hasText: "QA Integration" });
  await row.getByRole("button", { name: "Confirmer", exact: true }).click();
  await expect(row).toContainText("Confirmée");
  await request.put(`${api}/reservations/${bookingId}/cancel`, { headers });
  await page.getByRole("button", { name: "Véhicules", exact: true }).click();
  row = page.getByRole("row").filter({ hasText: "QA Integration" });
  page.once("dialog", (d) => d.accept());
  await row.getByRole("button", { name: "Supprimer", exact: true }).click();
  await expect(row).toHaveCount(0);
  await page.setViewportSize({ width: 390, height: 844 });
  for (const route of [
    "/",
    "/cars",
    "/cars/4",
    "/dashboard",
    "/reservations",
    "/admin",
    "/login",
    "/register",
  ]) {
    await page.goto(route);
    await expect(page.locator("main")).toBeVisible();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth + 1,
      ),
      `overflow on ${route}`,
    ).toBeTruthy();
    await capture(page, `mobile-${route.replace(/\//g, "-") || "home"}.png`);
  }
  await page.goto("/");
  await page.getByRole("button", { name: "Menu" }).click();
  await expect(
    page.getByRole("link", { name: "Administration", exact: true }),
  ).toBeVisible();
});
