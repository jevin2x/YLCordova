import { useEffect, useState, type FormEvent } from "react";
import { useApp } from "../context/AppContext";

function formatDate(value: string | number) {
  if (!value) return "—";
  const d = typeof value === "number" ? new Date(value) : new Date(value);
  if (Number.isNaN(d.getTime())) return String(value);
  return d.toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" });
}

function formatCreated(value: string) {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleString(undefined, { year: "numeric", month: "long", day: "numeric", hour: "numeric", minute: "2-digit" });
}

export default function Home() {
  const { user, logout, updateProfile } = useApp();
  const [editing, setEditing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [saved, setSaved] = useState(false);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [contactNumber, setContactNumber] = useState("");
  const [birthday, setBirthday] = useState("");
  const [role, setRole] = useState<"campaigner" | "volunteer">("campaigner");
  const [password, setPassword] = useState("");

  useEffect(() => {
    if (!user) return;
    setFirstName(user.firstName);
    setLastName(user.lastName);
    setEmail(user.email);
    setContactNumber(user.contactNumber);
    setBirthday(user.birthday);
    setRole(user.role);
  }, [user]);

  if (!user) return null;

  const fullName = `${user.firstName} ${user.lastName}`.trim();

  const startEdit = () => {
    setFirstName(user.firstName);
    setLastName(user.lastName);
    setEmail(user.email);
    setContactNumber(user.contactNumber);
    setBirthday(user.birthday);
    setRole(user.role);
    setPassword("");
    setSaveError("");
    setSaved(false);
    setEditing(true);
  };

  const saveProfile = async (e: FormEvent) => {
    e.preventDefault();
    setSaveError("");
    setSaved(false);
    setBusy(true);
    const patch = { firstName, lastName, email, contactNumber, birthday, role, ...(password.trim() ? { password } : {}) };
    const res = await updateProfile(patch);
    setBusy(false);
    if (!res.ok) {
      setSaveError(res.error || "Could not update profile.");
      return;
    }
    setPassword("");
    setEditing(false);
    setSaved(true);
  };

  return (
    <div className="page">
      <div className="bg-shape bg-shape-a" />
      <div className="bg-shape bg-shape-b" />
      <main className="frame frame-wide">
        <div className="welcome-card">
          <div className="card-top">
            <div className="brand-block">
              <img className="hero-logo hero-logo-sm" src="/cordova.png" alt="Young Life Cordova" />
              <p className="subhead subhead-left">Volunteer Leaders &amp; Campaigners</p>
            </div>
            <button className="btn-ghost" onClick={() => void logout()}>
              Sign out
            </button>
          </div>

          <div className="profile-hero-text">
            <p className="welcome-label">Welcome</p>
            <h2 className="welcome-name">{fullName || "Friend"}</h2>
            <p className="welcome-role">{user.role === "volunteer" ? "Volunteer Leader" : "Campaigner"}</p>
          </div>

          <div className="info-grid">
            <div className="info-item">
              <span className="info-label">Email</span>
              <span className="info-value">{user.email}</span>
            </div>
            <div className="info-item">
              <span className="info-label">Contact number</span>
              <span className="info-value">{user.contactNumber || "—"}</span>
            </div>
            <div className="info-item">
              <span className="info-label">Birthday</span>
              <span className="info-value">{formatDate(user.birthday)}</span>
            </div>
            <div className="info-item">
              <span className="info-label">Member since</span>
              <span className="info-value">{formatCreated(user.createdAt)}</span>
            </div>
          </div>

          <div className="profile-edit">
            <div className="profile-edit-head">
              <div>
                <h3 className="profile-edit-title">Your information</h3>
                <p className="muted small-muted">Something wrong? Update your details here.</p>
              </div>
              {!editing && (
                <button type="button" className="btn-ghost" onClick={startEdit}>
                  Edit info
                </button>
              )}
            </div>

            {saved && !editing && <p className="notice">Profile updated.</p>}
            {saveError && <p className="error">{saveError}</p>}

            {editing && (
              <form className="form profile-form" onSubmit={saveProfile}>
                <div className="row">
                  <label>
                    <span>First name</span>
                    <input type="text" value={firstName} onChange={(e) => setFirstName(e.target.value)} required autoComplete="given-name" />
                  </label>
                  <label>
                    <span>Last name</span>
                    <input type="text" value={lastName} onChange={(e) => setLastName(e.target.value)} required autoComplete="family-name" />
                  </label>
                </div>
                <label>
                  <span>Gmail / Email</span>
                  <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" />
                </label>
                <div className="row">
                  <label>
                    <span>Contact number</span>
                    <input type="tel" value={contactNumber} onChange={(e) => setContactNumber(e.target.value)} required />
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
                      <input type="radio" name="edit-role" value="campaigner" checked={role === "campaigner"} onChange={() => setRole("campaigner")} />
                      <span className="role-dot" />
                      <span>Campaigner</span>
                    </label>
                    <label className={role === "volunteer" ? "role-option selected" : "role-option"}>
                      <input type="radio" name="edit-role" value="volunteer" checked={role === "volunteer"} onChange={() => setRole("volunteer")} />
                      <span className="role-dot" />
                      <span>Volunteer Leader</span>
                    </label>
                  </div>
                </label>
                <label>
                  <span>New password (leave blank to keep current)</span>
                  <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} minLength={6} autoComplete="new-password" placeholder="Enter new password" />
                </label>
                <div className="form-actions">
                  <button type="submit" className="btn-primary btn-inline" disabled={busy}>
                    {busy ? "Saving..." : "Save changes"}
                  </button>
                  <button type="button" className="btn-ghost" onClick={() => { setEditing(false); setSaveError(""); }}>
                    Cancel
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>

        <p className="copyright">YoungLife Cordova</p>
      </main>
    </div>
  );
}
