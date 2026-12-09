import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { AppProvider, useApp } from "./context/AppContext";
import AuthPage from "./pages/AuthPage";
import Home from "./pages/Home";
import "./style/global.css";

function App() {
  const { ready, authenticated } = useApp();
  if (!ready) {
    return (
      <div className="page">
        <div className="frame frame-loading">
          <p className="muted">Loading...</p>
        </div>
      </div>
    );
  }
  return authenticated ? <Home /> : <AuthPage />;
}

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <BrowserRouter>
      <AppProvider>
        <App />
      </AppProvider>
    </BrowserRouter>
  </React.StrictMode>
);
