import React from "react";
import {t} from "./i18n";

const guides = {
  "Google Gemini": {
    keys: "https://aistudio.google.com/apikey", models: "https://ai.google.dev/gemini-api/docs/models",
    keyHint: "Connecte-toi à Google AI Studio. Crée une clé dans le projet de ton choix, puis copie-la.",
    modelHint: "Choisis un modèle qui génère du texte et copie la valeur « Model code »."
  },
  OpenRouter: {
    keys: "https://openrouter.ai/settings/keys", models: "https://openrouter.ai/models",
    keyHint: "Connecte-toi à OpenRouter. Dans Keys, crée une clé pour CapCandid et copie-la.",
    modelHint: "Ouvre la fiche d’un modèle de texte et copie son identifiant complet, préfixe et barre oblique inclus."
  },
  Groq: {
    keys: "https://console.groq.com/keys", models: "https://console.groq.com/docs/models",
    keyHint: "Connecte-toi à GroqCloud. Dans API Keys, sélectionne « Create API Key » et copie la clé.",
    modelHint: "Dans la liste des modèles de texte, copie la valeur de la colonne « Model ID »."
  },
  OpenAI: {
    keys: "https://platform.openai.com/api-keys", models: "https://platform.openai.com/docs/models",
    keyHint: "Connecte-toi à la plateforme API OpenAI. Dans ton projet, crée une clé secrète et copie-la.",
    modelHint: "Ouvre la fiche d’un modèle de texte compatible avec Chat Completions et copie son identifiant API."
  },
  Mistral: {
    keys: "https://console.mistral.ai/", models: "https://docs.mistral.ai/models",
    keyHint: "Connecte-toi à Mistral Studio. Ouvre ton profil, puis API Keys. Crée une clé pour ton espace de travail et copie-la.",
    modelHint: "Ouvre la fiche d’un modèle de chat et copie le nom du modèle utilisé dans l’exemple API."
  }
};

export default function GuideApi({provider}) {
  const guide = guides[provider];
  if (!guide) return null;
  return <section className="api-guide" aria-labelledby="api-guide-title">
    <h4 id="api-guide-title">{t("Connecter mon compte")} · {provider}</h4>
    <ol>
      <li><strong>{t("Trouver ma clé API")}</strong>
        <p>{t(guide.keyHint)} {t("Colle-la dans le champ « Clé API ».")}</p>
        <a href={guide.keys} target="_blank" rel="noreferrer">{t("Ouvrir mon espace API")} ↗</a></li>
      <li><strong>{t("Trouver l’identifiant du modèle")}</strong>
        <p>{t(guide.modelHint)} {t("Colle-le dans « Identifiant du modèle ».")}</p>
        <a href={guide.models} target="_blank" rel="noreferrer">{t("Voir le catalogue des modèles")} ↗</a></li>
      <li><strong>{t("Lancer ma première analyse")}</strong>
        <p>{t("Clique sur « Enregistrer la connexion ». Dans une candidature, ouvre « Fiche de poste », colle l’annonce et clique sur « Analyser la fiche ».")}</p></li>
    </ol>
  </section>;
}
