import { useState, useEffect, lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

// Code splitting / Lazy loading route components to reduce initial bundle size
const HomePage = lazy(() => import("./pages/HomePage"));
const ResearchStudio = lazy(() => import("./pages/ResearchStudio"));
const AdminDashboard = lazy(() => import("./pages/AdminDashboard"));

const LoadingFallback = () => (
  <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center text-xs">
    <span className="material-symbols-outlined animate-spin text-cyan-400 text-2xl mr-2">
      sync
    </span>
    Loading...
  </div>
);

export default function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkUserSession = async () => {
      try {
        const res = await fetch("/api/auth/me");
        const data = await res.json();
        if (data.success && data.user) {
          setUser(data.user);
        }
      } catch (err) {
        console.log("No active session found", err);
      } finally {
        setLoading(false);
      }
    };

    checkUserSession();
  }, []);

  const handleLogin = (userData) => {
    setUser(userData);
  };

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } catch (err) {
      console.error(err);
    }
    setUser(null);
  };

  const handleBalanceUpdate = (newBalance) => {
    setUser((prev) =>
      prev
        ? { ...prev, creditBalance: newBalance }
        : { creditBalance: newBalance, displayName: "Demo User", isDemo: true },
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center text-xs">
        <span className="material-symbols-outlined animate-spin text-cyan-400 text-2xl mr-2">
          cached
        </span>
        Initializing Delve...
      </div>
    );
  }

  return (
    <BrowserRouter>
      <Suspense fallback={<LoadingFallback />}>
        <Routes>
          <Route
            path="/"
            element={
              <HomePage
                user={user}
                onLogin={handleLogin}
                onLogout={handleLogout}
              />
            }
          />
          <Route
            path="/studio"
            element={
              <ResearchStudio
                userBalance={user?.creditBalance ?? 100}
                onBalanceUpdate={handleBalanceUpdate}
              />
            }
          />
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}
