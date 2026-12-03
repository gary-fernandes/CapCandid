import React, {useState} from "react";
import {t} from "./i18n";
import {DossierNav} from "./Documents";
import {Heading, chemin} from "./ui";
import AnalyseEnregistree from "./AnalyseEnregistree";

const messages = {
  cle_api: "La clé API est refusée. Remplace-la dans les paramètres du profil.",
  acces_api: "Accès refusé par le fournisseur. Vérifie les autorisations de la clé et du projet pour ce modèle.",
  modele_api: "Modèle introuvable pour cette connexion. Vérifie son identifiant et sa disponibilité dans ton projet.",
  quota_api: "Limite de requêtes ou quota atteint. Consulte les limites du projet associé à ta clé avant de réessayer.",
  requete_api: "Le fournisseur a rejeté la requête. Vérifie que le modèle accepte les requêtes de chat.",
  format_api: "Le modèle a répondu, mais le résumé ou la liste des compétences est illisible. Réessaie.",
  reseau_api: "Connexion au fournisseur impossible. Réessaie dans un instant.",
  service_api: "Le service du fournisseur a rencontré une erreur. Réessaie dans quelques minutes.",
  secours_indisponible: "Gemini et le moteur local sont indisponibles. Ton texte est conservé dans ce formulaire.",
  api: "Le fournisseur IA n’a pas pu analyser le texte. Vérifie le modèle, la clé API et le quota.",
  longueur: "Colle entre 30 et 12 000 caractères.",
  connexion_modifiee: "La connexion IA a changé. Recharge la page pour voir le modèle sélectionné.",
  conflit: "La fiche a changé. Recharge la page avant de réessayer.",
  indisponible: "L’IA locale ne répond pas. Relance le moteur local puis réessaie.",
  session: "Reconnecte-toi dans un autre onglet puis réessaie.",
  erreur: "L’analyse a échoué. Ton texte est toujours disponible ici."
};

export default function FichePoste({candidature, analyse, ai}) {
  const [texte, setTexte] = useState(analyse.texte_poste || "");
  const [resultat, setResultat] = useState(analyse);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  async function analyser(event) {
    event.preventDefault();
    if (pending) return;
    setError("");
    setPending(true);
    try {
      const response = await fetch(chemin(candidature.id) + "/fiche_poste", {
        method: "PATCH",
        headers: {"Content-Type": "application/json", Accept: "application/json",
          "X-CSRF-Token": document.querySelector('meta[name="csrf-token"]')?.content || ""},
        body: JSON.stringify({texte, provider: ai.provider, model: ai.model, revision: resultat.revision_poste})
      });
      if (response.redirected) { setError("session"); return; }
      const data = await response.json().catch(() => null);
      if (!data) { setError(response.status >= 500 ? "reseau_api" : "erreur"); return; }
      if (response.ok) {
        setResultat(data);
        window.location.assign(chemin(candidature.id) + "#analyse-poste");
      }
      else { setError(data.erreur || "erreur"); }
    } catch { setError("erreur"); }
    finally { setPending(false); }
  }
  return <><a href="/candidatures">{t("Toutes les candidatures")}</a>
    <Heading title={candidature.entreprise} subtitle={candidature.poste}/>
    <DossierNav id={candidature.id} active="poste"/>
    <section className="panel"><h2>{t("Fiche de poste")}</h2>
      <form className="form" onSubmit={analyser}>
        <label>{t("Texte de l’annonce")}<textarea rows={9} value={texte} onChange={e => setTexte(e.target.value)}
          required minLength={30} maxLength={12000} readOnly={pending}
          placeholder={t("Colle ici les missions et le profil recherché…")}/></label>
        <small>{texte.length.toLocaleString(document.documentElement.lang)} / 12 000</small>
        <div><button className="button" disabled={pending || texte.trim().length < 30}>
          {t(pending ? "Analyse en cours…" : "Analyser la fiche")}</button></div>
        <small role="status">{ai.provider === "local" ? t("Analyse locale, sans clé API.") : t("Le texte de l’annonce sera envoyé à") + " " + ai.provider + " · " + ai.model}</small>
        {ai.provider === "Google Gemini" && <small>{t("Si Gemini est indisponible, le moteur local prend le relais.")}</small>}
        {error && <p className="notice" role="alert">{t(messages[error] || messages.erreur)}</p>}
      </form>
    </section>
    <AnalyseEnregistree analyse={resultat}>
      {error && <p><strong>{t("Dernière analyse enregistrée")}</strong></p>}
      {texte.trim() !== resultat.texte_poste && <p>{t("Le texte a changé depuis cette analyse.")}</p>}
    </AnalyseEnregistree></>;
}
