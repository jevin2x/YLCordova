import { useRef, useState } from "react";
import { useApp } from "../context/AppContext";

function formatDate(value: string | number) {
  if (!value) return "—";
  const d = typeof value === "number" ? new Date(value) : new Date(value);
  if (Number.isNaN(d.getTime())) return String(value);
  return d.toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" });
}

export default function Home() {
  const { user, logout, updatePhoto } = useApp();
  const fileRef = useRef<HTMLInputElement>(null);
  const [photoError, setPhotoError] = useState("");

  if (!user) return null;

  const fullName = `${user.firstName} ${user.lastName}`.trim();
  const initials = `${(user.firstName[0] || "").toUpperCase()}${(user.lastName[0] || "").toUpperCase()}` || "?";

  const onPickPhoto = async (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setPhotoError("Please choose an image file.");
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setPhotoError("Image must be 2MB or smaller.");
      return;
    }
    setPhotoError("");
    const reader = new FileReader();
    reader.onload = async () => {
      const data = String(reader.result || "");
      const res = await updatePhoto(data);
      if (!res.ok) setPhotoError(res.error || "Could not update photo.");
    };
    reader.readAsDataURL(file);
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

          <div className="profile-hero">
            <button
              type="button"
              className="avatar-button"
              onClick={() => fileRef.current?.click()}
              title="Change profile picture"
              aria-label="Change profile picture"
            >
              {user.photo ? (
                <img className="avatar-img" src={user.photo} alt={fullName} />
              ) : (
                <span className="avatar-initials">{initials}</span>
              )}
              <span className="avatar-badge">Change</span>
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              className="sr-only"
              onChange={(e) => {
                void onPickPhoto(e.target.files?.[0]);
                e.target.value = "";
              }}
            />
            <div className="profile-hero-text">
              <p className="welcome-label">Welcome</p>
              <h2 className="welcome-name">{fullName || "Friend"}</h2>
              <p className="welcome-role">{user.role === "volunteer" ? "Volunteer Leader" : "Campaigner"}</p>
              {photoError && <p className="error photo-error">{photoError}</p>}
            </div>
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
              <span className="info-value">{formatDate(user.createdAt)}</span>
            </div>
          </div>
        </div>

        <p className="copyright">YoungLife Cordova</p>
      </main>
    </div>
  );
}
