import {t} from "./i18n";
import {DossierNav} from "./Documents";
import AnalyseEnregistree from "./AnalyseEnregistree";
import React from "react";
import {Icon, Heading, Panel, Form, Rows, chemin, editEntretien, dateFr} from "./ui";

export function Liste({candidatures, etapes, recherche, etape}) {
  return <><Heading title={t("Candidatures")}><a className="button" href="/candidatures/new"><Icon name="folder"/>{t("Nouvelle candidature")}</a></Heading>
    <form className="filters" action="/candidatures" method="get">
      <label>{t("Entreprise ou poste")}<input type="search" name="q" defaultValue={recherche}/></label>
      <label>{t("Étape")}<select name="etape" defaultValue={etape || ""}><option value="">{t("Toutes")}</option>{etapes.map(v => <option key={v} value={v}>{t(v)}</option>)}</select></label>
      <input type="submit" value={t("Filtrer")}/><a href="/candidatures">{t("Réinitialiser")}</a>
    </form><section className="panel"><Rows items={candidatures} empty={t("Aucune candidature à afficher.")}/></section></>;
}

export function Fiche({candidature: c, entretiens, analyse}) {
  const path = chemin(c.id);
  return <><a href="/candidatures">{t("Toutes les candidatures")}</a>
    <Heading title={c.entreprise} subtitle={<span data-stage={c.etape}>{t(c.etape)}</span>}><a className="secondary" href={path+"/edit"}>{t("Modifier")}</a></Heading>
    <p>{c.poste}</p>
    <DossierNav id={c.id}/>
    {[c.contrat,c.organisation,c.lieu,c.remuneration,c.source,c.date_envoi,c.notes].some(Boolean) &&
      <Panel title={t("Détails de la candidature")}><dl className="opportunity-details">
        {Object.entries({"Contrat":t(c.contrat),"Organisation":t(c.organisation),"Lieu":c.lieu,"Rémunération":c.remuneration,
          "Source":c.source,"Date de candidature":dateFr(c.date_envoi),"Notes personnelles":c.notes}).filter(([,v]) => v)
          .map(([label,value]) => <div key={label}><dt>{t(label)}</dt><dd>{value}</dd></div>)}
      </dl></Panel>}
    <AnalyseEnregistree analyse={analyse} link={<a href={path + "/fiche_poste"}>{t("Voir le texte original")}</a>}/>
    {c.action_a_faire && <Panel title={t("Prochaine action")}><p>{c.action_a_faire} {dateFr(c.action_prevue)}</p>
      <Form action={path} method="patch"><input type="hidden" name="candidature[action_a_faire]" value=""/>
        <input type="hidden" name="candidature[action_prevue]" value=""/><button className="complete-action"><Icon name="check"/>{t("Marquer comme faite")}</button></Form></Panel>}
    <Panel title={t("Coordonnées et annonce")}><p>{t("Contact ·")} {c.contact || t("À renseigner")}</p>{c.annonce && <a href={c.annonce}>{t("Consulter l’annonce")}</a>}</Panel>
    <Panel title={t("Entretiens")} link={<a className="button" href={path+"/entretiens/new"}><Icon name="calendar"/>{t("Ajouter un entretien")}</a>}>
      {!entretiens.length && <p>{t("Aucun entretien enregistré.")}</p>}
      {entretiens.map(e => <article key={e.id}>
        <p className="eyebrow">{dateFr(e.debut,{dateStyle:"long",timeStyle:"short"})}</p><h3>{e.format_entretien}</h3>
        {e.questions && <><b>{t("Questions posées")}</b><p>{e.questions}</p></>}
        {e.a_revoir && <><b>{t("Points à retravailler")}</b><p>{e.a_revoir}</p></>}
        {e.suivi_termine ? <p>{t("Suivi traité le")} {dateFr(e.suivi_termine)}</p> : e.reponse_prevue && <p>{t("Réponse attendue le")} {dateFr(e.reponse_prevue)}</p>}
        <a href={editEntretien(c.id,e.id)}>{t("Modifier l’entretien et le débrief")}</a>
      </article>)}</Panel></>;
}
