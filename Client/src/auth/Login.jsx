import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Building2, ShieldCheck } from "lucide-react";

import { useAuth } from "./AuthContext";

import {
    Field,
    Message,
    Footer
} from "../components/Common";

export default function Login() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [busy, setBusy] = useState(false);

    const { login, sessionNotice } = useAuth();
    const navigate = useNavigate();

    async function submit(event) {
        event.preventDefault();

        if (busy) return;

        setBusy(true);
        setError("");

        try {
            await login(email, password);

            setPassword("");

            navigate("/dashboard", {
                replace: true
            });

        } catch (err) {
            setError(err.message);

        } finally {
            setBusy(false);
        }
    }

    return (
        <div className="auth-page">
            <div className="auth-layout">
                <aside className="auth-aside">
                    <Link to="/" className="brand">
                        <Building2 />
                        StaffSync
                    </Link>

                    <div>
                        <span className="eyebrow">
                            YOUR WORKSPACE
                        </span>

                        <h1>People first. Always.</h1>

                        <p>
                            A connected platform for smarter
                            workforce management.
                        </p>
                    </div>

                    <div className="auth-security">
                        <ShieldCheck size={20} />
                        Protected role-based access
                    </div>
                </aside>

                <main className="auth-main">
                    <form
                        className="auth-form"
                        onSubmit={submit}
                        autoComplete="off"
                    >
                        <Link to="/" className="back-link">
                            Back to homepage
                        </Link>

                        <h2>Welcome back</h2>

                        <p>
                            Sign in to your StaffSync workspace.
                        </p>

                        {sessionNotice && (
                            <div
                                className="alert alert-warning"
                                role="status"
                            >
                                {sessionNotice}
                            </div>
                        )}

                        <Message error={error} />

                        <Field
                            label="Email address"
                            type="email"
                            value={email}
                            onChange={e =>
                                setEmail(e.target.value)
                            }
                            required
                            maxLength={150}
                            placeholder="name@example.test"
                        />

                        <Field
                            label="Password"
                            type="password"
                            value={password}
                            onChange={e =>
                                setPassword(e.target.value)
                            }
                            required
                            autoComplete="current-password"
                        />

                        <button
                            className="btn btn-primary w-100"
                            disabled={busy}
                        >
                            {busy
                                ? "Signing in..."
                                : "Sign in"}
                        </button>

                        <p className="auth-bottom">
                            New employee?{" "}
                            <Link to="/register">
                                Create an account
                            </Link>
                        </p>
                    </form>
                </main>
            </div>

            <Footer />
        </div>
    );
}