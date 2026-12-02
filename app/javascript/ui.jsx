import React from "react";

export const chemin = id => "/candidatures/" + id;
export const editEntretien = (c, e) => chemin(c) + "/entretiens/" + e + "/edit";

export function dateFr(value, options = {dateStyle: "long"}) {
  if (!value) return "";
  return new Intl.DateTimeFormat("fr-FR", {timeZone: "Europe/Paris", ...options}).format(new Date(value));
}

export function Form({action, method = "post", children, ...props}) {
  const token = document.querySelector('meta[name="csrf-token"]')?.content;
  return <form action={action} method="post" {...props}>
    {token && <input type="hidden" name="authenticity_token" value={token}/>}
    {method !== "post" && <input type="hidden" name="_method" value={method}/>}
    {children}
  </form>;
}

export function Heading({title, subtitle, children}) {
  return <div className="top"><div>{subtitle && <p className="eyebrow">{subtitle}</p>}<h1>{title}</h1></div>{children}</div>;
}

export function Panel({title, link, children}) {
  return <section className="panel"><div className="heading"><h2>{title}</h2>{link}</div>{children}</section>;
}

export function Rows({items, empty}) {
  if (!items.length) return <p>{empty}</p>;
  return items.map(c => <div className="row" key={c.id}>
    <span aria-hidden="true" className={"avatar tone" + c.id % 3}>{c.entreprise.slice(0,2).toUpperCase()}</span>
    <div className="grow"><b><a href={chemin(c.id)}>{c.entreprise}</a></b><small>{c.poste}</small></div>
    <span className="pill">{c.etape}</span>
  </div>);
}

export function Errors({errors = []}) {
  return errors.length > 0 && <div role="alert" className="notice">{errors.map(msg => <p key={msg}>{msg}</p>)}</div>;
}

export function Header({email, screen}) {
  return <header><div className="bar">
    <a className="brand" aria-label="Cap, accueil" href="/"><span className="logo" aria-hidden="true">◒</span> cap<span className="branddot">.</span></a>
    {email && <><nav aria-label="Navigation principale">
      <a className={screen === "dashboard" ? "active" : ""} href="/">Tableau de bord</a>
      <a className={screen !== "dashboard" ? "active" : ""} href="/candidatures">Candidatures</a>
    </nav><div className="space">{email}<Form action="/deconnexion" method="delete"><button>Déconnexion</button></Form></div></>}
  </div></header>;
}
