import React from "react";
import {Heading, Panel, Rows, chemin, editEntretien, dateFr} from "./ui";

export default function Dashboard({total, entretiens, relances, actions, recentes, aujourd_hui}) {
  const next = entretiens[0];
  return <>
    <Heading title="Tableau de bord" subtitle={dateFr(aujourd_hui, {dateStyle:"full"})}><a className="button" href="/candidatures/new">＋ Candidature</a></Heading>
    <section className="hero"><div className="orbit" aria-hidden="true"><i/><b/></div><div className="hero-copy">
      <p className="eyebrow">Prochain entretien</p>
      {next ? <><h2><a href={chemin(next.candidature_id)}>{next.entreprise}</a></h2><p>{next.poste}</p>
        <span className="time">{next.format_entretien} · {dateFr(next.debut,{dateStyle:"long",timeStyle:"short"})}</span></> :
        <><h2>Agenda libre</h2><p>Ajoute un entretien depuis sa fiche de candidature.</p></>}
    </div></section>
    <div className="metrics">{[["Candidatures",total],["Entretiens à venir",entretiens.length],["Relances à faire",relances.length]].map(([label,count]) =>
      <section key={label}><small>{label}</small><strong>{count}</strong></section>)}</div>
    {actions.length > 0 && <Panel title="Actions du jour">{actions.map(c =>
      <div className="row" key={c.id}><div><b><a href={chemin(c.id)}>{c.action_a_faire}</a></b><small>{c.entreprise} · {dateFr(c.action_prevue)}</small></div></div>)}</Panel>}
    <div className="columns"><Panel title="À relancer">
      {relances.map(e => <div className="row" key={e.id}><div><b><a href={editEntretien(e.candidature_id,e.id)}>{e.entreprise}</a></b>
        <small>Réponse attendue le {dateFr(e.reponse_prevue)}</small></div><span className="pill warm">À relancer</span></div>)}
      {!relances.length && <p>Aucune relance en attente.</p>}
    </Panel><Panel title="Agenda">{entretiens.map(e => <div className="row" key={e.id}>
      <div className="day"><strong>{dateFr(e.debut,{day:"numeric"})}</strong>{dateFr(e.debut,{month:"short"})}</div>
      <div className="grow"><b><a href={chemin(e.candidature_id)}>{e.entreprise}</a></b><small>{e.format_entretien}</small></div>
      <time dateTime={e.debut}>{dateFr(e.debut,{timeStyle:"short"})}</time></div>)}
      {!entretiens.length && <p>Aucun entretien prévu.</p>}</Panel></div>
    <Panel title="Candidatures récentes" link={<a href="/candidatures">Tout voir</a>}><Rows items={recentes} empty="Crée ta première candidature pour commencer le suivi."/></Panel>
  </>;
}
