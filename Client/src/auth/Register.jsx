import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Building2 } from "lucide-react";

import { api } from "../api/client";

import {
    Field,
    Message,
    Footer
} from "../components/Common";

export default function Register() {
    const [form, setForm] = useState({
        name: "",
        email: "",
        password: "",
        confirmPassword: ""
    });

    const [error, setError] = useState("");
    const [busy, setBusy] = useState(false);

    const navigate = useNavigate();

    function update(event) {
        setForm({
            ...form,
            [event.target.name]: event.target.value
        });
    }

    async function submit(event) {
        event.preventDefault();

        setError("");

        if (form.password !== form.confirmPassword) {
            setError("Passwords do not match.");
            return;
        }

        setBusy(true);

        try {
            await api("/auth/register", {
                method: "POST",
                body: {
                    name: form.name,
                    email: form.email,
                    password: form.password
                }
            });

            navigate("/login", { replace: true });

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
                        <Building2 /> StaffSync
                    </Link>

                    <div>
                        <span className="eyebrow">
                            JOIN YOUR WORKSPACE
                        </span>

                        <h1>Make work simpler.</h1>

                        <p>
                            Access attendance, leave requests,
                            announcements and professional development.
                        </p>
                    </div>
                </aside>

                <main className="auth-main">
                    <form
                        className="auth-form"
                        onSubmit={submit}
                    >
                        <Link to="/" className="back-link">
                            Back to homepage
                        </Link>

                        <h2>Create an account</h2>

                        <p>Register for an employee workspace.</p>

                        <Message error={error} />

                        <Field
                            label="Full name"
                            name="name"
                            value={form.name}
                            onChange={update}
                            minLength={2}
                            maxLength={100}
                            required
                        />

                        <Field
                            label="Email address"
                            name="email"
                            type="email"
                            value={form.email}
                            onChange={update}
                            required
                        />

                        <Field
                            label="Password"
                            name="password"
                            type="password"
                            value={form.password}
                            onChange={update}
                            minLength={8}
                            autoComplete="new-password"
                            required
                        />

                        <Field
                            label="Confirm password"
                            name="confirmPassword"
                            type="password"
                            value={form.confirmPassword}
                            onChange={update}
                            autoComplete="new-password"
                            required
                        />

                        <button
                            className="btn btn-primary w-100"
                            disabled={busy}
                        >
                            {busy ? "Creating..." : "Create account"}
                        </button>

                        <p className="auth-bottom">
                            Already registered?{" "}
                            <Link to="/login">Sign in</Link>
                        </p>
                    </form>
                </main>
            </div>

            <Footer />
        </div>
    );
}