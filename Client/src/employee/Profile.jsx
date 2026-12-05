import { useState, useEffect } from "react";

import { api } from "../api/client";
import { useAuth } from "../auth/AuthContext";

import {
    SectionHeader,
    Field,
    Message,
    formatDate
} from "../components/Common";

export default function Profile() {
    const [record, setRecord] = useState(null);
    const [name, setName] = useState("");
    const [phone, setPhone] = useState("");
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");
    const [busy, setBusy] = useState(false);

    const { refreshProfile } = useAuth();

    useEffect(() => {
        api("/employees/profile")
            .then(result => {
                setRecord(result.record);
                setName(result.record?.user?.name || "");
                setPhone(result.record?.phone || "");
            })
            .catch(err => setError(err.message));
    }, []);

    async function submit(event) {
        event.preventDefault();

        setBusy(true);
        setError("");
        setMessage("");

        try {
            const result = await api("/employees/profile", {
                method: "PUT",
                body: { name, phone }
            });

            await refreshProfile();
            setMessage(result.message);

        } catch (err) {
            setError(err.message);
        } finally {
            setBusy(false);
        }
    }

    return (
        <>
            <SectionHeader
                title="My profile"
                subtitle="View your employment information and update your profile."
            />

            <Message error={error} message={message} />

            {record && (
                <form
                    className="content-panel"
                    onSubmit={submit}
                >
                    <div className="form-grid">
                        <Field
                            label="Employee ID"
                            value={record.employeeId}
                            readOnly
                        />

                        <Field
                            label="Email address"
                            value={record.user?.email || ""}
                            readOnly
                        />

                        <Field
                            label="Department"
                            value={record.department}
                            readOnly
                        />

                        <Field
                            label="Designation"
                            value={record.designation}
                            readOnly
                        />

                        <Field
                            label="Reporting manager"
                            value={record.manager?.name || "Not assigned"}
                            readOnly
                        />

                        <Field
                            label="Joining date"
                            value={formatDate(record.joiningDate)}
                            readOnly
                        />

                        <Field
                            label="Full name"
                            value={name}
                            onChange={e => setName(e.target.value)}
                            required
                            maxLength={100}
                        />

                        <Field
                            label="Contact number"
                            value={phone}
                            onChange={e => setPhone(e.target.value)}
                            maxLength={20}
                        />
                    </div>

                    <button
                        className="btn btn-primary"
                        disabled={busy}
                    >
                        {busy ? "Saving..." : "Save changes"}
                    </button>
                </form>
            )}
        </>
    );
}