
import "./Auth.css";
import { useEffect, useState, type FormEvent } from "react";

type LoginProps = {
  onSwitch: () => void;
  onSubmit?: (data: {
    email: string;
    password: string;
  }) => void | Promise<void>;
};

const DEMO_EMAIL = "demo@briefready.app";
const DEMO_PASSWORD = "BriefReady@Demo123";

function Login({ onSwitch, onSubmit }: LoginProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState("");
  const [isDemoLogin, setIsDemoLogin] = useState(false);

  useEffect(() => {
    if (!loading) return;

    setLoadingMessage("Connecting securely to BriefReady…");
    const wakeUpTimer = window.setTimeout(() => {
      setLoadingMessage(
        "Your sign-in is being processed. The first connection can take longer if the server has been idle."
      );
    }, 5000);
    const waitingTimer = window.setTimeout(() => {
      setLoadingMessage(
        "Still connecting — please keep this page open. Your request is in progress, so you do not need to submit again."
      );
    }, 15000);

    return () => {
      window.clearTimeout(wakeUpTimer);
      window.clearTimeout(waitingTimer);
    };
  }, [loading]);

  const performLogin = async (
    loginEmail: string,
    loginPassword: string,
    demo = false
  ) => {
    setMessage("");

    if (!onSubmit) {
      setMessage("Login is not connected to the backend yet.");
      return;
    }

    try {
      setLoading(true);
      setIsDemoLogin(demo);

      await onSubmit({
        email: loginEmail.trim(),
        password: loginPassword,
      });
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Login failed. Please try again."
      );
    } finally {
      setLoading(false);
      setLoadingMessage("");
      setIsDemoLogin(false);
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const cleanEmail = email.trim();

    if (!cleanEmail || !password.trim()) {
      setMessage("Please enter your email address and password.");
      return;
    }

    await performLogin(cleanEmail, password);
  };

  const handleDemoLogin = async () => {
    setEmail(DEMO_EMAIL);
    setPassword(DEMO_PASSWORD);

    await performLogin(DEMO_EMAIL, DEMO_PASSWORD, true);
  };

  return (
    <main className="auth-page">
      <section className="auth-brand-panel">
        <a href="/" className="auth-logo" aria-label="BriefReady home">
          <span className="auth-logo-mark">B</span>
          <span>
            BriefReady<span className="auth-logo-period">.</span>
          </span>
        </a>

        <div className="auth-brand-content">
          <span className="auth-eyebrow">
            ✳ PROJECT CLARITY STARTS HERE
          </span>

          <h1>
            Turn project uncertainty into{" "}
            <span>confidence.</span>
          </h1>

          <p>
            Your workspace for understanding client requirements,
            organising project details and building with clarity.
          </p>

          <div className="auth-feature-list">
            <div><span>✓</span> Your own private workspace</div>
            <div><span>✓</span> AI-powered project insights</div>
            <div><span>✓</span> Structured client collaboration</div>
          </div>
        </div>

        <p className="auth-panel-footer">
          Clarity before commitment.
        </p>
      </section>

      <section className="auth-form-panel">
        <div className="auth-form-wrap">
          <a href="/" className="auth-mobile-logo">
            <span className="auth-logo-mark">B</span>
            <span>
              BriefReady<span className="auth-logo-period">.</span>
            </span>
          </a>

          <div className="auth-form-heading">
            <span className="auth-eyebrow">DEVELOPER WORKSPACE</span>
            <h2>Welcome back</h2>
            <p>Log in to continue managing your projects.</p>
          </div>

          <form className="auth-form" onSubmit={handleSubmit} noValidate>
            <label htmlFor="login-email">Email address</label>

            <input
              id="login-email"
              type="email"
              placeholder="you@example.com"
              autoComplete="email"
              value={email}
              onChange={(event) => {
                setEmail(event.target.value);
                setMessage("");
              }}
              aria-invalid={!!message}
              required
            />

            <div className="auth-password-label">
              <label htmlFor="login-password">Password</label>
            </div>

            <div className="auth-password-field">
              <input
                id="login-password"
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                autoComplete="current-password"
                value={password}
                onChange={(event) => {
                  setPassword(event.target.value);
                  setMessage("");
                }}
                required
              />

              <button
                type="button"
                className="auth-show-password"
                onClick={() => setShowPassword((current) => !current)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                aria-pressed={showPassword}
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>

            {message && (
              <p className="auth-message" role="alert">
                {message}
              </p>
            )}

            <button
              type="submit"
              className="auth-submit"
              disabled={loading}
            >
              {loading && !isDemoLogin ? "Logging in..." : "Log in"}
              {!loading && <span aria-hidden="true">→</span>}
            </button>
          </form>

          {loading && (
            <div className="auth-loading-status" role="status" aria-live="polite">
              <span className="auth-loading-spinner" aria-hidden="true" />
              <span>{loadingMessage || "Connecting securely to BriefReady…"}</span>
            </div>
          )}

          <div className="judge-demo-card">
            <div className="judge-demo-icon">✦</div>

            <div className="judge-demo-content">
              <span className="auth-eyebrow">FOR JUDGES & VISITORS</span>
              <h3>Explore BriefReady</h3>

              <p>
                New to BriefReady? Explore our demo workspace
                and discover how AI transforms vague client
                requests into structured project scopes.
              </p>

              <div className="judge-demo-credentials">
                <div>
                  <span>DEMO EMAIL</span>
                  <strong>{DEMO_EMAIL}</strong>
                </div>

                <div>
                  <span>DEMO PASSWORD</span>
                  <strong>{DEMO_PASSWORD}</strong>
                </div>
              </div>

              <button
                type="button"
                className="judge-demo-button"
                onClick={handleDemoLogin}
                disabled={loading}
              >
                {loading && isDemoLogin
                  ? "Opening demo workspace..."
                  : "Login as Demo"}
                <span>→</span>
              </button>

              <div className="judge-demo-status">
                <span className="judge-demo-status-dot"></span>
                Dedicated demo workspace
              </div>
            </div>
          </div>

          <p className="auth-switch">
            Don't have an account?{" "}
            <button type="button" onClick={onSwitch}>
              Create an account
            </button>
          </p>

          <p className="auth-legal">
            By continuing, you agree to use BriefReady responsibly.
          </p>
        </div>
      </section>
    </main>
  );
}

export default Login;
