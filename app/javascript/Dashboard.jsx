import {t} from "./i18n";
import WeekCalendar from "./WeekCalendar";
import React from "react";
import {Icon, Heading, Panel, Rows, chemin, editEntretien, dateFr} from "./ui";

export default function Dashboard({calendrier, total, entretiens, relances, actions, recentes, aujourd_hui}) {
  const next = entretiens[0];
  return <>
    <Heading title={t("Tableau de bord")} subtitle={dateFr(aujourd_hui, {dateStyle:"full"})}><a className="button" href="/candidatures/new"><Icon name="folder"/>{t("Nouvelle candidature")}</a></Heading>
    <section className="hero"><div className="orbit" aria-hidden="true"><i/><b/></div>{next && <div className="hero-date" aria-hidden="true"><span>{dateFr(next.debut,{month:"short"})}</span><b>{dateFr(next.debut,{day:"2-digit"})}</b></div>}<div className="hero-copy">
      <p className="eyebrow">{t("Prochain entretien")}</p>
      {next ? <><h2><a href={chemin(next.candidature_id)}>{next.entreprise}</a></h2><p>{next.poste}</p>
        <span className="time">{next.format_entretien} · {dateFr(next.debut,{dateStyle:"long",timeStyle:"short"})}</span></> :
        <><h2>{t("Agenda libre")}</h2><p>{t("Ajoute un entretien depuis sa fiche de candidature.")}</p></>}
    </div></section>
    <div className="metrics">{[["Candidatures",total],["Entretiens à venir",entretiens.length],["Relances à faire",relances.length]].map(([label,count]) =>
      <section key={label}><small>{t(label)}</small><strong>{count}</strong></section>)}</div>
    <WeekCalendar today={aujourd_hui} events={calendrier}/>
    {actions.length > 0 && <Panel title={t("Actions du jour")}>{actions.map(c =>
      <div className="row" key={c.id}><div><b><a href={chemin(c.id)}>{c.action_a_faire}</a></b><small>{c.entreprise} · {dateFr(c.action_prevue)}</small></div></div>)}</Panel>}
    <div className="columns"><Panel title={t("À relancer")}>
      {relances.map(e => <div className="row" key={e.id}><div><b><a href={editEntretien(e.candidature_id,e.id)}>{e.entreprise}</a></b>
        <small>{t("Réponse attendue le")} {dateFr(e.reponse_prevue)}</small></div><span className="pill warm">{t("À relancer")}</span></div>)}
      {!relances.length && <p>{t("Aucune relance en attente.")}</p>}
    </Panel>
    <Panel title={t("Candidatures récentes")} link={<a className="view-all" href="/candidatures" aria-label={t("Voir toutes les candidatures")}><Icon name="eye"/></a>}><Rows items={recentes} empty={t("Crée ta première candidature pour commencer le suivi.")}/></Panel></div>
  </>;
}
