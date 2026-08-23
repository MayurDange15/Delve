import React, { useState, useEffect } from "react";
import { BrowserRouter, Routes, Route, Navigate, Link } from "react-router-dom";
import HomePage from "./pages/HomePage";
import ResearchStudio from "./pages/ResearchStudio";

export default function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkUserSession();
  }, []);

  const checkUserSession = async () => {
    try {
      const res = await fetch("/api/auth/me");
      const data = await res.json();
      if (data.success && data.user) {
        setUser(data.user);
      }
    } catch (err) {
      console.log("No active session found");
    } finally {
      setLoading(false);
    }
  };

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
    if (user) {
      setUser((prev) => ({ ...prev, creditBalance: newBalance }));
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center text-xs">
        <span className="material-symbols-outlined animate-spin text-cyan-400 text-2xl mr-2">
          sync
        </span>
        Initializing Delve...
      </div>
    );
  }

  return (
    <BrowserRouter>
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
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
