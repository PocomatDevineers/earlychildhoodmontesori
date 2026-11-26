import { useState, type FormEvent } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import { Eye, EyeOff, LockKeyhole } from "lucide-react";
import { useAuth } from "@/lib/auth/AuthProvider";

import { getErrorMessage } from "@/lib/api/errors";
import { useMediaQuery } from "@/hook/useMediaQuery";

export default function LoginPage() {
    const { user, login } = useAuth();
    const location = useLocation();
    const isMobile = useMediaQuery("(max-width: 767px)");
    const from =
        (location.state as { from?: { pathname: string } } | null)?.from?.pathname ?? "/admin";

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [visible, setVisible] = useState(false);
    const [error, setError] = useState("");
    const [submitting, setSubmitting] = useState(false);

    if (user) return <Navigate to={from} replace />;

    async function submit(e: FormEvent) {
        e.preventDefault();
        setError("");
        setSubmitting(true);
        try {
            await login({ email: email.trim(), password });
        } catch (err) {
            setError(getErrorMessage(err, "Unable to sign in"));
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <main className="login-page">
            <div className="login-orb peach" aria-hidden="true" />
            <div className="login-orb blue" aria-hidden="true" />
            <div className="login-orb lilac" aria-hidden="true" />
            <div className="login-orb mint" aria-hidden="true" />

            <div className="login-layout">
                <section className="login-brand" aria-label="Early Childhood Montessori">
                    <img
                        src="/assets/school-logo.jpg"
                        alt="Early Childhood Education Centre, Pokhara"
                        width={390}
                        height={390}
                    />
                    <h1>Early Childhood</h1>
                    <p>Montessori</p>
                </section>

                <div className="login-divider" aria-hidden="true" />

                <section className="login-card">
                    <h2>Admin Portal</h2>
                    <p className="login-welcome">
                        Welcome back. Sign in to your school workspace.
                    </p>

                    <form onSubmit={submit}>
                        <div className="login-field">
                            <label htmlFor="username">Email</label>
                            <input
                                id="username"
                                type="email"
                                autoComplete="username"
                                placeholder="you@example.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                                autoFocus={!isMobile}
                                disabled={submitting}
                            />
                        </div>

                        <div className="login-field">
                            <label htmlFor="password">Password</label>
                            <div className="password-input">
                                <input
                                    id="password"
                                    type={visible ? "text" : "password"}
                                    autoComplete="current-password"
                                    placeholder="Enter your password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                    minLength={6}
                                    disabled={submitting}
                                />
                                <button
                                    type="button"
                                    aria-label={visible ? "Hide password" : "Show password"}
                                    onClick={() => setVisible((v) => !v)}
                                >
                                    {visible ? <EyeOff size={19} /> : <Eye size={19} />}
                                </button>
                            </div>
                        </div>

                        {/* <div className="flex justify-end -mt-1 mb-3.5">
                            <Link to="/forgot-password" className="forgot-password text-[13px]">
                                Forgot password?
                            </Link>
                        </div> */}

                        {error && (
                            <p className="login-error" role="alert">
                                {error}
                            </p>
                        )}

                        <button className="login-button" type="submit" disabled={submitting}>
                            {submitting ? "Signing in…" : "Log in"}
                        </button>
                    </form>

                    <p className="login-security">
                        <LockKeyhole size={16} /> Secure admin session
                    </p>
                </section>
            </div>
        </main>
    );
}