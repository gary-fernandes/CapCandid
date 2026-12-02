import React from "react";
import {t} from "./i18n";

export default function AnalyseEnregistree({analyse, link, children}) {
  if (!analyse?.resume_poste) return null;
  return <section id="analyse-poste" className="panel analyse-poste" aria-labelledby="titre-analyse">
    <div className="heading"><h2 id="titre-analyse">{t("Résumé du poste")}</h2>{link}</div>
    {children}
    <p className="resume-poste">{analyse.resume_poste}</p>
    <h3>{t("Compétences demandées")}</h3>
    {analyse.competences_poste.length
      ? <ul className="skill-list">{analyse.competences_poste.map(s => <li key={s}>{s}</li>)}</ul>
      : <p>{t("Aucune compétence explicite repérée.")}</p>}
  </section>;
}
