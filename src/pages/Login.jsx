import React, { useState } from "react";
import { useLocation } from "react-router-dom";
import { backend } from "@/api/client";
import AuthShell from "@/components/auth/AuthShell";
import LoginForm from "@/components/auth/LoginForm";
import RegisterForm from "@/components/auth/RegisterForm";
import ForgotPassword from "@/components/auth/ForgotPassword";

/**
 * In-app authentication screen for the Inclusor Planner: email/password
 * login, registration and password recovery, all in Portuguese. After signing in, the app reloads into the redirect
 * target so every page starts from an authenticated session.
 */
export default function Login() {
  const location = useLocation();
  const redirectTo = location.state?.redirectTo || "/dashboard";
  const [view, setView] = useState("login"); // login | register | forgot
  const [loading, setLoading] = useState(false);

  const finish = (target) => window.location.assign(target);

  const handleLogin = async ({ email, password }) => {
    setLoading(true);
    try {
      await backend.auth.loginViaEmailPassword(email, password);
      finish(redirectTo);
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async ({ email, password }) => {
    setLoading(true);
    try {
      // Accounts are stored on this device, so there is no e-mail code to confirm.
      await backend.auth.register({ email, password });
      await backend.auth.loginViaEmailPassword(email, password);
      finish(redirectTo);
    } finally {
      setLoading(false);
    }
  };

  const handleForgot = async (email) => {
    setLoading(true);
    try {
      await backend.auth.resetPasswordRequest(email);
    } finally {
      setLoading(false);
    }
  };

  const titles = {
    login: { title: "Bem-vindo de volta", subtitle: "Entre para continuar seu planejamento." },
    register: { title: "Criar sua conta", subtitle: "Comece a planejar o futuro com tranquilidade." },
    forgot: { title: "Recuperar senha", subtitle: "Enviaremos um link para redefinir sua senha." },
  };
  const t = titles[view];

  return (
    <AuthShell title={t.title} subtitle={t.subtitle}>
      {view === "login" && (
        <LoginForm
          onSubmit={handleLogin}
          onForgot={() => setView("forgot")}
          onSwitchToRegister={() => setView("register")}
          loading={loading}
        />
      )}
      {view === "register" && (
        <RegisterForm onSubmit={handleRegister} onSwitchToLogin={() => setView("login")} loading={loading} />
      )}
      {view === "forgot" && <ForgotPassword onSubmit={handleForgot} onBack={() => setView("login")} loading={loading} />}
    </AuthShell>
  );
}