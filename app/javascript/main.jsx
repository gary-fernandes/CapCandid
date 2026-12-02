import useEntrance from "./useEntrance";
import React from "react";
import {createRoot} from "react-dom/client";
import {Header} from "./ui";
import Documents from "./Documents";
import Dashboard from "./Dashboard";
import {Liste, Fiche} from "./Candidatures";
import CandidatureForm from "./CandidatureForm";
import {EntretienForm, Compte} from "./Forms";

const screens = {
  dashboard: Dashboard, documents: Documents, liste: Liste, fiche: Fiche,
  candidature: CandidatureForm, entretien: EntretienForm,
  inscription: Compte, connexion: Compte
};

function App({screen, title, email, alert, notice, props}) {
  const entrance = useEntrance(screen);
  const Screen = screens[screen];
  return <><Header email={email} screen={screen}/><main ref={entrance}>
    {alert && <p role="alert" className="notice">{alert}</p>}
    {notice && <p role="status" className="notice">{notice}</p>}
    <Screen {...props} title={title} screen={screen}/>
  </main></>;
}

const page = JSON.parse(document.getElementById("cap-page").textContent);
createRoot(document.getElementById("cap")).render(<App {...page}/>);
