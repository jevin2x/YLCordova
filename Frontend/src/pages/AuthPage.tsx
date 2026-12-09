import { useEffect, useState, type FormEvent } from "react";
import { useApp } from "../context/AppContext";

type Mode = "signin" | "signup";

export default function AuthPage() {
  const { login, register } = useApp();
  const [mode, setMode] = useState<Mode>("signin");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);

  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [contactNumber, setContactNumber] = useState("");
  const [role, setRole] = useState<"campaigner" | "volunteer">("campaigner");
  const [birthday, setBirthday] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");

  useEffect(() => {
    setError("");
  }, [mode]);

  const submitLogin = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setNotice("");
    setBusy(true);
    const res = await login(loginEmail, loginPassword);
    setBusy(false);
    if (!res.ok) setError(res.error || "Invalid email or password.");
  };

  const submitSignup = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setNotice("");
    if (password !== confirm) {
      setError("Passwords do not match.");
      return;
    }
    setBusy(true);
    const res = await register({
      firstName,
      lastName,
      email,
      contactNumber,
      role,
      birthday,
      password,
    });
    setBusy(false);
    if (!res.ok) {
      setError(res.error || "Could not create account.");
      return;
    }
    setLoginEmail(email);
    setLoginPassword("");
    setFirstName("");
    setLastName("");
    setEmail("");
    setContactNumber("");
    setRole("campaigner");
    setBirthday("");
    setPassword("");
    setConfirm("");
    setMode("signin");
    setNotice("Account created. Please sign in.");
  };

  return (
    <div className="page">
      <div className="bg-shape bg-shape-a" />
      <div className="bg-shape bg-shape-b" />
      <main className="frame">
        <div className="card">
          <div className="card-brand">
            <img className="hero-logo" src="/cordova.png" alt="Young Life Cordova" />
            <p className="subhead">Volunteer Leaders &amp; Campaigners</p>
          </div>
          <div className="tabs" role="tablist" aria-label="Authentication">
            <button
              role="tab"
              aria-selected={mode === "signin"}
              className={mode === "signin" ? "tab active" : "tab"}
              onClick={() => setMode("signin")}
              type="button"
            >
              Sign in
            </button>
            <button
              role="tab"
              aria-selected={mode === "signup"}
              className={mode === "signup" ? "tab active" : "tab"}
              onClick={() => setMode("signup")}
              type="button"
            >
              Sign up
            </button>
          </div>

          {mode === "signin" ? (
            <form className="form" onSubmit={submitLogin}>
              <label>
                <span>Gmail / Email</span>
                <input
                  type="email"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder="you@gmail.com"
                  required
                  autoComplete="email"
                />
              </label>
              <label>
                <span>Password</span>
                <input
                  type="password"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="Enter your password"
                  required
                  autoComplete="current-password"
                />
              </label>
              {notice && <p className="notice">{notice}</p>}
              {error && <p className="error">{error}</p>}
              <button className="btn-primary" type="submit" disabled={busy}>
                {busy ? "Signing in..." : "Sign in"}
              </button>
            </form>
          ) : (
            <form className="form" onSubmit={submitSignup}>
              <div className="row">
                <label>
                  <span>First name</span>
                  <input
                    type="text"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    placeholder="First name"
                    required
                    autoComplete="given-name"
                  />
                </label>
                <label>
                  <span>Last name</span>
                  <input
                    type="text"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    placeholder="Last name"
                    required
                    autoComplete="family-name"
                  />
                </label>
              </div>
              <label>
                <span>Gmail / Email</span>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@gmail.com"
                  required
                  autoComplete="email"
                />
              </label>
              <div className="row">
                <label>
                  <span>Contact number</span>
                  <input
                    type="tel"
                    value={contactNumber}
                    onChange={(e) => setContactNumber(e.target.value)}
                    placeholder="09xx xxx xxxx"
                    required
                  />
                </label>
                <label>
                  <span>Birthday</span>
                  <input type="date" value={birthday} onChange={(e) => setBirthday(e.target.value)} required />
                </label>
              </div>
              <label>
                <span>I am a</span>
                <div className="role-group">
                  <label className={role === "campaigner" ? "role-option selected" : "role-option"}>
                    <input
                      type="radio"
                      name="role"
                      value="campaigner"
                      checked={role === "campaigner"}
                      onChange={() => setRole("campaigner")}
                    />
                    <span className="role-dot" />
                    <span>Campaigner</span>
                  </label>
                  <label className={role === "volunteer" ? "role-option selected" : "role-option"}>
                    <input
                      type="radio"
                      name="role"
                      value="volunteer"
                      checked={role === "volunteer"}
                      onChange={() => setRole("volunteer")}
                    />
                    <span className="role-dot" />
                    <span>Volunteer Leader</span>
                  </label>
                </div>
              </label>
              <div className="row">
                <label>
                  <span>Password</span>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Create a password"
                    required
                    minLength={6}
                    autoComplete="new-password"
                  />
                </label>
                <label>
                  <span>Confirm password</span>
                  <input
                    type="password"
                    value={confirm}
                    onChange={(e) => setConfirm(e.target.value)}
                    placeholder="Confirm password"
                    required
                    minLength={6}
                    autoComplete="new-password"
                  />
                </label>
              </div>
              {error && <p className="error">{error}</p>}
              <button className="btn-primary" type="submit" disabled={busy}>
                {busy ? "Creating account..." : "Create account"}
              </button>
            </form>
          )}

          <p className="footnote">
            {mode === "signin" ? (
              <>
                New here?{" "}
                <button type="button" className="link" onClick={() => setMode("signup")}>
                  Create an account
                </button>
              </>
            ) : (
              <>
                Already have an account?{" "}
                <button type="button" className="link" onClick={() => setMode("signin")}>
                  Sign in
                </button>
              </>
            )}
          </p>
        </div>
        <p className="copyright">YoungLife Cordova</p>
      </main>
    </div>
  );
}
