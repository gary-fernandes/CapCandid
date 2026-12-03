import React, {useState} from "react";
import GuideApi from "./GuideApi";
import {t} from "./i18n";

export default function ConnexionIa({ai, providers, onSave}) {
  const [provider, setProvider] = useState(ai.provider);
  const [model, setModel] = useState(ai.model || "");
  const [key, setKey] = useState("");
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");
  const sameProvider = provider === ai.provider;
  const local = provider === "local";

  function changeProvider(value) {
    setProvider(value);
    setModel(value === ai.provider ? ai.model || "" : "");
    setKey("");
    setMessage("");
  }

  async function save(event) {
    event.preventDefault();
    setPending(true);
    setMessage("");
    try {
      const response = await fetch("/parametres/ia", {
        method: "PATCH",
        headers: {"Content-Type": "application/json", Accept: "application/json",
          "X-CSRF-Token": document.querySelector('meta[name="csrf-token"]')?.content || ""},
        body: JSON.stringify({provider, model, api_key: key})
      });
      if (!response.ok || response.redirected) throw new Error();
      onSave(await response.json());
      setKey("");
      setMessage("Connexion IA enregistrée.");
    } catch {
      setMessage("Enregistrement impossible. Vérifie les champs et réessaie.");
    } finally { setPending(false); }
  }

  return <form className="ai-settings form" onSubmit={save}>
    <h3>{t("Analyse des fiches de poste")}</h3>
    <fieldset disabled={pending} onChange={() => setMessage("")}>
      <label>{t("Fournisseur IA")}<select value={provider} onChange={e => changeProvider(e.target.value)}>
        <option value="local">{t("Moteur local")}</option>
        {providers.map(name => <option key={name}>{name}</option>)}
      </select></label>
      {local && <small>{t("Le moteur local fonctionne sans identifiants. Choisis un fournisseur ci-dessus pour afficher son tutoriel.")}</small>}
      {!local && <>
        <GuideApi provider={provider}/>
        <label>{t("Identifiant du modèle")}<input value={model} required maxLength={200}
          onChange={e => setModel(e.target.value)}/></label>
        <label>{t("Clé API")}<input type="password" autoComplete="new-password" value={key}
          placeholder={sameProvider ? t("Clé enregistrée") : ""} required={!sameProvider}
          maxLength={2048} onChange={e => setKey(e.target.value)}/></label>
        <small>{t("Le texte de l’annonce sera envoyé à")} {provider}.</small>
      </>}
      {local && ai.provider !== "local" && <small>{t("Enregistrer ce choix supprime la clé API du profil.")}</small>}
      <button className="button">{t("Enregistrer la connexion")}</button>
    </fieldset>
    {message && <small role="status">{t(message)}</small>}
  </form>;
}
