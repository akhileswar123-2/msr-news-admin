import { useState } from "react";
import { loginAdmin, signupAdmin } from "./authApi.js";
import "./LoginPage.css";

function LoginPage({ onLogin, initialMessage = "" }) {
  const [authMode, setAuthMode] = useState("signin");
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [fullName, setFullName] = useState("");
  const [userId, setUserId] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [signupCode, setSignupCode] = useState("");
  const [resetUserId, setResetUserId] = useState("");
  const [message, setMessage] = useState(initialMessage);
  const [resetMessage, setResetMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleLogin = async (event) => {
    event.preventDefault();
    if (!userId.trim() || !password.trim()) {
      setMessage("Please enter your email address and password.");
      return;
    }

    setMessage("");
    setIsSubmitting(true);
    try {
      const profile = await loginAdmin({ email: userId.trim(), password });
      onLogin(profile);
    } catch (error) {
      setMessage(error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSignup = async (event) => {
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
    setIsSubmitting(true);
    try {
      const profile = await signupAdmin({
        name: fullName.trim(),
        email: userId.trim(),
        password,
        signupCode: signupCode.trim(),
      });
      onLogin(profile);
    } catch (error) {
      setMessage(error.message);
    } finally {
      setIsSubmitting(false);
    }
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

  const handleSocialLogin = (provider) => {
    setMessage(`${provider} sign-in is not connected in this demo.`);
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
        <div className="login-card">
          {!showForgotPassword ? (
            <>
              <h1 className="auth-title">{authMode === "signin" ? "Log In" : "Sign Up"}</h1>
              {authMode === "signin" && (
                <>
                  <div className="social-login-options">
                    <button type="button" className="social-login-button google" onClick={() => handleSocialLogin("Google")}>
                      <span className="social-provider-icon google-icon" aria-hidden="true">G</span>
                      Continue with Google
                    </button>
                    <button type="button" className="social-login-button" onClick={() => handleSocialLogin("Facebook")}>
                      <span className="social-provider-icon facebook-icon" aria-hidden="true">f</span>
                      Continue with Facebook
                    </button>
                    <button type="button" className="social-login-button" onClick={() => handleSocialLogin("Twitter")}>
                      <span className="social-provider-icon twitter-icon" aria-hidden="true">t</span>
                      Continue with Twitter
                    </button>
                  </div>
                  <div className="auth-divider"><span>or</span></div>
                </>
              )}
              <form className="auth-form" onSubmit={authMode === "signin" ? handleLogin : handleSignup}>
                {authMode === "signup" && (
                  <input
                    className="login-input"
                    id="signupName"
                    type="text"
                    autoComplete="name"
                    aria-label="Full name"
                    placeholder="Full Name"
                    value={fullName}
                    onChange={(event) => setFullName(event.target.value)}
                    required
                  />
                )}
                <input
                  className="login-input"
                  id="userId"
                  type="email"
                  autoComplete={authMode === "signin" ? "username" : "email"}
                  aria-label="Email address"
                  placeholder="Email Address"
                  value={userId}
                  onChange={(event) => setUserId(event.target.value)}
                  required
                />
                <input
                  className="login-input"
                  id="password"
                  type="password"
                  autoComplete={authMode === "signin" ? "current-password" : "new-password"}
                  aria-label="Password"
                  placeholder="Password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  required
                />
                {authMode === "signup" && (
                  <input
                    className="login-input"
                    id="confirmPassword"
                    type="password"
                    autoComplete="new-password"
                    aria-label="Confirm password"
                    placeholder="Confirm Password"
                    value={confirmPassword}
                    onChange={(event) => setConfirmPassword(event.target.value)}
                    required
                  />
                )}
                {authMode === "signup" && (
                  <input
                    className="login-input"
                    id="signupCode"
                    type="password"
                    autoComplete="off"
                    aria-label="Admin signup code"
                    placeholder="Admin Signup Code (if required)"
                    value={signupCode}
                    onChange={(event) => setSignupCode(event.target.value)}
                  />
                )}
                {authMode === "signin" && (
                  <div className="login-form-actions">
                    <button type="button" className="forgot-button" onClick={() => { setShowForgotPassword(true); setResetMessage(""); }}>
                      Forgot Password?
                    </button>
                  </div>
                )}
                {message && <div className="login-message" role="alert">{message}</div>}
                <button type="submit" className="login-button" disabled={isSubmitting}>
                  {isSubmitting ? "Please wait..." : authMode === "signin" ? "Log In" : "Sign Up"}
                </button>
              </form>
            </>
          ) : (
            <div className="forgot-panel">
              <h1 className="auth-title">Forgot Password?</h1>
              <p className="forgot-description">Enter your email address to request a password reset.</p>
              <form className="auth-form" onSubmit={handleForgotPassword}>
                <input
                  className="login-input"
                  id="resetUserId"
                  type="email"
                  autoComplete="email"
                  aria-label="Email address"
                  placeholder="Email Address"
                  value={resetUserId}
                  onChange={(event) => setResetUserId(event.target.value)}
                  required
                />
                {resetMessage && <div className="login-message" role="alert">{resetMessage}</div>}
                <button type="submit" className="login-button">Submit Request</button>
              </form>
              <button type="button" className="back-login-button" onClick={() => { setShowForgotPassword(false); setAuthMode("signin"); setResetMessage(""); }}>
                Back to Log In
              </button>
            </div>
          )}
        </div>
        {!showForgotPassword && (
          <p className="account-switch-prompt">
            {authMode === "signin" ? (
              <>
                Don&apos;t Have an account?{" "}
                <button type="button" onClick={() => changeAuthMode("signup")}>Signup Now.</button>
              </>
            ) : (
              <>
                Already have an account?{" "}
                <button type="button" onClick={() => changeAuthMode("signin")}>Log In.</button>
              </>
            )}
          </p>
        )}
      </section>
    </div>
  );
}

export default LoginPage;
