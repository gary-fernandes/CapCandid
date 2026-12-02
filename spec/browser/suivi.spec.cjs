const {test, expect} = require("@playwright/test");
const {randomUUID} = require("node:crypto");

test("inscription, candidature, débrief et reconnexion", async ({page}) => {
  const email = randomUUID() + "@example.test";
  const password = "Mot de passe pour le test";
  await page.goto("/");
  await page.getByRole("link", {name: "Créer mon compte"}).click();
  await page.getByLabel("Adresse e-mail").fill(email);
  await page.getByLabel("Mot de passe (12 caractères minimum)", {exact:true}).fill(password);
  await page.getByLabel("Confirmer le mot de passe").fill(password);
  await page.getByRole("button", {name:"Créer mon compte"}).click();
  await expect(page.getByRole("heading", {name:"Tableau de bord"})).toBeVisible();

  const week = page.getByRole("region", {name: "Agenda de la semaine"});
  const dates = week.locator("h3 time");
  await expect(dates).toHaveCount(7);
  const monday = await dates.first().getAttribute("datetime");
  expect(new Date(monday).getUTCDay()).toBe(1);
  expect(new Date(await dates.last().getAttribute("datetime")).getUTCDay()).toBe(0);
  await week.getByRole("button", {name:"Semaine suivante"}).click();
  await expect(dates.first()).not.toHaveAttribute("datetime", monday);
  await week.getByRole("button", {name:"Cette semaine"}).click();
  await expect(dates.first()).toHaveAttribute("datetime", monday);

  await page.getByRole("link", {name:"Nouvelle candidature"}).click();
  await page.getByLabel("Entreprise").fill("Studio Iris");
  await page.getByRole("textbox", {name:"Poste", exact:true}).fill("Développeur React");
  await page.getByRole("button", {name:"CDI", exact:true}).click();
  await expect(page.getByRole("complementary")).toContainText("Studio Iris");
  await page.getByRole("button", {name:"Continuer"}).click();
  await page.getByRole("button", {name:"Hybride"}).click();
  await page.getByLabel("Lieu", {exact:true}).fill("Lyon");
  await page.getByRole("button", {name:"Continuer"}).click();
  await page.getByLabel("Notes personnelles").fill("Équipe produit à rencontrer");
  await page.getByRole("button", {name:"Continuer"}).click();
  await page.getByLabel("CV", {exact:true}).setInputFiles({
    name:"cv-iris.pdf", mimeType:"application/pdf", buffer:Buffer.from("%PDF-1.4\n%%EOF")
  });
  await page.getByRole("button", {name:"Précédent"}).click();
  await page.getByRole("button", {name:"Enregistrer"}).click();
  await expect(page.getByText("Équipe produit à rencontrer")).toBeVisible();
  await expect(page.getByText("Lyon", {exact:true})).toBeVisible();
  await page.getByRole("link", {name:"Documents", exact:true}).click();
  await expect(page.getByRole("link", {name:"cv-iris.pdf"})).toBeVisible();
  await page.getByRole("link", {name:"Fiche", exact:true}).click();
  await page.getByRole("link", {name:"Ajouter un entretien"}).click();
  await page.getByLabel("Type d’entretien").fill("Technique");
  await page.getByLabel("Date et heure (Paris)").fill("2025-01-15T10:30");
  await page.getByLabel("Questions posées").fill("Comment organiser les composants ?");
  await page.getByLabel("Date de réponse promise").fill("2025-01-20");
  await page.getByRole("button", {name:"Enregistrer"}).click();
  await expect(page.getByText("Comment organiser les composants ?")).toBeVisible();
  await page.getByRole("link", {name:"Tableau de bord"}).click();
  const relances = page.locator("section.panel").filter({has:page.getByRole("heading", {name:"À relancer"})});
  await relances.getByRole("link", {name:"Studio Iris"}).click();
  await page.getByLabel("Suivi traité le").fill("2025-01-21");
  await page.getByRole("button", {name:"Enregistrer"}).click();
  await page.getByRole("button", {name:"Mon compte"}).click();
  await page.getByRole("button", {name:"Déconnexion"}).click();
  await page.getByLabel("Adresse e-mail").fill(email);
  await page.getByLabel("Mot de passe", {exact:true}).fill(password);
  await page.getByRole("button", {name:"Se connecter"}).click();
  await expect(page.getByText("Aucune relance en attente.")).toBeVisible();
  await page.getByRole("link", {name:"Candidatures", exact:true}).click();
  await page.getByLabel("Entreprise ou poste").fill("iris");
  await page.getByRole("button", {name:"Filtrer"}).click();
  await expect(page.getByRole("link", {name:"Studio Iris"})).toBeVisible();
});

test("les préférences suivent la navigation et préservent la saisie", async ({page}) => {
  await page.goto("/connexion");
  await page.getByLabel("Adresse e-mail").fill("draft@example.test");
  await page.getByLabel("Langue").selectOption("en");
  await expect(page.getByLabel("Email address")).toHaveValue("draft@example.test");
  await page.getByRole("button", {name:"Dark mode"}).click();
  await page.getByRole("link", {name:"Create account"}).click();
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect(page.getByRole("heading", {name:"Create account"})).toBeVisible();
  await page.getByRole("button", {name:"Light mode"}).click();
  await page.getByLabel("Language").selectOption("fr");
  await expect(page.getByRole("heading", {name:"Créer mon compte"})).toBeVisible();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
});
