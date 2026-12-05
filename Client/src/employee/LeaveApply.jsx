import { useState } from "react";

import { api } from "../api/client";
import { Field, Message } from "../components/Common";

const initial = {
    leaveType: "CASUAL",
    startDate: "",
    endDate: "",
    reason: ""
};

export default function LeaveApply({ onSuccess }) {
    const [form, setForm] = useState(initial);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");
    const [busy, setBusy] = useState(false);

    function update(event) {
        setForm({
            ...form,
            [event.target.name]: event.target.value
        });
    }

    async function submit(event) {
        event.preventDefault();

        setError("");
        setMessage("");
        setBusy(true);

        try {
            const result = await api("/leaves", {
                method: "POST",
                body: form
            });

            setMessage(result.message);
            setForm(initial);
            await onSuccess?.();

        } catch (err) {
            setError(err.message);
        } finally {
            setBusy(false);
        }
    }

    return (
        <form
            className="content-panel"
            onSubmit={submit}
        >
            <h3>Apply for leave</h3>

            <Message error={error} message={message} />

            <div className="form-grid">
                <label className="form-field">
                    <span>Leave type</span>
                    <select
                        className="form-select"
                        name="leaveType"
                        value={form.leaveType}
                        onChange={update}
                    >
                        {["CASUAL", "SICK", "ANNUAL", "PERSONAL", "OTHER"]
                            .map(type => (
                                <option key={type} value={type}>
                                    {type}
                                </option>
                            ))}
                    </select>
                </label>

                <Field
                    label="Start date"
                    type="date"
                    name="startDate"
                    value={form.startDate}
                    onChange={update}
                    required
                />

                <Field
                    label="End date"
                    type="date"
                    name="endDate"
                    min={form.startDate}
                    value={form.endDate}
                    onChange={update}
                    required
                />
            </div>

            <label className="form-field">
                <span>Reason for leave</span>
                <textarea
                    className="form-control"
                    name="reason"
                    value={form.reason}
                    onChange={update}
                    maxLength={1000}
                    rows={3}
                    required
                />
            </label>

            <button
                className="btn btn-primary"
                disabled={busy}
            >
                {busy ? "Submitting..." : "Submit application"}
            </button>
        </form>
    );
}