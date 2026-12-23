import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { api, AUTH_TOKEN_KEY, AUTH_USER_KEY } from "../services/api";
import type { AuthUser } from "../services/types";

type Session = {
  token: string;
  user: AuthUser;
};

type AuthGateProps = {
  children: ReactNode;
};

function readSession(): Session | null {
  const token = localStorage.getItem(AUTH_TOKEN_KEY);
  const rawUser = localStorage.getItem(AUTH_USER_KEY);

  if (!token || !rawUser) return null;

  try {
    const user = JSON.parse(rawUser) as AuthUser;
    if (!user.email || !user.fullName || !user.role) return null;
    return { token, user };
  } catch {
    localStorage.removeItem(AUTH_TOKEN_KEY);
    localStorage.removeItem(AUTH_USER_KEY);
    return null;
  }
}

export default function AuthGate({ children }: AuthGateProps) {
  const [session, setSession] = useState<Session | null>(() => readSession());
  const [mode, setMode] = useState<"login" | "register">("login");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    const handleUnauthorized = () => {
      localStorage.removeItem(AUTH_TOKEN_KEY);
      localStorage.removeItem(AUTH_USER_KEY);
      setSession(null);
      setNotice("Your session has expired. Please sign in again.");
    };

    window.addEventListener("smartstay:unauthorized", handleUnauthorized);
    return () => {
      window.removeEventListener("smartstay:unauthorized", handleUnauthorized);
    };
  }, []);

  function logout() {
    localStorage.removeItem(AUTH_TOKEN_KEY);
    localStorage.removeItem(AUTH_USER_KEY);
    setSession(null);
    setPassword("");
    setMode("login");
    setError("");
    setNotice("You have been signed out.");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setNotice("");

    let accountCreated = false;
    const normalizedEmail = email.trim().toLowerCase();

    try {
      if (mode === "register") {
        await api.register({
          fullName: fullName.trim(),
          email: normalizedEmail,
          password,
        });
        accountCreated = true;
      }

      const result = await api.login({
        email: normalizedEmail,
        password,
      });

      const nextSession: Session = {
        token: result.accessToken,
        user: result.user,
      };

      localStorage.setItem(AUTH_TOKEN_KEY, nextSession.token);
      localStorage.setItem(AUTH_USER_KEY, JSON.stringify(nextSession.user));
      setSession(nextSession);
      setPassword("");
    } catch (err) {
      if (accountCreated) {
        setMode("login");
        setPassword("");
        setNotice("Your account was created. Please sign in.");
      } else {
        setError(err instanceof Error ? err.message : "Authentication failed. Please try again.");
      }
    } finally {
      setBusy(false);
    }
  }

  if (session) {
    const roleLabel = String(session.user.role).replace(/^ROLE_/, "");

    return (
      <>
        {children}
        <div className="auth-session-pill">
          <div className="auth-session-info">
            <strong>{session.user.fullName}</strong>
            <span>{roleLabel}</span>
          </div>
          <button type="button" onClick={logout} className="auth-logout-button">
            Sign out
          </button>
        </div>
      </>
    );
  }

  return (
    <main className="auth-screen">
      <section className="auth-card">
        <div className="auth-brand">
          <span className="auth-brand-mark">S</span>
          <span>SMARTSTAY</span>
        </div>

        <p className="auth-eyebrow">YOUR HOTEL, YOUR STAY</p>
        <h1>{mode === "login" ? "Welcome back" : "Create your account"}</h1>
        <p className="auth-description">
          {mode === "login"
            ? "Sign in to manage your hotel reservations."
            : "Register as a customer to start booking your stay."}
        </p>

        <form className="auth-form" onSubmit={handleSubmit}>
          {mode === "register" && (
            <label className="auth-field">
              <span>Full name</span>
              <input
                type="text"
                value={fullName}
                onChange={(event) => setFullName(event.target.value)}
                placeholder="Your full name"
                autoComplete="name"
                required
              />
            </label>
          )}

          <label className="auth-field">
            <span>Email address</span>
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@example.com"
              autoComplete="email"
              required
            />
          </label>

          <label className="auth-field">
            <span>Password</span>
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Enter your password"
              autoComplete={mode === "login" ? "current-password" : "new-password"}
              minLength={8}
              maxLength={72}
              required
            />
          </label>

          {error && <p className="auth-error">{error}</p>}
          {notice && <p className="auth-notice">{notice}</p>}

          <button className="auth-submit" type="submit" disabled={busy}>
            {busy
              ? "Please wait..."
              : mode === "login"
                ? "Sign in"
                : "Create account"}
          </button>
        </form>

        <div className="auth-switch">
          {mode === "login" ? "New to SmartStay?" : "Already have an account?"}
          <button
            type="button"
            onClick={() => {
              setMode(mode === "login" ? "register" : "login");
              setError("");
              setNotice("");
            }}
          >
            {mode === "login" ? "Create account" : "Sign in"}
          </button>
        </div>

        <p className="auth-footer">SmartStay · Hotel Reservation Platform</p>
      </section>
    </main>
  );
}
