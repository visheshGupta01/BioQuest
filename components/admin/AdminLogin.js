"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "../../lib/auth-client";
import "./admin.css";

export default function AdminLogin() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setLoading(true);

    const { error: signInError } = await authClient.signIn.email({
      email: email.trim(),
      password,
      rememberMe: true,
      callbackURL: "/admin",
    });

    setLoading(false);
    if (signInError) {
      setError("Sign-in failed. Check your credentials and try again.");
      return;
    }
    router.replace("/admin");
    router.refresh();
  }

  return (
    <main className="cms-login-page">
      <section className="cms-login-card">
        <a href="/" className="cms-brand cms-login-brand">
          <span className="cms-brand-symbol">B</span>
          <span><strong>BIOQUEST</strong><small>CONTENT STUDIO</small></span>
        </a>
        <span className="cms-kicker">ADMINISTRATOR ACCESS</span>
        <h1>Welcome back</h1>
        <p>Sign in to manage BioQuest website content and enquiries.</p>
        <form onSubmit={handleSubmit} className="cms-login-form">
          <label className="cms-field"><span>Email address</span><input type="email" autoComplete="username" required value={email} onChange={(event) => setEmail(event.target.value)} /></label>
          <label className="cms-field"><span>Password</span><input type="password" autoComplete="current-password" required minLength={12} value={password} onChange={(event) => setPassword(event.target.value)} /></label>
          {error && <p className="cms-login-error" role="alert">{error}</p>}
          <button className="cms-button primary cms-login-submit" type="submit" disabled={loading}>{loading ? "Signing in…" : "Sign in securely"}</button>
        </form>
        <small className="cms-login-foot">Restricted to the authorised BioQuest administrator.</small>
      </section>
    </main>
  );
}
