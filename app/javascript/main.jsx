import {t} from "./i18n";
import useEntrance from "./useEntrance";
import React, {useEffect, useState} from "react";
import {createRoot} from "react-dom/client";
import {Header} from "./ui";
import Documents from "./Documents";
import Dashboard from "./Dashboard";
import FichePoste from "./FichePoste";
import {Liste, Fiche} from "./Candidatures";
import CandidatureForm from "./CandidatureForm";
import {EntretienForm, Compte} from "./Forms";

const screens = {
  dashboard: Dashboard, documents: Documents, liste: Liste, fiche: Fiche, fichePoste: FichePoste,
  candidature: CandidatureForm, entretien: EntretienForm,
  inscription: Compte, connexion: Compte
};

function App({screen, title, email, ai: initialAi, providers, alert, notice, props}) {
  const [ai, setAi] = useState(initialAi);
  const [language, setLanguage] = useState(document.documentElement.lang);
  const [theme, setTheme] = useState(document.documentElement.dataset.theme);
  const pageTitle = screen === "fiche" ? title : t(title);
  useEffect(() => { document.title = pageTitle + " · Cap"; }, [pageTitle]);

  function changeLanguage(value) {
    document.documentElement.lang = value;
    document.cookie = "cap_lang=" + value + "; Path=/; Max-Age=31536000; SameSite=Lax";
    setLanguage(value);
  }

  function changeTheme() {
    const next = theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    document.cookie = "cap_theme=" + next + "; Path=/; Max-Age=31536000; SameSite=Lax";
    setTheme(next);
  }
  const entrance = useEntrance(screen);
  const Screen = screens[screen];
  return <><Header settings={{ai, providers, onSave: setAi}} email={email} screen={screen} language={language} theme={theme} changeLanguage={changeLanguage} changeTheme={changeTheme}/><main ref={entrance}>
    {alert && <p role="alert" className="notice">{t(alert)}</p>}
    {notice && <p role="status" className="notice">{t(notice)}</p>}
    <Screen {...props} ai={ai} title={pageTitle} screen={screen}/>
  </main></>;
}

const page = JSON.parse(document.getElementById("cap-page").textContent);
createRoot(document.getElementById("cap")).render(<App {...page}/>);
