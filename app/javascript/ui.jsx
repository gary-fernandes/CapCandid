import ConnexionIa from "./ConnexionIa";
import {t} from "./i18n";
import React, {useEffect, useRef, useState} from "react";

export const chemin = id => "/candidatures/" + id;
export const editEntretien = (c, e) => chemin(c) + "/entretiens/" + e + "/edit";

export function Icon({name}) {
  const paths = {
    avatar: "M16 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0z M4 21v-2a8 7 0 0 1 16 0v2",
    down: "M6 9l6 6 6-6",
    moon: "M20.5 14a8.8 8.8 0 0 1-10.6-10.5A9 9 0 1 0 20.5 14z",
    sun: "M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0z M12 2v2 M12 20v2 M2 12h2 M20 12h2 M5 5l1.5 1.5 M17.5 17.5L19 19 M5 19l1.5-1.5 M17.5 6.5L19 5",
    folder: "M3 7V5a1 1 0 0 1 1-1h5l3 3h8a1 1 0 0 1 1 1v2H3z M3 10h18v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z",
    eye: "M2 12s3.7-7 10-7 10 7 10 7-3.7 7-10 7S2 12 2 12z M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0z",
    previous: "M15 6l-6 6 6 6",
    next: "M9 6l6 6-6 6",
    check: "M20 6 9 17l-5-5",
    calendar: "M4 5h16v15H4z M4 10h16 M8 3v4 M16 3v4 M12 12v5 M9.5 14.5h5",
    logout: "M10 4H4v16h6 M9 12h12 M16 7l5 5-5 5"
  };
  return <svg aria-hidden="true" focusable="false" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={paths[name]}/></svg>;
}

export function dateFr(value, options = {dateStyle: "long"}) {
  if (!value) return "";
  return new Intl.DateTimeFormat(document.documentElement.lang === "en" ? "en-GB" : "fr-FR", {timeZone: "Europe/Paris", ...options}).format(new Date(value));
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
    <span className="pill" data-stage={c.etape}>{t(c.etape)}</span>
  </div>);
}

export function Errors({errors = []}) {
  return errors.length > 0 && <div role="alert" className="notice">{errors.map(msg => <p key={msg}>{t(msg)}</p>)}</div>;
}

function LanguagePicker({language, changeLanguage}) {
  return <div className="language-picker" title={language === "fr" ? "Français" : "English"}>
    <svg aria-hidden="true" width="25" height="17" viewBox="0 0 30 20">
      {language === "fr" ? <><path fill="#fff" d="M0 0h30v20H0z"/><path fill="#224899" d="M0 0h10v20H0z"/><path fill="#e63b49" d="M20 0h10v20H20z"/></> :
        <><path fill="#243f80" d="M0 0h30v20H0z"/><path stroke="white" strokeWidth="5" d="m0 0 30 20M30 0 0 20"/><path stroke="#cb3347" strokeWidth="1.7" d="m0 0 30 20M30 0 0 20"/><path stroke="white" strokeWidth="7" d="M15 0v20M0 10h30"/><path stroke="#cb3347" strokeWidth="4" d="M15 0v20M0 10h30"/></>}
    </svg>
    <Icon name="down"/>
    <select aria-label={t("Langue")} value={language} onChange={e => changeLanguage(e.target.value)}>
      <option value="fr" lang="fr">Français</option><option value="en" lang="en">English</option>
    </select>
  </div>;
}

function AccountMenu({settings, email, language, theme, changeLanguage, changeTheme}) {
  const [open, setOpen] = useState(false);
  const [panel, setPanel] = useState(null);
  const container = useRef(null);
  const trigger = useRef(null);
  const dialog = useRef(null);
  useEffect(() => {
    if (!open) return;
    function outside(e) { if (!container.current.contains(e.target)) setOpen(false); }
    function escape(e) {
      if (e.key === "Escape") { setOpen(false); trigger.current.focus(); }
    }
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);

  function show(name) {
    setOpen(false);
    setPanel(name);
    dialog.current.showModal();
  }
  return <div className="account-menu" ref={container}>
    <button className="avatar-trigger" ref={trigger} aria-label={t("Mon compte")} title={t("Mon compte")}
      aria-expanded={open} aria-controls="account-actions" onClick={() => setOpen(!open)}><Icon name="avatar"/></button>
    <div id="account-actions" className="account-actions" hidden={!open}>
      <button onClick={() => show("Profil")}>{t("Profil")}</button>
      <button onClick={() => show("Paramètres")}>{t("Paramètres")}</button>
      <Form action="/deconnexion" method="delete"><button><Icon name="logout"/>{t("Déconnexion")}</button></Form>
    </div>
    <dialog ref={dialog} className="account-panel" aria-labelledby="account-title" onClose={() => { setPanel(null); trigger.current.focus(); }}>
      <h2 id="account-title">{t(panel)}</h2>
      {panel === "Profil" ? <><small>{t("Adresse e-mail")}</small><p>{email}</p></> : panel === "Paramètres" && <>
        <label>{t("Langue")}<select value={language} onChange={e => changeLanguage(e.target.value)}>
          <option value="fr">Français</option><option value="en">English</option></select></label>
        <label>{t("Thème")}<select value={theme} onChange={changeTheme}>
          <option value="light">{t("Mode jour")}</option><option value="dark">{t("Mode nuit")}</option></select></label>
        <ConnexionIa {...settings}/>
      </>}
      <form method="dialog"><button className="button">{t("Fermer")}</button></form>
    </dialog>
  </div>;
}

export function Header({settings, email, screen, language, theme, changeLanguage, changeTheme}) {
  return <header><div className="bar">
    <a className="brand" aria-label={t("Cap, accueil")} href="/"><span className="logo" aria-hidden="true">◒</span> cap<span className="branddot">.</span></a>
    {email && <nav aria-label={t("Navigation principale")}>
      <a className={screen === "dashboard" ? "active" : ""} href="/">{t("Tableau de bord")}</a>
      <a className={screen !== "dashboard" ? "active" : ""} href="/candidatures">{t("Candidatures")}</a>
    </nav>}
    <div className="preferences">
      <LanguagePicker language={language} changeLanguage={changeLanguage}/>
      <button type="button" aria-label={t(theme === "dark" ? "Mode jour" : "Mode nuit")} title={t(theme === "dark" ? "Mode jour" : "Mode nuit")} onClick={changeTheme}>
        <Icon name={theme === "dark" ? "sun" : "moon"}/>
      </button>
      {email && <AccountMenu {...{settings, email, language, theme, changeLanguage, changeTheme}}/>}
    </div>
  </div></header>;
}
