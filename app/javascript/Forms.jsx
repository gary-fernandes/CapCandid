import {t} from "./i18n";
import React from "react";
import {Form, Heading, Errors, chemin} from "./ui";

function Field({label, ...input}) {
  return <label>{label}<input {...input}/></label>;
}

function Actions({cancel}) {
  return <div className="actions"><input type="submit" value={t("Enregistrer")}/><a href={cancel}>{t("Annuler")}</a></div>;
}

export function EntretienForm({title, candidature: c, entretien: e, errors}) {
  const path = chemin(c.id);
  const field = key => ({name: "entretien["+key+"]", defaultValue: e[key] || ""});
  return <><Heading title={title} subtitle={c.entreprise}/><Form className="panel form"
    action={path+"/entretiens"+(e.id ? "/"+e.id : "")} method={e.id ? "patch" : "post"}>
    <Errors errors={errors}/>
    <Field label={t("Type d’entretien")} {...field("format_entretien")} required/>
    <Field label={t("Date et heure (Paris)")} type="datetime-local" name="entretien[debut]" defaultValue={e.heure_locale || ""} required/>
    <h2>{t("Débrief")}</h2><label>{t("Questions posées")}<textarea {...field("questions")} rows={3}/></label>
    <label>{t("Points à retravailler")}<textarea {...field("a_revoir")} rows={3}/></label>
    <Field label={t("Date de réponse promise")} type="date" {...field("reponse_prevue")}/>
    <Field label={t("Suivi traité le")} type="date" {...field("suivi_termine")}/>
    <small>{t("Renseigne cette dernière date après avoir relancé ou reçu une réponse.")}</small><Actions cancel={path}/>
  </Form></>;
}

export function Compte({screen, title, adresse, errors}) {
  const signup = screen === "inscription";
  const name = key => signup ? "user["+key+"]" : key;
  return <section className="panel auth"><h1>{title}</h1>
    <Form className="form" action={signup ? "/inscription" : "/connexion"}>
      <Errors errors={errors}/>
      <Field label={t("Adresse e-mail")} type="email" name={name("email")} defaultValue={adresse || ""} autoComplete="username" required/>
      <Field label={t(signup ? "Mot de passe (12 caractères minimum)" : "Mot de passe")} type="password" name={name("password")}
        minLength={signup ? 12 : undefined} autoComplete={signup ? "new-password" : "current-password"} required/>
      {signup && <Field label={t("Confirmer le mot de passe")} type="password" name={name("password_confirmation")} autoComplete="new-password" required/>}
      <input type="submit" value={t(signup ? "Créer mon compte" : "Se connecter")}/>
    </Form><p>{t(signup ? "Déjà inscrit ?" : "Première visite ?")} <a href={signup ? "/connexion" : "/inscription"}>{t(signup ? "Se connecter" : "Créer mon compte")}</a></p>
  </section>;
}
