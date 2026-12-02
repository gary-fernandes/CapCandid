import React, {useState} from "react";
import {t} from "./i18n";
import {DossierNav} from "./Documents";
import {Heading, Panel, chemin} from "./ui";

const messages = {
  longueur: "Colle entre 30 et 12 000 caractères.",
  conflit: "La fiche a changé. Recharge la page avant de réessayer.",
  indisponible: "L’IA locale ne répond pas. Relance le moteur local puis réessaie.",
  session: "Reconnecte-toi dans un autre onglet puis réessaie.",
  erreur: "L’analyse a échoué. Ton texte est toujours disponible ici."
};

export default function FichePoste({candidature, analyse}) {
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
        body: JSON.stringify({texte, revision: resultat.revision_poste})
      });
      if (response.redirected) { setError("session"); return; }
      const data = await response.json();
      if (response.ok) { setResultat(data); setTexte(data.texte_poste); }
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
        <small role="status">{t("Analyse locale, sans clé API.")}</small>
        {error && <p className="notice" role="alert">{t(messages[error] || messages.erreur)}</p>}
      </form>
    </section>
    {resultat.resume_poste && <Panel title={t("Dernière analyse enregistrée")}>
      {texte.trim() !== resultat.texte_poste && <p>{t("Le texte a changé depuis cette analyse.")}</p>}
      <h3>{t("En bref")}</h3><p>{resultat.resume_poste}</p>
      <h3>{t("Compétences demandées")}</h3>
      {resultat.competences_poste.length ? <ul className="skill-list">{resultat.competences_poste.map(s => <li key={s}>{s}</li>)}</ul> :
        <p>{t("Aucune compétence explicite repérée.")}</p>}
    </Panel>}</>;
}
