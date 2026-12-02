import {t} from "./i18n";
import React, {useState} from "react";
import {Errors, Form, chemin, dateFr} from "./ui";
import {UploadFields} from "./Documents";
import useEntrance from "./useEntrance";

const steps = [
  {name: "Le poste", hint: "Entreprise et opportunité", fields: ["entreprise", "poste", "contrat", "annonce"]},
  {name: "Les détails", hint: "Conditions et contact", fields: ["organisation", "lieu", "remuneration", "source", "contact"]},
  {name: "Le suivi", hint: "Statut et prochaine action", fields: ["etape", "date_envoi", "action_a_faire", "action_prevue", "notes"]},
  {name: "Documents", hint: "Documents joints", fields: []}
];

function Choices({label, field, values, data, update}) {
  return <fieldset className="choice-set"><legend>{label}</legend><div className="choices">
    {values.map(value => <button key={value} type="button" aria-pressed={data[field] === value}
      onClick={() => update(field, data[field] === value ? "" : value)}>{t(value)}</button>)}
  </div></fieldset>;
}

function Preview({data: c}) {
  const conditions = [t(c.contrat), t(c.organisation), c.lieu].filter(Boolean);
  return <aside className="candidate-preview" aria-label={t("Aperçu de la candidature")}>
    <div className="preview-cover" aria-hidden="true"><div className="folder-icon"><i/><b/></div></div>
    <div className="preview-body">
      <p className="eyebrow">{t("Aperçu de ta fiche")}</p>
      <h2>{c.entreprise || t("Ton entreprise")}</h2><p>{c.poste || t("Intitulé du poste")}</p>
      <span className="preview-stage" data-stage={c.etape}>{t(c.etape)}</span>
      {conditions.length > 0 && <p className="preview-details">{conditions.join(" · ")}</p>}
      {c.action_a_faire && <div className="preview-next"><small>{t("Prochaine action")}</small><strong>{c.action_a_faire}</strong>
        {c.action_prevue && <small>{dateFr(c.action_prevue)}</small>}</div>}
    </div>
  </aside>;
}

export default function CandidatureForm({title, candidature, etapes, errors}) {
  const [data, setData] = useState(candidature);
  const [step, setStep] = useState(0);
  const entrance = useEntrance(step, 5);
  const path = candidature.id ? chemin(candidature.id) : "/candidatures";
  const update = (key, value) => setData(previous => ({...previous, [key]: value}));
  const binding = key => ({value: data[key] || "", onChange: e => update(key, e.target.value)});
  const input = (key, label, props = {}) => <label>{t(label)}<input {...binding(key)} {...props} placeholder={t(props.placeholder)}/></label>;

  function navigate(target, form) {
    if (target > step && !form.reportValidity()) return;
    setStep(target);
  }

  return <div className="application-editor">
    <a className="back-link" href={path}>‹ {candidature.id ? t("Fiche candidature") : t("Candidatures")}</a>
    <div className="top"><div><h1>{title}</h1><p>{t("Commence par l’entreprise et le poste. Tu peux compléter le reste à ton rythme.")}</p></div></div>
    <div className="editor-grid">
      <Form className="wizard panel" encType="multipart/form-data" action={path} method={candidature.id ? "patch" : "post"}>
        {steps.flatMap(s => s.fields).map(key =>
          <input type="hidden" key={key} name={"candidature[" + key + "]"} value={data[key] || ""}/>)}
        <div className="wizard-steps" aria-label={t("Étapes de la candidature")}>
          {steps.map((s, i) => <button type="button" key={s.name} aria-current={step === i ? "step" : undefined}
            onClick={e => navigate(i, e.currentTarget.form)}><span>{i + 1}</span>{t(s.name)}</button>)}
        </div>
        <Errors errors={errors}/>
        <section key={step} ref={entrance} className="wizard-fields" aria-label={t(steps[step].name)}>
          <div className="step-heading"><small>{t("Étape {n} sur {total}").replace("{n}", step + 1).replace("{total}", steps.length)}</small><h2>{t(steps[step].hint)}</h2></div>
          {step === 0 && <>
            <div className="field-pair">{input("entreprise", "Entreprise", {required:true, placeholder:"Ex. Studio Iris"})}
              {input("poste", "Poste", {required:true, placeholder:"Ex. Développeur Rails"})}</div>
            <Choices label={t("Type de contrat")} field="contrat" values={["CDI","CDD","Alternance","Stage","Freelance","Autre"]} data={data} update={update}/>
            {input("annonce", "Lien de l’annonce", {type:"url", placeholder:"https://…", pattern:"https?://.+"})}
          </>}
          {step === 1 && <>
            <Choices label={t("Organisation du travail")} field="organisation" values={["Sur site","Hybride","Télétravail"]} data={data} update={update}/>
            <div className="field-pair">{input("lieu", "Lieu", {placeholder:"Ex. Lyon"})}
              {input("remuneration", "Rémunération annoncée", {placeholder:"Ex. 38–42 k€ brut/an"})}</div>
            {input("source", "Où as-tu trouvé l’offre ?", {placeholder:"Site carrière, recommandation…"})}
            {input("contact", "Contact", {placeholder:"Nom, e-mail ou téléphone"})}
          </>}
          {step === 2 && <>
            <div className="field-pair"><label>{t("Statut")}<select {...binding("etape")}>{etapes.map(e => <option key={e} value={e}>{t(e)}</option>)}</select></label>
              {input("date_envoi", "Date de candidature", {type:"date"})}</div>
            {input("action_a_faire", "Prochaine action", {placeholder:"Ex. Relancer le recruteur"})}
            {input("action_prevue", "Action prévue le", {type:"date"})}
            <label>{t("Notes personnelles")}<textarea {...binding("notes")} rows={3} placeholder={t("Ce qui te plaît, un point à clarifier…")}/></label>
          </>}
        </section>
        <div hidden={step !== 3} className="wizard-uploads"><UploadFields/></div>
        <div className="wizard-footer">
          {step > 0 ? <button type="button" className="text-button" onClick={() => setStep(step - 1)}>{t("Précédent")}</button> : <a href={path}>{t("Annuler")}</a>}
          <div>{step < steps.length - 1 && <button className="button" type="button" onClick={e => navigate(step + 1, e.currentTarget.form)}>{t("Continuer")}</button>}
            <button type="submit" className={step === steps.length - 1 ? "button" : "save-early"}>{t("Enregistrer")}</button></div>
        </div>
      </Form>
      <Preview data={data}/>
    </div>
  </div>;
}
