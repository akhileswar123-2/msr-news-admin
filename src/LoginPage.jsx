import { useState } from "react";
import "./LoginPage.css";

function LoginPage({ onLogin }) {
  const [authMode, setAuthMode] = useState("signup");
  const [showPassword, setShowPassword] = useState(false);
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [fullName, setFullName] = useState("");
  const [userId, setUserId] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [resetUserId, setResetUserId] = useState("");
  const [message, setMessage] = useState("");
  const [resetMessage, setResetMessage] = useState("");

  const handleLogin = (event) => {
    event.preventDefault();
    if (!userId.trim() || !password.trim()) {
      setMessage("Please enter your email address and password.");
      return;
    }

    setMessage("");
    onLogin();
  };

  const handleSignup = (event) => {
    event.preventDefault();
    if (!fullName.trim() || !userId.trim() || !password.trim() || !confirmPassword.trim()) {
      setMessage("Please complete all fields.");
      return;
    }
    if (password !== confirmPassword) {
      setMessage("Passwords do not match.");
      return;
    }

    setMessage("");
    onLogin();
  };

  const changeAuthMode = (mode) => {
    setAuthMode(mode);
    setMessage("");
    setShowForgotPassword(false);
  };

  const handleForgotPassword = (event) => {
    event.preventDefault();
    if (!resetUserId.trim()) {
      setResetMessage("Please enter your email address.");
      return;
    }
    setResetMessage("Password reset is not configured. Please contact your administrator.");
  };

  return (
    <div className="login-page">
      <section className="login-left">
        <img
          className="login-art"
          src="/login-newsroom-art.png"
          alt="MSR News 24x7 Admin Panel. Manage, monitor and grow: manage news, publish updates and grow your audience."
        />
      </section>

      <section className="login-right">
        <div className="trusted-news">Trusted News. <span>Always.</span></div>
        <div className="login-card">
          <div className="mobile-brand"><div className="brand-logo">MSR</div><h2>MSR NEWS</h2></div>

          {!showForgotPassword ? (
            <>
              <div className="auth-switcher" role="group" aria-label="Admin account access">
                <button
                  type="button"
                  aria-pressed={authMode === "signup"}
                  className={authMode === "signup" ? "active" : ""}
                  onClick={() => changeAuthMode("signup")}
                >
                  Sign Up
                </button>
                <button
                  type="button"
                  aria-pressed={authMode === "signin"}
                  className={authMode === "signin" ? "active" : ""}
                  onClick={() => changeAuthMode("signin")}
                >
                  Sign In
                </button>
              </div>
              <div className="login-heading">
                <div className="login-shield" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none">
                    <path d="M12 3 19 6v5c0 4.7-2.9 8-7 10-4.1-2-7-5.3-7-10V6l7-3Z" />
                    <path d="m9 12 2 2 4-4" />
                  </svg>
                </div>
                <h1>Admin <span>{authMode === "signup" ? "Sign Up" : "Sign In"}</span></h1>
                <p>
                  {authMode === "signup"
                    ? "Demo only — account details are not saved."
                    : "Sign in to access the MSR NEWS Admin Panel"}
                </p>
              </div>
              {authMode === "signup" ? (
                <form onSubmit={handleSignup}>
                  <div className="form-group">
                    <label htmlFor="signupName">Full Name</label>
                    <input id="signupName" type="text" autoComplete="name" placeholder="Enter your full name" value={fullName} onChange={(event) => setFullName(event.target.value)} required />
                  </div>
                  <div className="form-group">
                    <label htmlFor="userId">Email Address</label>
                    <div className="input-wrap">
                      <span className="field-icon" aria-hidden="true">
                        <svg viewBox="0 0 24 24" fill="none">
                          <rect x="3" y="5" width="18" height="14" rx="2" />
                          <path d="m4 7 8 6 8-6" />
                        </svg>
                      </span>
                      <input id="userId" type="email" autoComplete="email" placeholder="Enter your email address" value={userId} onChange={(event) => setUserId(event.target.value)} required />
                    </div>
                  </div>
                  <div className="form-group">
                    <label htmlFor="password">Password</label>
                    <div className="password-wrapper">
                      <span className="field-icon" aria-hidden="true">
                        <svg viewBox="0 0 24 24" fill="none">
                          <rect x="4" y="10" width="16" height="11" rx="2" />
                          <path d="M8 10V7a4 4 0 0 1 8 0v3" />
                        </svg>
                      </span>
                      <input id="password" type={showPassword ? "text" : "password"} autoComplete="new-password" placeholder="Create a password" value={password} onChange={(event) => setPassword(event.target.value)} required />
                      <button type="button" className="show-password" aria-label={showPassword ? "Hide password" : "Show password"} onClick={() => setShowPassword(!showPassword)}>
                        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                          <path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12Z" />
                          <circle cx="12" cy="12" r="2.5" />
                        </svg>
                      </button>
                    </div>
                  </div>
                  <div className="form-group">
                    <label htmlFor="confirmPassword">Confirm Password</label>
                    <input id="confirmPassword" type={showPassword ? "text" : "password"} autoComplete="new-password" placeholder="Re-enter your password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} required />
                  </div>
                  {message && <div className="login-message" role="alert">{message}</div>}
                  <button type="submit" className="login-button">Create Demo Account <span>→</span></button>
                </form>
              ) : (
                <form onSubmit={handleLogin}>
                  <div className="form-group">
                    <label htmlFor="userId">Email Address</label>
                    <div className="input-wrap">
                      <span className="field-icon" aria-hidden="true">
                        <svg viewBox="0 0 24 24" fill="none">
                          <rect x="3" y="5" width="18" height="14" rx="2" />
                          <path d="m4 7 8 6 8-6" />
                        </svg>
                      </span>
                      <input id="userId" type="email" autoComplete="username" placeholder="Enter your email address" value={userId} onChange={(event) => setUserId(event.target.value)} required />
                    </div>
                  </div>
                  <div className="form-group">
                    <label htmlFor="password">Password</label>
                    <div className="password-wrapper">
                      <span className="field-icon" aria-hidden="true">
                        <svg viewBox="0 0 24 24" fill="none">
                          <rect x="4" y="10" width="16" height="11" rx="2" />
                          <path d="M8 10V7a4 4 0 0 1 8 0v3" />
                        </svg>
                      </span>
                      <input id="password" type={showPassword ? "text" : "password"} autoComplete="current-password" placeholder="Enter your password" value={password} onChange={(event) => setPassword(event.target.value)} required />
                      <button type="button" className="show-password" aria-label={showPassword ? "Hide password" : "Show password"} onClick={() => setShowPassword(!showPassword)}>
                        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                          <path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12Z" />
                          <circle cx="12" cy="12" r="2.5" />
                        </svg>
                      </button>
                    </div>
                  </div>
                  <div className="login-form-actions">
                    <button type="button" className="forgot-button" onClick={() => { setShowForgotPassword(true); setResetMessage(""); }}>
                      Forgot Password?
                    </button>
                  </div>
                  {message && <div className="login-message" role="alert">{message}</div>}
                  <button type="submit" className="login-button">Sign In <span>→</span></button>
                </form>
              )}
              <div className="security-note"><span>Only Authorized Personnel</span></div>
            </>
          ) : (
            <div className="forgot-panel">
              <div className="login-shield" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none">
                  <path d="M12 3 19 6v5c0 4.7-2.9 8-7 10-4.1-2-7-5.3-7-10V6l7-3Z" />
                  <path d="m9 12 2 2 4-4" />
                </svg>
              </div>
              <h1>Forgot Password?</h1>
              <p>Enter your email address to request a password reset.</p>
              <form onSubmit={handleForgotPassword}>
                <div className="form-group">
                  <label htmlFor="resetUserId">Email Address</label>
                  <input id="resetUserId" type="text" inputMode="email" autoComplete="email" placeholder="Enter your email address" value={resetUserId} onChange={(event) => setResetUserId(event.target.value)} />
                </div>
                {resetMessage && <div className="login-message">{resetMessage}</div>}
                <button type="submit" className="login-button">Submit Request</button>
              </form>
              <button type="button" className="back-login-button" onClick={() => { setShowForgotPassword(false); setAuthMode("signin"); setResetMessage(""); }}>← Back to Sign In</button>
            </div>
          )}
        </div>
        <div className="right-footer">© 2026 MSR NEWS 24x7. All rights reserved.</div>
      </section>
    </div>
  );
}

export default LoginPage;
