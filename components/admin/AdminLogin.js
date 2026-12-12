"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "../../lib/auth-client";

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

    try {
      const { error: signInError } = await authClient.signIn.email({
        email: email.trim(),
        password,
        rememberMe: true,
        callbackURL: "/admin",
      });

      if (signInError) {
        setError("Unable to sign in. Check your email and password.");
        return;
      }
      router.replace("/admin");
      router.refresh();
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="cms-login-page">
      <section className="cms-login-card">
        <a href="/" className="cms-login-brand" aria-label="BioQuest Pathlabs home">
          <img src="/logo.png" alt="BioQuest Pathlabs" />
        </a>
        <h1>Sign in</h1>
        <form onSubmit={handleSubmit} className="cms-login-form">
          <label className="cms-field"><span>Email address</span><input type="email" autoComplete="username" required value={email} onChange={(event) => setEmail(event.target.value)} /></label>
          <label className="cms-field"><span>Password</span><input type="password" autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} /></label>
          {error && <p className="cms-login-error" role="alert">{error}</p>}
          <button className="cms-button primary cms-login-submit" type="submit" disabled={loading}>{loading ? "Signing in…" : "Sign in"}</button>
        </form>
      </section>
    </main>
  );
}
