import { useState } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Header from "./components/Header";
import WelcomePage from "./pages/WelcomePage";
import CameraPage from "./pages/CameraPage";
import StylesPage from "./pages/StylesPage";
import PreviewPage from "./pages/PreviewPage";
import RatingPage from "./pages/RatingPage";
import { TranslationProvider } from "./contexts/TranslationContext";
import "./App.css";

function App() {
  const [session, setSession] = useState({
    customerId: null,
    gender: null,
    faceShape: null,
    capturedPhoto: null,
    selectedStyle: null,
    selectedColor: "#1C1C1C",
    customDescription: null,
    generatedPreview: null,
    landmarks: null,
    language: localStorage.getItem('preferredLanguage') || 'en',
  });

  const updateSession = (updates) => {
    setSession((prev) => ({ ...prev, ...updates }));
  };

  return (
    <BrowserRouter>
      <div className="app">
        <TranslationProvider language={session.language}>
          <Header session={session} updateSession={updateSession} />
          <main className="main-content">
            <Routes>
              <Route
                path="/"
                element={
                  <WelcomePage session={session} updateSession={updateSession} />
                }
              />
              <Route
                path="/camera"
                element={
                  <CameraPage session={session} updateSession={updateSession} />
                }
              />
              <Route
                path="/styles"
                element={
                  <StylesPage session={session} updateSession={updateSession} />
                }
              />
              <Route
                path="/preview"
                element={
                  <PreviewPage session={session} updateSession={updateSession} />
                }
              />
              <Route
                path="/rating"
                element={
                  <RatingPage session={session} updateSession={updateSession} />
                }
              />
            </Routes>
          </main>
        </TranslationProvider>
      </div>
    </BrowserRouter>
  );
}

export default App;
