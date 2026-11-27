import { useState } from "react";
import { GoogleLogin } from "@react-oauth/google";
import { useAuth } from "../context/AuthContext";
import {
  AlertIcon,
  BrandMark,
  CheckIcon,
  ExternalLinkIcon,
  NoteIcon,
  StarIcon,
} from "./Icons";

const SAMPLE_ROWS = [
  { id: "146", title: "LRU Cache", topic: "HashMap", difficulty: "Medium", starred: true, hasNote: true },
  { id: "200", title: "Number of Islands", topic: "Graph", difficulty: "Medium", starred: false, hasNote: true },
  { id: "42", title: "Trapping Rain Water", topic: "Two Pointers", difficulty: "Hard", starred: true, hasNote: false },
  { id: "1", title: "Two Sum", topic: "Array", difficulty: "Easy", starred: false, hasNote: false },
];

const LandingHero = () => {
  const { loginWithGoogle } = useAuth();
  const [errorMsg, setErrorMsg] = useState("");

  const handleGoogleSuccess = async (credentialResponse) => {
    try {
      setErrorMsg("");
      await loginWithGoogle(credentialResponse.credential);
    } catch (err) {
      setErrorMsg(err.message || "Failed to sign in with Google.");
    }
  };

  const handleGoogleError = () => {
    setErrorMsg("Google Sign-In was cancelled or failed.");
  };

  return (
    <div className="landing-screen">
      <header className="landing-topbar">
        <div className="navbar-brand">
          <div className="brand-icon-wrapper">
            <BrandMark size={16} />
          </div>
          <span className="brand-title">
            LeetCode <span className="brand-accent">Tracker</span>
          </span>
        </div>
        <span className="landing-env-tag">Personal DSA Log</span>
      </header>

      <main className="landing-grid">
        <section className="landing-copy">
          <p className="landing-eyebrow">Built for consistent interview prep</p>
          <h1 className="landing-title">
            Track solved LeetCode problems in one place.
          </h1>
          <p className="landing-subtitle">
            Log by ID, title, or URL—organize by DSA topic, attach study notes, and export portable backups.
          </p>

          <div className="landing-cta-box">
            {errorMsg && (
              <div className="cta-error-chip">
                <AlertIcon size={14} />
                <span>{errorMsg}</span>
              </div>
            )}
            <div className="google-login-frame">
              <GoogleLogin
                onSuccess={handleGoogleSuccess}
                onError={handleGoogleError}
                theme="filled_black"
                shape="pill"
                text="continue_with"
                size="large"
                width="260"
              />
            </div>
            <span className="landing-cta-note">
              Synced per account via MongoDB Atlas.
            </span>
          </div>

          <ul className="landing-feature-list">
            <li>
              <CheckIcon size={13} />
              <span>4,100+ Problem Catalog</span>
            </li>
            <li>
              <CheckIcon size={13} />
              <span>35+ DSA Topics</span>
            </li>
            <li>
              <CheckIcon size={13} />
              <span>Notes &amp; Favorites</span>
            </li>
            <li>
              <CheckIcon size={13} />
              <span>PDF Export &amp; Restore</span>
            </li>
          </ul>
        </section>

        <section className="landing-preview" aria-label="Workspace preview">
          <div className="preview-window">
            <div className="preview-window-bar">
              <div className="preview-dots" aria-hidden="true">
                <span />
                <span />
                <span />
              </div>
              <span className="preview-window-title">solved-repository</span>
              <span className="preview-kbd">/ to add</span>
            </div>

            <div className="preview-stats-row">
              <div className="preview-stat">
                <span className="preview-stat-label">Total</span>
                <span className="preview-stat-val">148</span>
              </div>
              <div className="preview-stat">
                <span className="preview-stat-label">Easy</span>
                <span className="preview-stat-val easy">54</span>
              </div>
              <div className="preview-stat">
                <span className="preview-stat-label">Medium</span>
                <span className="preview-stat-val medium">72</span>
              </div>
              <div className="preview-stat">
                <span className="preview-stat-label">Hard</span>
                <span className="preview-stat-val hard">22</span>
              </div>
            </div>

            <div className="preview-progress-bar">
              <span className="segment-easy" style={{ width: "36%" }} />
              <span className="segment-medium" style={{ width: "49%" }} />
              <span className="segment-hard" style={{ width: "15%" }} />
            </div>

            <div className="preview-rows">
              {SAMPLE_ROWS.map((row) => (
                <div className="preview-row" key={row.id}>
                  <span className={`preview-star ${row.starred ? "active" : ""}`}>
                    <StarIcon size={13} filled={row.starred} />
                  </span>
                  <div className="preview-row-main">
                    <span className="preview-row-id">#{row.id}</span>
                    <span className="preview-row-title">{row.title}</span>
                    <ExternalLinkIcon size={11} />
                  </div>
                  <span className="preview-row-topic">{row.topic}</span>
                  <span className={`diff-chip ${row.difficulty.toLowerCase()}`}>
                    <span className="diff-dot" />
                    {row.difficulty}
                  </span>
                  <span className={`preview-note-tag ${row.hasNote ? "active" : ""}`}>
                    <NoteIcon size={11} />
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};

export default LandingHero;
