import { useState } from "react";

import { api } from "../api/client";

import {
    useRecords,
    SectionHeader,
    Field,
    Message,
    DataTable,
    Status,
    formatDate
} from "../components/Common";

const initial = {
    title: "",
    content: "",
    category: "GENERAL",
    audience: "ALL",
    isPublished: true
};

export default function AnnouncementsManager() {
    const { records, loading, error, reload } =
        useRecords("/announcements");

    const [form, setForm] = useState(initial);
    const [editing, setEditing] = useState(null);
    const [message, setMessage] = useState("");
    const [actionError, setActionError] = useState("");
    const [busy, setBusy] = useState(false);

    function update(event) {
        setForm({
            ...form,
            [event.target.name]:
                event.target.type === "checkbox"
                    ? event.target.checked
                    : event.target.value
        });
    }

    function reset() {
        setEditing(null);
        setForm(initial);
    }

    async function submit(event) {
        event.preventDefault();

        setBusy(true);
        setMessage("");
        setActionError("");

        try {
            const result = await api(
                editing
                    ? `/announcements/${editing}`
                    : "/announcements",
                {
                    method: editing ? "PUT" : "POST",
                    body: form
                }
            );

            setMessage(result.message);
            reset();
            await reload();

        } catch (err) {
            setActionError(err.message);
        } finally {
            setBusy(false);
        }
    }

    async function remove(id) {
        if (!window.confirm("Delete this announcement?")) {
            return;
        }

        setActionError("");
        setMessage("");

        try {
            const result = await api(`/announcements/${id}`, {
                method: "DELETE"
            });

            setMessage(result.message);
            await reload();

        } catch (err) {
            setActionError(err.message);
        }
    }

    return (
        <>
            <SectionHeader
                title="Announcement management"
                subtitle="Publish company news, policies and important updates."
            />

            <Message
                error={error || actionError}
                message={message}
            />

            <form
                className="content-panel"
                onSubmit={submit}
            >
                <h3>
                    {editing ? "Edit announcement" : "Create announcement"}
                </h3>

                <Field
                    label="Title"
                    name="title"
                    value={form.title}
                    onChange={update}
                    maxLength={150}
                    required
                />

                <div className="form-grid">
                    {[
                        ["category", "Category",
                            ["GENERAL", "NEWS", "EVENT", "POLICY", "IMPORTANT"]],
                        ["audience", "Audience",
                            ["ALL", "EMPLOYEE", "MANAGER", "HR"]]
                    ].map(([name, label, values]) => (
                        <label className="form-field" key={name}>
                            <span>{label}</span>

                            <select
                                className="form-select"
                                name={name}
                                value={form[name]}
                                onChange={update}
                            >
                                {values.map(value => (
                                    <option key={value}>{value}</option>
                                ))}
                            </select>
                        </label>
                    ))}
                </div>

                <label className="form-field">
                    <span>Announcement content</span>

                    <textarea
                        className="form-control"
                        name="content"
                        value={form.content}
                        onChange={update}
                        rows={4}
                        maxLength={3000}
                        required
                    />
                </label>

                <label className="checkbox-field">
                    <input
                        type="checkbox"
                        name="isPublished"
                        checked={form.isPublished}
                        onChange={update}
                    />
                    Publish announcement
                </label>

                <div className="action-row">
                    <button
                        className="btn btn-primary"
                        disabled={busy}
                    >
                        {editing ? "Save changes" : "Create announcement"}
                    </button>

                    {editing && (
                        <button
                            type="button"
                            className="btn btn-outline-secondary"
                            onClick={reset}
                        >
                            Cancel
                        </button>
                    )}
                </div>
            </form>

            {loading ? <p>Loading announcements...</p> : (
                <DataTable
                    records={records}
                    columns={[
                        { label: "Title", render: r => r.title },
                        { label: "Category", render: r => r.category },
                        { label: "Audience", render: r => r.audience },
                        {
                            label: "Status",
                            render: r => (
                                <Status value={r.isPublished ? "PUBLISHED" : "DRAFT"} />
                            )
                        },
                        { label: "Created", render: r => formatDate(r.createdAt) },
                        {
                            label: "Actions",
                            render: r => (
                                <div className="action-row">
                                    <button
                                        className="btn btn-sm btn-outline-secondary"
                                        onClick={() => {
                                            setEditing(r._id);

                                            setForm({
                                                title: r.title,
                                                content: r.content,
                                                category: r.category,
                                                audience: r.audience,
                                                isPublished: r.isPublished
                                            });
                                        }}
                                    >
                                        Edit
                                    </button>

                                    <button
                                        className="btn btn-sm btn-outline-danger"
                                        onClick={() => remove(r._id)}
                                    >
                                        Delete
                                    </button>
                                </div>
                            )
                        }
                    ]}
                />
            )}
        </>
    );
}