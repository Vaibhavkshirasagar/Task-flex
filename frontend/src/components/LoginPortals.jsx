import React, { useState } from "react";
import { ArrowRight, CheckCircle2, Lock, ShieldCheck, UserCheck, UserPlus } from "lucide-react";
import { api } from "../api/client";
import { LegalPages } from "./LegalPages";

export function LoginPortals({ onAuthenticated }) {
  const [portal, setPortal] = useState("manager"); // "manager" | "employee"
  const [authMode, setAuthMode] = useState("signin"); // "signin" | "register"
  const [legalView, setLegalView] = useState(""); // "" | "privacy" | "terms"

  // Sign In fields
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // Register fields (works for both Manager & Employee)
  const [regName, setRegName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [regJobTitle, setRegJobTitle] = useState("");
  const [regTeam, setRegTeam] = useState("Frontend Team");
  const [regPhone, setRegPhone] = useState("");
  const [regSkills, setRegSkills] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  if (legalView) {
    return (
      <div className="login-page" style={{ display: "block" }}>
        <LegalPages page={legalView} onBack={() => setLegalView("")} />
      </div>
    );
  }

  const isManager = portal === "manager";
  const isRegister = authMode === "register";

  const handlePortalSwitch = (target) => {
    setPortal(target);
    setError("");
  };

  const handleModeSwitch = (mode) => {
    setAuthMode(mode);
    setError("");
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await api.login(email, password, portal);
      onAuthenticated(res);
    } catch (err) {
      setError(err.message || "Invalid email or password.");
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await api.register({
        displayName: regName,
        email: regEmail,
        password: regPassword,
        portal,
        jobTitle: regJobTitle || undefined,
        team: isManager ? "Management" : regTeam,
        phone: regPhone || undefined,
        skills: regSkills
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
      });
      onAuthenticated(res);
    } catch (err) {
      setError(err.message || "Could not create account.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div style={{ width: "100%", maxWidth: 1020 }}>
        <div className="auth-shell">
          {/* Left: TaskFlex Brand */}
          <section className="brand-hero">
            <div className="brand-mark-row">
              <div className="brand-mark-box">TF</div>
              <span className="brand-name-pill">TaskFlex</span>
            </div>

            <h1>TaskFlex</h1>
            <p className="brand-tagline">Plan Smarter. Work Faster. Deliver Better.</p>

            <ul className="brand-points">
              <li>
                <CheckCircle2 size={16} color="var(--accent-primary)" />
                <span>Dedicated portals for Managers and Engineering Teams</span>
              </li>
              <li>
                <CheckCircle2 size={16} color="var(--accent-primary)" />
                <span>Project workflows, milestone tracking, and live progress</span>
              </li>
              <li>
                <CheckCircle2 size={16} color="var(--accent-primary)" />
                <span>Team directory, calendar scheduling, and leave planning</span>
              </li>
            </ul>
          </section>

          {/* Right: Sign In / Create Account */}
          <section aria-label="Authentication">
            <div className="auth-card">
              <div className="portal-switcher" role="tablist" aria-label={isRegister ? "Register Role" : "Select Role"}>
                <button
                  type="button"
                  role="tab"
                  aria-selected={isManager}
                  className={`portal-tab ${isManager ? "active-manager" : ""}`}
                  onClick={() => handlePortalSwitch("manager")}
                >
                  <ShieldCheck size={16} />
                  Manager
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={!isManager}
                  className={`portal-tab ${!isManager ? "active-employee" : ""}`}
                  onClick={() => handlePortalSwitch("employee")}
                >
                  <UserCheck size={16} />
                  Employee
                </button>
              </div>

              {!isRegister ? (
                <>
                  <div className="auth-form-header">
                    <div>
                      <h2>{isManager ? "Manager Sign In" : "Employee Sign In"}</h2>
                    </div>
                    <span className={`pill ${isManager ? "pill-done" : "pill-in_progress"}`}>
                      <Lock size={11} />
                      {isManager ? "MANAGER" : "EMPLOYEE"}
                    </span>
                  </div>

                  {error && (
                    <div role="alert" className="auth-error">
                      {error}
                    </div>
                  )}

                  <form onSubmit={handleLogin}>
                    <div className="field">
                      <label htmlFor="login-email">Email</label>
                      <input
                        id="login-email"
                        type="email"
                        className="input"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder={isManager ? "manager@company.com" : "employee@company.com"}
                        required
                      />
                    </div>

                    <div className="field">
                      <label htmlFor="login-password">Password</label>
                      <input
                        id="login-password"
                        type="password"
                        className="input"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Enter password"
                        required
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={loading}
                      className={`btn ${isManager ? "btn-manager" : "btn-employee"}`}
                      style={{ width: "100%", padding: "0.75rem 1.2rem", fontSize: "0.92rem" }}
                    >
                      {loading ? "Signing in..." : `Sign In as ${isManager ? "Manager" : "Employee"}`}
                      <ArrowRight size={16} />
                    </button>
                  </form>

                  <div className="auth-switch-footer">
                    <span>New to TaskFlex?</span>
                    <button
                      type="button"
                      className="auth-link-btn"
                      onClick={() => handleModeSwitch("register")}
                    >
                      <UserPlus size={14} /> Create Account
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <div className="auth-form-header">
                    <div>
                      <h2>{isManager ? "Register Manager" : "Register Employee"}</h2>
                    </div>
                    <span className={`pill ${isManager ? "pill-done" : "pill-in_progress"}`}>
                      <UserPlus size={11} />
                      {isManager ? "MANAGER" : "EMPLOYEE"}
                    </span>
                  </div>

                  {error && (
                    <div role="alert" className="auth-error">
                      {error}
                    </div>
                  )}

                  <form onSubmit={handleRegister}>
                    <div className="grid-2">
                      <div className="field">
                        <label htmlFor="reg-name">Full Name</label>
                        <input
                          id="reg-name"
                          className="input"
                          value={regName}
                          onChange={(e) => setRegName(e.target.value)}
                          placeholder="Full name"
                          required
                        />
                      </div>
                      <div className="field">
                        <label htmlFor="reg-title">Profession</label>
                        <input
                          id="reg-title"
                          className="input"
                          value={regJobTitle}
                          onChange={(e) => setRegJobTitle(e.target.value)}
                          placeholder={isManager ? "Project Manager" : "QA / Frontend / Backend"}
                        />
                      </div>
                    </div>

                    <div className="grid-2">
                      <div className="field">
                        <label htmlFor="reg-email">Work Email</label>
                        <input
                          id="reg-email"
                          type="email"
                          className="input"
                          value={regEmail}
                          onChange={(e) => setRegEmail(e.target.value)}
                          placeholder="name@company.com"
                          required
                        />
                      </div>
                      <div className="field">
                        <label htmlFor="reg-phone">Phone Number</label>
                        <input
                          id="reg-phone"
                          type="tel"
                          className="input"
                          value={regPhone}
                          onChange={(e) => setRegPhone(e.target.value)}
                          placeholder="+91 98765 43210"
                          required
                        />
                      </div>
                    </div>

                    {!isManager && (
                      <div className="grid-2">
                        <div className="field">
                          <label htmlFor="reg-team">Technical Team</label>
                          <select
                            id="reg-team"
                            className="select"
                            value={regTeam}
                            onChange={(e) => setRegTeam(e.target.value)}
                          >
                            <option value="Frontend Team">Frontend Team</option>
                            <option value="Backend & API Team">Backend &amp; API Team</option>
                            <option value="Testing & QA Team">Testing &amp; QA Team</option>
                            <option value="UI/UX Design Team">UI/UX Design Team</option>
                            <option value="Database & Cloud Team">Database &amp; Cloud Team</option>
                            <option value="DevOps & Security Team">DevOps &amp; Security Team</option>
                          </select>
                        </div>
                        <div className="field">
                          <label htmlFor="reg-skills">Skills</label>
                          <input
                            id="reg-skills"
                            className="input"
                            value={regSkills}
                            onChange={(e) => setRegSkills(e.target.value)}
                            placeholder="React, Python, Testing"
                          />
                        </div>
                      </div>
                    )}

                    <div className="field">
                      <label htmlFor="reg-pass">Password</label>
                      <input
                        id="reg-pass"
                        type="password"
                        className="input"
                        value={regPassword}
                        onChange={(e) => setRegPassword(e.target.value)}
                        placeholder="Minimum 6 characters"
                        minLength={6}
                        required
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={loading}
                      className={`btn ${isManager ? "btn-manager" : "btn-employee"}`}
                      style={{ width: "100%", padding: "0.75rem 1.2rem", fontSize: "0.92rem" }}
                    >
                      {loading
                        ? "Creating Account..."
                        : `Register as ${isManager ? "Manager" : "Employee"}`}
                      <ArrowRight size={16} />
                    </button>
                  </form>

                  <div className="auth-switch-footer">
                    <span>Already have an account?</span>
                    <button
                      type="button"
                      className="auth-link-btn"
                      onClick={() => handleModeSwitch("signin")}
                    >
                      Back to Sign In
                    </button>
                  </div>
                </>
              )}
            </div>
          </section>
        </div>

        {/* Clean Legal Footer */}
        <footer style={{ marginTop: "2.2rem", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.75rem", fontSize: "0.8rem", color: "var(--text-muted)", borderTop: "1px solid var(--border-subtle)", paddingTop: "1rem" }}>
          <span>TaskFlex Enterprise Workspace</span>
          <div style={{ display: "flex", gap: "1rem" }}>
            <button type="button" className="auth-link-btn" style={{ color: "var(--text-secondary)", fontWeight: 500 }} onClick={() => setLegalView("privacy")}>
              Privacy Policy
            </button>
            <button type="button" className="auth-link-btn" style={{ color: "var(--text-secondary)", fontWeight: 500 }} onClick={() => setLegalView("terms")}>
              Terms and Conditions
            </button>
          </div>
        </footer>
      </div>
    </div>
  );
}
