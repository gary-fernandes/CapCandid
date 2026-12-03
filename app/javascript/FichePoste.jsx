import React, {useState} from "react";
import {t} from "./i18n";
import {DossierNav} from "./Documents";
import {Heading, chemin} from "./ui";
import AnalyseEnregistree from "./AnalyseEnregistree";

const messages = {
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
      const data = await response.json();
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
        {error && <p className="notice" role="alert">{t(messages[error] || messages.erreur)}</p>}
      </form>
    </section>
    <AnalyseEnregistree analyse={resultat}>
      {texte.trim() !== resultat.texte_poste && <p>{t("Le texte a changé depuis cette analyse.")}</p>}
    </AnalyseEnregistree></>;
}
