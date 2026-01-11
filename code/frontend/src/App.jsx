import { useState } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Header from './components/Header';
import WelcomePage from './pages/WelcomePage';
import CameraPage from './pages/CameraPage';
import StylesPage from './pages/StylesPage';
import PreviewPage from './pages/PreviewPage';
import RatingPage from './pages/RatingPage';
import './App.css';

function App() {
    const [session, setSession] = useState({
        customerId: null,
        gender: null,
        faceShape: null,
        capturedPhoto: null,
        selectedStyle: null,
        selectedColor: '#1C1C1C',
        selectedColor: '#1C1C1C',
        generatedPreview: null,
        landmarks: null
    });

    const updateSession = (updates) => {
        setSession(prev => ({ ...prev, ...updates }));
    };

    return (
        <BrowserRouter>
            <div className="app">
                <Header />
                <main className="main-content">
                    <Routes>
                        <Route
                            path="/"
                            element={<WelcomePage session={session} updateSession={updateSession} />}
                        />
                        <Route
                            path="/camera"
                            element={<CameraPage session={session} updateSession={updateSession} />}
                        />
                        <Route
                            path="/styles"
                            element={<StylesPage session={session} updateSession={updateSession} />}
                        />
                        <Route
                            path="/preview"
                            element={<PreviewPage session={session} updateSession={updateSession} />}
                        />
                        <Route
                            path="/rating"
                            element={<RatingPage session={session} updateSession={updateSession} />}
                        />
                    </Routes>
                </main>
            </div>
        </BrowserRouter>
    );
}

export default App;
