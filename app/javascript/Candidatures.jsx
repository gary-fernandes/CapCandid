import {DossierNav} from "./Documents";
import React from "react";
import {Icon, Heading, Panel, Form, Rows, chemin, editEntretien, dateFr} from "./ui";

export function Liste({candidatures, etapes, recherche, etape}) {
  return <><Heading title="Candidatures"><a className="button" href="/candidatures/new"><Icon name="folder"/>Nouvelle candidature</a></Heading>
    <form className="filters" action="/candidatures" method="get">
      <label>Entreprise ou poste<input type="search" name="q" defaultValue={recherche}/></label>
      <label>Étape<select name="etape" defaultValue={etape || ""}><option value="">Toutes</option>{etapes.map(v => <option key={v}>{v}</option>)}</select></label>
      <input type="submit" value="Filtrer"/><a href="/candidatures">Réinitialiser</a>
    </form><section className="panel"><Rows items={candidatures} empty="Aucune candidature à afficher."/></section></>;
}

export function Fiche({candidature: c, entretiens}) {
  const path = chemin(c.id);
  return <><a href="/candidatures">Toutes les candidatures</a>
    <Heading title={c.entreprise} subtitle={<span data-stage={c.etape}>{c.etape}</span>}><a className="secondary" href={path+"/edit"}>Modifier</a></Heading>
    <p>{c.poste}</p>
    <DossierNav id={c.id}/>
    {[c.contrat,c.organisation,c.lieu,c.remuneration,c.source,c.date_envoi,c.notes].some(Boolean) &&
      <Panel title="Détails de la candidature"><dl className="opportunity-details">
        {Object.entries({"Contrat":c.contrat,"Organisation":c.organisation,"Lieu":c.lieu,"Rémunération":c.remuneration,
          "Source":c.source,"Date de candidature":dateFr(c.date_envoi),"Notes personnelles":c.notes}).filter(([,v]) => v)
          .map(([label,value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
      </dl></Panel>}
    {c.action_a_faire && <Panel title="Prochaine action"><p>{c.action_a_faire} {dateFr(c.action_prevue)}</p>
      <Form action={path} method="patch"><input type="hidden" name="candidature[action_a_faire]" value=""/>
        <input type="hidden" name="candidature[action_prevue]" value=""/><button className="complete-action"><Icon name="check"/>Marquer comme faite</button></Form></Panel>}
    <Panel title="Coordonnées et annonce"><p>Contact · {c.contact || "À renseigner"}</p>{c.annonce && <a href={c.annonce}>Consulter l’annonce</a>}</Panel>
    <Panel title="Entretiens" link={<a className="button" href={path+"/entretiens/new"}><Icon name="calendar"/>Ajouter un entretien</a>}>
      {!entretiens.length && <p>Aucun entretien enregistré.</p>}
      {entretiens.map(e => <article key={e.id}>
        <p className="eyebrow">{dateFr(e.debut,{dateStyle:"long",timeStyle:"short"})}</p><h3>{e.format_entretien}</h3>
        {e.questions && <><b>Questions posées</b><p>{e.questions}</p></>}
        {e.a_revoir && <><b>Points à retravailler</b><p>{e.a_revoir}</p></>}
        {e.suivi_termine ? <p>Suivi traité le {dateFr(e.suivi_termine)}</p> : e.reponse_prevue && <p>Réponse attendue le {dateFr(e.reponse_prevue)}</p>}
        <a href={editEntretien(c.id,e.id)}>Modifier l’entretien et le débrief</a>
      </article>)}</Panel></>;
}
