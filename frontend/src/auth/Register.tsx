
import "./Auth.css";
import { useState, type FormEvent } from "react";

type RegisterProps = {
  onSwitch: () => void;
  onSubmit?: (data: {
    name: string;
    email: string;
    password: string;
  }) => void | Promise<void>;
};

function Register({ onSwitch, onSubmit }: RegisterProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const passwordStrength = [
    password.length >= 8,
    /[A-Z]/.test(password),
    /[a-z]/.test(password),
    /[0-9]/.test(password),
    /[^A-Za-z0-9]/.test(password),
  ].filter(Boolean).length;

  const strengthLabel =
    passwordStrength <= 2
      ? "Weak"
      : passwordStrength <= 4
      ? "Medium"
      : "Strong";

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setMessage("");

    const cleanName = name.trim();
    const cleanEmail = email.trim();

    if (!cleanName || !cleanEmail || !password || !confirmPassword) {
      setMessage("Please complete all the required fields.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setMessage("Please enter a valid email address.");
      return;
    }

    if (password.length < 8) {
      setMessage("Your password must contain at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setMessage("Your passwords do not match.");
      return;
    }

    if (!onSubmit) {
      setMessage("Registration is not connected to the backend yet.");
      return;
    }

    try {
      setLoading(true);

      await onSubmit({
        name: cleanName,
        email: cleanEmail,
        password,
      });
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Registration failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const clearMessage = () => setMessage("");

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
            ✳ YOUR WORKSPACE, YOUR WAY
          </span>

          <h1>
            Build better projects with <span>clarity.</span>
          </h1>

          <p>
            Create your developer workspace and bring all your
            client projects, AI analysis and feedback together.
          </p>

          <div className="auth-feature-list">
            <div><span>✓</span> Keep your projects organised</div>
            <div><span>✓</span> Understand requirements faster</div>
            <div><span>✓</span> Collaborate with your clients</div>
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
            <span className="auth-eyebrow">GET STARTED</span>
            <h2>Create your account</h2>
            <p>Set up your private developer workspace.</p>
          </div>

          <form
            className="auth-form"
            onSubmit={handleSubmit}
            noValidate
          >
            <label htmlFor="register-name">Full name</label>

            <input
              id="register-name"
              type="text"
              placeholder="Your full name"
              autoComplete="name"
              value={name}
              onChange={(event) => {
                setName(event.target.value);
                clearMessage();
              }}
              required
            />

            <label htmlFor="register-email">Email address</label>

            <input
              id="register-email"
              type="email"
              placeholder="you@example.com"
              autoComplete="email"
              value={email}
              onChange={(event) => {
                setEmail(event.target.value);
                clearMessage();
              }}
              required
            />

            <label htmlFor="register-password">Password</label>

            <div className="auth-password-field">
              <input
                id="register-password"
                type={showPassword ? "text" : "password"}
                placeholder="At least 8 characters"
                autoComplete="new-password"
                value={password}
                onChange={(event) => {
                  setPassword(event.target.value);
                  clearMessage();
                }}
                minLength={8}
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

            {password.length > 0 && (
              <div className="password-strength">
                <div className="password-strength-track">
                  <span
                    className={`password-strength-fill strength-${strengthLabel.toLowerCase()}`}
                    style={{ width: `${passwordStrength * 20}%` }}
                  />
                </div>

                <p>
                  Password strength: <strong>{strengthLabel}</strong>
                </p>
              </div>
            )}

            <label htmlFor="confirm-password">Confirm password</label>

            <input
              id="confirm-password"
              type={showPassword ? "text" : "password"}
              placeholder="Re-enter your password"
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(event) => {
                setConfirmPassword(event.target.value);
                clearMessage();
              }}
              required
            />

            {confirmPassword.length > 0 && (
              <p className="password-match-message">
                {password === confirmPassword
                  ? "✓ Passwords match"
                  : "Passwords do not match yet"}
              </p>
            )}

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
              {loading ? "Creating account..." : "Create account"}
              {!loading && <span aria-hidden="true">→</span>}
            </button>
          </form>

          <p className="auth-switch">
            Already have an account?{" "}
            <button type="button" onClick={onSwitch}>
              Log in
            </button>
          </p>

          <p className="auth-legal">
            Your account will have its own private workspace.
          </p>
        </div>
      </section>
    </main>
  );
}

export default Register;
