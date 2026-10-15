import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Mail } from "lucide-react";
import { useForgotPassword } from "@/hook/useAdmin";


export function ForgotPasswordPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const forgot = useForgotPassword();

  async function submit(event: FormEvent) {
    event.preventDefault();
    setError("");
    const value = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
      setError("Enter a valid email address.");
      return;
    }

    try {
      await forgot.mutateAsync({ email: value });
      // Only advance once the backend confirms the OTP was sent.
      navigate("/verify-otp", { state: { email: value } });
    } catch (e) {
      // toast already shown by hook; keep inline message too
      setError((e as { message?: string })?.message ?? "Failed to send code.");
    }
  }

  return (
    <main className="login-page">
      <div className="login-orb peach" aria-hidden="true" />
      <div className="login-orb blue" aria-hidden="true" />
      <div className="login-orb lilac" aria-hidden="true" />
      <div className="login-orb mint" aria-hidden="true" />
      <div className="login-confetti" aria-hidden="true">
        <i /><i /><i /><i /><i /><i />
      </div>

      <div className="login-layout">
        <section className="login-brand" aria-label="Early Childhood Montessori">
          <img
            src="/assets/school-logo.jpg"
            alt="Early Childhood Education Centre, Pokhara"
            width="390"
            height="390"
          />
          <h1>Early Childhood</h1>
          <p>Montessori</p>
        </section>

        <div className="login-divider" aria-hidden="true" />

        <section className="login-card">
          <h2>Forgot Password</h2>
          <p className="login-welcome">
            Enter the email linked to your admin account. We will send a 6-digit
            verification code.
          </p>

          <form onSubmit={submit}>
            <div className="login-field">
              <label htmlFor="email">Email address</label>
              <div className="password-input">
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  autoFocus
                  disabled={forgot.isPending}
                />
                <span
                  style={{
                    position: "absolute",
                    right: 10,
                    top: "50%",
                    transform: "translateY(-50%)",
                    color: "#77849b",
                    pointerEvents: "none",
                  }}
                >
                  <Mail size={19} />
                </span>
              </div>
            </div>

            {error && (
              <p className="login-error" role="alert">
                {error}
              </p>
            )}

            <button
              className="login-button"
              type="submit"
              disabled={forgot.isPending}
            >
              {forgot.isPending ? "Sending…" : "Send OTP"}
            </button>
          </form>

          <Link
            to="/login"
            className="login-security"
            style={{ textDecoration: "none", justifyContent: "center" }}
          >
            <ArrowLeft size={16} /> Back to sign in
          </Link>
        </section>
      </div>
    </main>
  );
}