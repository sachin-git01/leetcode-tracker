import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { BrandMark, LogOutIcon } from "./Icons";

const Navbar = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const [showConfirmSignOut, setShowConfirmSignOut] = useState(false);
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape" && showConfirmSignOut) {
        setShowConfirmSignOut(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [showConfirmSignOut]);

  return (
    <>
      <header className="app-navbar">
        <div className="navbar-inner">
          <div className="navbar-brand">
            <div className="brand-icon-wrapper">
              <BrandMark size={16} />
            </div>
            <span className="brand-title">
              LeetCode <span className="brand-accent">Tracker</span>
            </span>
          </div>

          <div className="navbar-actions">
            {isAuthenticated && user && (
              <div className="user-profile-badge">
                <div className="user-avatar-wrapper">
                  {user.picture && !imgError ? (
                    <img
                      src={user.picture}
                      alt={user.name}
                      className="user-avatar"
                      referrerPolicy="no-referrer"
                      onError={() => setImgError(true)}
                    />
                  ) : (
                    <div className="user-avatar-initials">
                      {user.name ? user.name.charAt(0).toUpperCase() : "U"}
                    </div>
                  )}
                  <span className="user-status-dot" title="Synced with MongoDB Atlas" />
                </div>

                <div className="user-meta">
                  <span className="user-name" title={user.name}>
                    {user.name}
                  </span>
                  <span className="user-email" title={user.email}>
                    {user.email}
                  </span>
                </div>

                <button
                  type="button"
                  className="sign-out-btn"
                  onClick={() => setShowConfirmSignOut(true)}
                  title="Sign out"
                >
                  <LogOutIcon size={13} />
                  <span>Sign out</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {showConfirmSignOut && (
        <div className="modal-overlay" onClick={() => setShowConfirmSignOut(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-icon-badge danger">
              <LogOutIcon size={18} />
            </div>
            <h3>Sign out of your workspace?</h3>
            <p>
              You are currently signed in as <strong>{user?.email || "your account"}</strong>.
            </p>
            <div className="modal-buttons">
              <button
                type="button"
                className="modal-cancel-btn"
                onClick={() => setShowConfirmSignOut(false)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="modal-confirm-btn"
                onClick={() => {
                  setShowConfirmSignOut(false);
                  logout();
                }}
              >
                Sign out
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Navbar;
