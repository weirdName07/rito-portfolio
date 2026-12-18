import { projectId } from "./project-routes";
import useWindowStore from "./store/window";
import { openProject } from "./projects";
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import './desktop.css'
import './apps.css'
import './components/workspace.css'
import App from './App.jsx'

const project = projectId(location.pathname);
useWindowStore.getState().minimizeAll();
if (project) openProject(project);
else if (!["/", "/index.html"].includes(location.pathname)) location.replace("/404.html");

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

if (import.meta.env.IS_LIVE) import("./monitor").then(({ monitor }) => monitor());
