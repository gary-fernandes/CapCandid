import {t} from "./i18n";
import React from "react";
import {Errors, Form, Heading, chemin} from "./ui";

const categories = [["cv", "CV"], ["lettre", "Lettre de motivation"]];

export function DossierNav({id, active = "fiche"}) {
  const path = chemin(id);
  return <nav className="dossier-nav" aria-label={t("Rubriques de la candidature")}>
    <a className={active === "fiche" ? "active" : ""} aria-current={active === "fiche" ? "page" : undefined} href={path}>{t("Fiche")}</a>
    <a className={active === "poste" ? "active" : ""} aria-current={active === "poste" ? "page" : undefined} href={path + "/fiche_poste"}>{t("Fiche de poste")}</a>
    <a className={active === "documents" ? "active" : ""} aria-current={active === "documents" ? "page" : undefined} href={path + "/documents"}>{t("Documents")}</a>
  </nav>;
}

export function UploadFields() {
  return <div className="upload-fields"><p>{t("Choisis les versions utilisées pour cette candidature. Chaque document est facultatif. PDF, 5 Mo maximum par fichier.")}</p>
    {categories.map(([key, label]) => <label key={key}>{t(label)}
      <input type="file" name={"documents[" + key + "]"} accept=".pdf,application/pdf"
        onChange={event => {
          const input = event.currentTarget;
          if (input.files[0]?.size > 5 * 1024 * 1024) {
            input.value = "";
            input.setCustomValidity(t("Choisis un PDF de 5 Mo maximum."));
            input.reportValidity();
            input.setCustomValidity("");
          }
        }}/>
    </label>)}
  </div>;
}

export default function Documents({candidature: c, pieces, errors}) {
  const path = chemin(c.id) + "/documents";
  return <><a href="/candidatures">{t("Toutes les candidatures")}</a>
    <Heading title={c.entreprise} subtitle={c.poste}/>
    <DossierNav id={c.id} active="documents"/>
    <section className="panel"><h2>{t("Documents de cette candidature")}</h2>
      {!pieces.length && <p>{t("Aucun fichier ajouté pour le moment.")}</p>}
      {pieces.map(piece => <div className="row" key={piece.id}><div>
        <b>{t(piece.categorie === "cv" ? "CV" : "Lettre de motivation")}</b><br/>
        <a download href={path + "/" + piece.id}>{piece.nom}</a></div>
        <Form action={path + "/" + piece.id} method="delete"
          onSubmit={e => { if (!window.confirm(t("Retirer ce document de la candidature ?"))) e.preventDefault(); }}>
          <button className="text-button">{t("Retirer")}</button></Form>
      </div>)}
    </section>
    <Form className="panel form" action={path} encType="multipart/form-data">
      <h2>{t("Ajouter ou remplacer un document")}</h2><Errors errors={errors}/><UploadFields/>
      <input type="submit" value={t("Enregistrer les documents")}/>
    </Form></>;
}
