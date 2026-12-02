import React from "react";
import {Form, Heading, Errors, chemin} from "./ui";

function Field({label, ...input}) {
  return <label>{label}<input {...input}/></label>;
}

function Actions({cancel}) {
  return <div className="actions"><input type="submit" value="Enregistrer"/><a href={cancel}>Annuler</a></div>;
}

export function CandidatureForm({title, candidature: c, etapes, errors}) {
  const path = c.id ? chemin(c.id) : "/candidatures";
  const field = key => ({name: "candidature["+key+"]", defaultValue: c[key] || ""});
  return <><Heading title={title}/><Form className="panel form" action={path} method={c.id ? "patch" : "post"}>
    <Errors errors={errors}/><Field label="Entreprise" {...field("entreprise")} required/>
    <Field label="Poste" {...field("poste")} required/>
    <label>Étape<select {...field("etape")}>{etapes.map(e => <option key={e}>{e}</option>)}</select></label>
    <Field label="Contact" {...field("contact")}/><Field label="Lien de l’annonce" type="url" {...field("annonce")}/>
    <Field label="Prochaine action" {...field("action_a_faire")}/><Field label="Action prévue le" type="date" {...field("action_prevue")}/>
    <Actions cancel={path}/></Form></>;
}

export function EntretienForm({title, candidature: c, entretien: e, errors}) {
  const path = chemin(c.id);
  const field = key => ({name: "entretien["+key+"]", defaultValue: e[key] || ""});
  return <><Heading title={title} subtitle={c.entreprise}/><Form className="panel form"
    action={path+"/entretiens"+(e.id ? "/"+e.id : "")} method={e.id ? "patch" : "post"}>
    <Errors errors={errors}/>
    <Field label="Type d’entretien" {...field("format_entretien")} required/>
    <Field label="Date et heure (Paris)" type="datetime-local" name="entretien[debut]" defaultValue={e.heure_locale || ""} required/>
    <h2>Débrief</h2><label>Questions posées<textarea {...field("questions")} rows={3}/></label>
    <label>Points à retravailler<textarea {...field("a_revoir")} rows={3}/></label>
    <Field label="Date de réponse promise" type="date" {...field("reponse_prevue")}/>
    <Field label="Suivi traité le" type="date" {...field("suivi_termine")}/>
    <small>Renseigne cette dernière date après avoir relancé ou reçu une réponse.</small><Actions cancel={path}/>
  </Form></>;
}

export function Compte({screen, title, adresse, errors}) {
  const signup = screen === "inscription";
  const name = key => signup ? "user["+key+"]" : key;
  return <section className="panel auth"><h1>{title}</h1>
    <Form className="form" action={signup ? "/inscription" : "/connexion"}>
      <Errors errors={errors}/>
      <Field label="Adresse e-mail" type="email" name={name("email")} defaultValue={adresse || ""} autoComplete="username" required/>
      <Field label={signup ? "Mot de passe (12 caractères minimum)" : "Mot de passe"} type="password" name={name("password")}
        minLength={signup ? 12 : undefined} autoComplete={signup ? "new-password" : "current-password"} required/>
      {signup && <Field label="Confirmer le mot de passe" type="password" name={name("password_confirmation")} autoComplete="new-password" required/>}
      <input type="submit" value={signup ? "Créer mon compte" : "Se connecter"}/>
    </Form><p>{signup ? "Déjà inscrit ? " : "Première visite ? "}<a href={signup ? "/connexion" : "/inscription"}>{signup ? "Se connecter" : "Créer mon compte"}</a></p>
  </section>;
}
