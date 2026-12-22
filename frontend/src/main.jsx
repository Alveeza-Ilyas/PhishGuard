import React from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import "./index.css";
import { AuthProvider } from "./auth";
import { PublicLayout, AppLayout, AdminOnly } from "./components";
import { Landing, About, Privacy, Login, Signup } from "./pages/Public";
import { UrlScanner, EmailScanner, ScanResults, ScanDetails } from "./pages/Scan";
import { Dashboard, History, Profile, Settings, Feedback, Admin } from "./pages/App";

createRoot(document.getElementById("root")).render(
  <BrowserRouter><AuthProvider><Routes>
    <Route element={<PublicLayout />}>
      <Route path="/" element={<Landing />} /><Route path="/about" element={<About />} /><Route path="/privacy" element={<Privacy />} />
      <Route path="/login" element={<Login />} /><Route path="/signup" element={<Signup />} />
    </Route>
    <Route element={<AppLayout />}>
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/scan/url" element={<UrlScanner />} /><Route path="/scan/email" element={<EmailScanner />} />
      <Route path="/results/:id" element={<ScanResults />} />
      <Route path="/history" element={<History />} /><Route path="/history/:id" element={<ScanDetails />} />
      <Route path="/profile" element={<Profile />} /><Route path="/settings" element={<Settings />} /><Route path="/feedback" element={<Feedback />} />
      <Route path="/admin" element={<AdminOnly><Admin /></AdminOnly>} />
    </Route>
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes></AuthProvider></BrowserRouter>
);
