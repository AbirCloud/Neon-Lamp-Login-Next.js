"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import {
  authAdapter,
  getPasswordStrength,
  OAUTH_PROVIDERS,
  OAuthProvider,
} from "@/lib/auth";

interface LoginCardProps {
  isOn: boolean;
  onRequestLampOn: () => void;
  onShowToast: (message: string) => void;
}

type AuthTab = "signin" | "register";

export default function LoginCard({ isOn, onRequestLampOn, onShowToast }: LoginCardProps) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const fullNameInputRef = useRef<HTMLInputElement | null>(null);
  const userInputRef = useRef<HTMLInputElement | null>(null);
  const passInputRef = useRef<HTMLInputElement | null>(null);
  const confirmPassInputRef = useRef<HTMLInputElement | null>(null);

  const [activeTab, setActiveTab] = useState<AuthTab>("signin");
  const [fullName, setFullName] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [errorField, setErrorField] = useState<"name" | "user" | "pass" | "confirm" | null>(null);
  const [errorMessage, setErrorMessage] = useState("");
  const [submitState, setSubmitState] = useState<"idle" | "loading" | "success">("idle");
  const [loadingProvider, setLoadingProvider] = useState<OAuthProvider | null>(null);
  const [successMessage, setSuccessMessage] = useState("");
  const [showSuccessOverlay, setShowSuccessOverlay] = useState(false);

  const passwordStrength = activeTab === "register" ? getPasswordStrength(password) : null;

  // Animate login card appearance when lamp turns on/off
  useEffect(() => {
    const card = cardRef.current;
    if (!card) return;

    gsap.killTweensOf([card, "#loginCard *"]);

    if (isOn) {
      gsap.fromTo(
        card,
        { y: 24, scale: 0.96, opacity: 0 },
        { y: 0, scale: 1, opacity: 1, duration: 0.5, ease: "power2.out" }
      );
      gsap.fromTo(
        ".card-header, .auth-tabs, .form-group, .options-row, .submit-btn, .auth-divider, .social-row",
        { y: 14, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.45, stagger: 0.04, ease: "power2.out", delay: 0.08 }
      );
    } else {
      gsap.to(card, {
        y: 16,
        opacity: 0,
        scale: 0.96,
        duration: 0.22,
        ease: "power2.in",
        onComplete: () => {
          gsap.set(card, { clearProps: "all" });
        },
      });
      gsap.set(card, { rotateX: 0, rotateY: 0 });
    }
  }, [isOn]);

  const handleTabSwitch = (tab: AuthTab) => {
    if (tab === activeTab) return;
    setActiveTab(tab);
    setErrorMessage("");
    setErrorField(null);

    gsap.fromTo(
      ".card-title, .card-subtitle",
      { opacity: 0.6, y: -4 },
      { opacity: 1, y: 0, duration: 0.3, ease: "power2.out" }
    );
  };

  const triggerShake = () => {
    const card = cardRef.current;
    if (!card) return;
    card.classList.remove("shake");
    void card.offsetWidth;
    card.classList.add("shake");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!isOn) {
      onRequestLampOn();
      return;
    }

    const trimmedName = fullName.trim();
    const trimmedUser = username.trim();

    if (activeTab === "register") {
      if (trimmedName.length < 2) {
        setErrorField("name");
        setErrorMessage("Please enter your full name (at least 2 characters).");
        triggerShake();
        fullNameInputRef.current?.focus();
        return;
      }

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(trimmedUser)) {
        setErrorField("user");
        setErrorMessage("Please enter a valid email address.");
        triggerShake();
        userInputRef.current?.focus();
        return;
      }
    } else if (trimmedUser.length < 3) {
      setErrorField("user");
      setErrorMessage("Please enter a username or email (at least 3 characters).");
      triggerShake();
      userInputRef.current?.focus();
      return;
    }

    if (password.length < 6) {
      setErrorField("pass");
      setErrorMessage("Password must be at least 6 characters long.");
      triggerShake();
      passInputRef.current?.focus();
      return;
    }

    if (activeTab === "register") {
      if (password !== confirmPassword) {
        setErrorField("confirm");
        setErrorMessage("Passwords do not match.");
        triggerShake();
        confirmPassInputRef.current?.focus();
        return;
      }

      if (!acceptTerms) {
        setErrorField(null);
        setErrorMessage("Please accept the Terms of Service & Privacy Policy.");
        triggerShake();
        return;
      }
    }

    setErrorField(null);
    setErrorMessage("");
    setSubmitState("loading");

    const result =
      activeTab === "register"
        ? await authAdapter.signUp({ fullName: trimmedName, email: trimmedUser, password })
        : await authAdapter.signIn({ identifier: trimmedUser, password, rememberMe });

    if (!result.ok) {
      setSubmitState("idle");
      setErrorMessage(result.message || "Authentication failed. Please try again.");
      triggerShake();
      return;
    }

    setSuccessMessage(
      result.message ||
        (activeTab === "register"
          ? `Welcome, ${trimmedName}! Your account is ready.`
          : `Welcome back, ${trimmedUser}! Your workspace is ready.`)
    );
    setSubmitState("success");
    setTimeout(() => {
      setShowSuccessOverlay(true);
      setSubmitState("idle");
    }, 550);
  };

  const handleOAuthSignIn = async (provider: OAuthProvider) => {
    if (loadingProvider) return;
    setLoadingProvider(provider);
    try {
      const result = await authAdapter.signInWithProvider(provider);
      if (result.message) {
        onShowToast(result.message);
      }
    } finally {
      setLoadingProvider(null);
    }
  };

  const handleForgotPassword = async (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    const result = await authAdapter.requestPasswordReset(username.trim());
    if (result.message) {
      onShowToast(result.message);
    }
  };

  const handleResetDemo = () => {
    setShowSuccessOverlay(false);
    setFullName("");
    setUsername("");
    setPassword("");
    setConfirmPassword("");
    setAcceptTerms(false);
    setErrorField(null);
    setErrorMessage("");
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isOn) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const stage = stageRef.current;
    const card = cardRef.current;
    if (!stage || !card) return;

    const rect = stage.getBoundingClientRect();
    const x = e.clientX - rect.left - rect.width / 2;
    const y = e.clientY - rect.top - rect.height / 2;

    gsap.to(card, {
      rotateX: -(y / rect.height) * 9,
      rotateY: (x / rect.width) * 9,
      duration: 0.5,
      ease: "power1.out",
      transformPerspective: 900,
    });
  };

  const handleMouseLeave = () => {
    if (!cardRef.current) return;
    gsap.to(cardRef.current, {
      rotateX: 0,
      rotateY: 0,
      duration: 0.7,
      ease: "power2.out",
    });
  };

  return (
    <div
      className="form-stage"
      ref={stageRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      <div className="login-card" id="loginCard" ref={cardRef}>
        <div className="card-header">
          <h1 className="card-title">{activeTab === "signin" ? "Welcome" : "Sign Up"}</h1>
          <p className="card-subtitle">
            {activeTab === "signin"
              ? "Sign in to continue to your account"
              : "Create an account to get started"}
          </p>
        </div>

        <div className="auth-tabs" data-active={activeTab}>
          <button
            type="button"
            className={`auth-tab${activeTab === "signin" ? " active" : ""}`}
            id="tabSignIn"
            onClick={() => handleTabSwitch("signin")}
          >
            Sign In
          </button>
          <button
            type="button"
            className={`auth-tab${activeTab === "register" ? " active" : ""}`}
            id="tabRegister"
            onClick={() => handleTabSwitch("register")}
          >
            Sign Up
          </button>
          <div className="tab-slider" id="tabSlider" />
        </div>

        <form className="auth-form" id="authForm" autoComplete="off" noValidate onSubmit={handleSubmit}>
          {errorMessage && (
            <div className="form-error" id="formError" role="alert" aria-live="polite">
              {errorMessage}
            </div>
          )}

          {activeTab === "register" && (
            <div className="form-group">
              <label htmlFor="fullNameField">Full Name</label>
              <div className={`input-wrapper${errorField === "name" ? " has-error" : ""}`}>
                <svg className="field-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                  <circle cx="12" cy="7" r="4" />
                </svg>
                <input
                  ref={fullNameInputRef}
                  type="text"
                  id="fullNameField"
                  placeholder="Enter your full name"
                  value={fullName}
                  onChange={(e) => {
                    setFullName(e.target.value);
                    if (errorMessage) {
                      setErrorMessage("");
                      setErrorField(null);
                    }
                  }}
                  required
                />
              </div>
            </div>
          )}

          <div className="form-group">
            <label htmlFor="userField">
              {activeTab === "register" ? "Email Address" : "Username or Email"}
            </label>
            <div className={`input-wrapper${errorField === "user" ? " has-error" : ""}`}>
              <svg className="field-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                {activeTab === "register" ? (
                  <>
                    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                    <polyline points="22,6 12,13 2,6" />
                  </>
                ) : (
                  <>
                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                    <circle cx="12" cy="7" r="4" />
                  </>
                )}
              </svg>
              <input
                ref={userInputRef}
                type={activeTab === "register" ? "email" : "text"}
                id="userField"
                placeholder={activeTab === "register" ? "you@example.com" : "Enter username or email"}
                value={username}
                onChange={(e) => {
                  setUsername(e.target.value);
                  if (errorMessage) {
                    setErrorMessage("");
                    setErrorField(null);
                  }
                }}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <div className="label-row">
              <label htmlFor="passField">Password</label>
              {activeTab === "signin" && (
                <a
                  href="#"
                  className="forgot-link"
                  id="forgotLink"
                  onClick={handleForgotPassword}
                >
                  Forgot?
                </a>
              )}
            </div>
            <div className={`input-wrapper${errorField === "pass" ? " has-error" : ""}`}>
              <svg className="field-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                <path d="M7 11V7a5 5 0 0 1 10 0v4" />
              </svg>
              <input
                ref={passInputRef}
                type={showPassword ? "text" : "password"}
                id="passField"
                placeholder="Enter password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (errorMessage) {
                    setErrorMessage("");
                    setErrorField(null);
                  }
                }}
                required
              />
              <button
                type="button"
                className="eye-toggle"
                id="eyeToggle"
                aria-label="Toggle password visibility"
                onClick={() => setShowPassword((prev) => !prev)}
              >
                <svg
                  className={`eye-icon eye-show${showPassword ? " hidden" : ""}`}
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                  <circle cx="12" cy="12" r="3" />
                </svg>
                <svg
                  className={`eye-icon eye-hide${showPassword ? "" : " hidden"}`}
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
                  <line x1="1" y1="1" x2="23" y2="23" />
                </svg>
              </button>
            </div>

            {passwordStrength && passwordStrength.score > 0 && (
              <div className="strength-meter" aria-live="polite">
                <div className="strength-bars">
                  {[1, 2, 3, 4].map((level) => (
                    <span
                      key={level}
                      className={`strength-bar${passwordStrength.score >= level ? " active" : ""}`}
                      data-level={passwordStrength.score}
                    />
                  ))}
                </div>
                <span className="strength-label">{passwordStrength.label}</span>
              </div>
            )}
          </div>

          {activeTab === "register" && (
            <div className="form-group">
              <label htmlFor="confirmPassField">Confirm Password</label>
              <div className={`input-wrapper${errorField === "confirm" ? " has-error" : ""}`}>
                <svg className="field-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                  <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                </svg>
                <input
                  ref={confirmPassInputRef}
                  type={showPassword ? "text" : "password"}
                  id="confirmPassField"
                  placeholder="Re-enter password"
                  value={confirmPassword}
                  onChange={(e) => {
                    setConfirmPassword(e.target.value);
                    if (errorMessage) {
                      setErrorMessage("");
                      setErrorField(null);
                    }
                  }}
                  required
                />
              </div>
            </div>
          )}

          <div className="options-row">
            {activeTab === "signin" ? (
              <label className="custom-checkbox">
                <input
                  type="checkbox"
                  id="rememberMe"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                />
                <span className="checkbox-box">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                </span>
                <span className="checkbox-label">Remember me</span>
              </label>
            ) : (
              <label className="custom-checkbox">
                <input
                  type="checkbox"
                  id="acceptTerms"
                  checked={acceptTerms}
                  onChange={(e) => {
                    setAcceptTerms(e.target.checked);
                    if (errorMessage) {
                      setErrorMessage("");
                      setErrorField(null);
                    }
                  }}
                />
                <span className="checkbox-box">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                </span>
                <span className="checkbox-label">
                  I agree to the{" "}
                  <a
                    href="#"
                    className="terms-link"
                    onClick={(e) => {
                      e.preventDefault();
                      onShowToast("Demo mode: Link this to your /terms and /privacy pages.");
                    }}
                  >
                    Terms &amp; Privacy
                  </a>
                </span>
              </label>
            )}
          </div>

          <button
            type="submit"
            className="submit-btn"
            id="submitBtn"
            style={{ pointerEvents: submitState === "idle" ? "auto" : "none" }}
          >
            <span className="btn-glow-layer" />
            {submitState === "idle" && (
              <span className="btn-content">
                <span className="btn-text">
                  {activeTab === "signin" ? "Sign In" : "Create Account"}
                </span>
                <svg className="btn-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <line x1="5" y1="12" x2="19" y2="12" />
                  <polyline points="12 5 19 12 12 19" />
                </svg>
              </span>
            )}
            {submitState === "loading" && <div className="btn-spinner" id="btnSpinner" />}
            {submitState === "success" && (
              <div className="btn-success-icon" id="btnSuccess">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
              </div>
            )}
          </button>

          <div className="auth-divider">
            <span className="divider-line" />
            <span className="divider-text">or continue with</span>
            <span className="divider-line" />
          </div>

          <div className="social-row">
            {OAUTH_PROVIDERS.map(({ id, label }) => {
              const isLoading = loadingProvider === id;
              return (
                <button
                  key={id}
                  type="button"
                  className={`social-btn${isLoading ? " is-loading" : ""}`}
                  title={`Sign in with ${label}`}
                  aria-label={`Sign in with ${label}`}
                  aria-busy={isLoading}
                  onClick={() => handleOAuthSignIn(id)}
                >
                  {isLoading ? (
                    <span className="social-spinner" />
                  ) : id === "google" ? (
                    <svg viewBox="0 0 24 24">
                      <path
                        fill="#EA4335"
                        d="M12 5c1.6 0 3 .6 4.1 1.7l3.1-3.1C17.3 1.8 14.8 1 12 1 7.4 1 3.5 3.6 1.6 7.4l3.7 2.9C6.2 7.5 8.9 5 12 5z"
                      />
                      <path
                        fill="#4285F4"
                        d="M23.5 12.3c0-.8-.1-1.7-.2-2.3H12v4.5h6.5c-.3 1.5-1.1 2.8-2.4 3.7l3.7 2.9c2.2-2 3.7-5 3.7-8.8z"
                      />
                      <path
                        fill="#FBBC05"
                        d="M5.3 14.7c-.2-.7-.4-1.5-.4-2.7s.1-2 .4-2.7L1.6 6.4C.6 8.3 0 10.1 0 12s.6 3.7 1.6 5.6l3.7-2.9z"
                      />
                      <path
                        fill="#34A853"
                        d="M12 23c3.2 0 6-1.1 8-3l-3.7-2.9c-1.1.7-2.5 1.2-4.3 1.2-3.1 0-5.8-2.5-6.7-5.3L1.6 16c1.9 3.8 5.8 7 10.4 7z"
                      />
                    </svg>
                  ) : id === "github" ? (
                    <svg viewBox="0 0 24 24" fill="currentColor">
                      <path
                        fillRule="evenodd"
                        clipRule="evenodd"
                        d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
                      />
                    </svg>
                  ) : (
                    <svg viewBox="0 0 24 24" fill="currentColor">
                      <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.97 6.89c.63-.78 1.06-1.86.94-2.94-1 .04-2.13.67-2.77 1.45-.58.68-1.08 1.79-.94 2.84 1.12.09 2.14-.57 2.77-1.35z" />
                    </svg>
                  )}
                </button>
              );
            })}
          </div>
        </form>

        {showSuccessOverlay && (
          <div className="success-overlay" id="successOverlay">
            <div className="success-box">
              <div className="success-ring">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
              </div>
              <h3>{activeTab === "register" ? "Account Created Successfully" : "Signed In Successfully"}</h3>
              <p>{successMessage}</p>
              <button type="button" className="reset-demo-btn" id="resetDemoBtn" onClick={handleResetDemo}>
                Test Again
              </button>
            </div>

            {passwordStrength && passwordStrength.score > 0 && (
              <div className="strength-meter" aria-live="polite">
                <div className="strength-bars">
                  {[1, 2, 3, 4].map((level) => (
                    <span
                      key={level}
                      className={`strength-bar${passwordStrength.score >= level ? " active" : ""}`}
                      data-level={passwordStrength.score}
                    />
                  ))}
                </div>
                <span className="strength-label">{passwordStrength.label}</span>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
