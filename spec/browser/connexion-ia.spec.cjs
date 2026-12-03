const {test, expect} = require("@playwright/test");
const {randomUUID} = require("node:crypto");

test("le profil mémorise le fournisseur et le modèle sans réafficher la clé", async ({page}) => {
  await page.goto("/inscription");
  await page.getByLabel("Adresse e-mail").fill(randomUUID() + "@example.test");
  await page.getByLabel("Mot de passe (12 caractères minimum)", {exact:true}).fill("Une phrase de test API");
  await page.getByLabel("Confirmer le mot de passe").fill("Une phrase de test API");
  await page.getByRole("button", {name:"Créer mon compte"}).click();

  async function ouvrirParametres() {
    await page.getByRole("button", {name:"Mon compte"}).click();
    await page.getByRole("button", {name:"Paramètres"}).click();
  }
  await ouvrirParametres();
  await page.getByLabel("Fournisseur IA").selectOption("Groq");
  await page.getByLabel("Identifiant du modèle").fill("mon-modele");
  await page.getByLabel("Clé API").fill("cle-de-test");
  await page.getByRole("button", {name:"Enregistrer la connexion"}).click();
  await expect(page.getByRole("status")).toContainText("Connexion IA enregistrée.");
  await page.reload();
  await ouvrirParametres();
  await expect(page.getByLabel("Fournisseur IA")).toHaveValue("Groq");
  await expect(page.getByLabel("Identifiant du modèle")).toHaveValue("mon-modele");
  await expect(page.getByLabel("Clé API")).toHaveValue("");
});
