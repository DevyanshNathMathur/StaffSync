import { useState } from "react";

import {
    FileText,
    Plus,
    Eye,
    Trash2
} from "lucide-react";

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
    category: "CERTIFICATE",
    content: "",
    fileName: ""
};

export default function Documents() {
    const {
        records,
        loading,
        error,
        reload
    } = useRecords("/documents");

    const [form, setForm] = useState(initial);
    const [showForm, setShowForm] = useState(false);
    const [selected, setSelected] = useState(null);
    const [message, setMessage] = useState("");
    const [actionError, setActionError] = useState("");
    const [busy, setBusy] = useState(false);

    function update(event) {
        setForm(previous => ({
            ...previous,
            [event.target.name]: event.target.value
        }));
    }

    function createSample() {
        setForm({
            title: "Professional Development Certificate",
            category: "CERTIFICATE",
            fileName: "",
            content:
                "STAFFSYNC LEARNING PROGRAM\n\n" +
                "Certificate of Completion\n\n" +
                "Participant: Alex Morgan\n" +
                "Program: Workplace Communication\n" +
                "Organization: Example Technology Group\n" +
                "Status: Successfully completed\n\n" +
                "Fictional sample document for development."
        });
    }

    async function selectFile(event) {
        const file = event.target.files?.[0];

        if (!file) return;

        setActionError("");

        if (
            !file.name.toLowerCase().endsWith(".txt") ||
            file.size > 40000
        ) {
            setActionError(
                "Select a fictional TXT document below 40 KB."
            );

            event.target.value = "";
            return;
        }

        const confirmed = window.confirm(
            "Use only fictional documents. " +
            "The selected document will be read " +
            "and stored in the local StaffSync database " +
            "after you submit it. Continue?"
        );

        if (!confirmed) {
            event.target.value = "";
            return;
        }

        try {
            const content = await file.text();

            if (
                content.length > 20000 ||
                content.includes("\0")
            ) {
                throw new Error(
                    "Invalid or oversized text document."
                );
            }

            setForm(previous => ({
                ...previous,
                fileName: file.name,
                content
            }));

        } catch (err) {
            setActionError(err.message);

        } finally {
            event.target.value = "";
        }
    }

    async function submit(event) {
        event.preventDefault();

        setBusy(true);
        setMessage("");
        setActionError("");

        try {
            const result = await api(
                "/documents",
                {
                    method: "POST",
                    body: form
                }
            );

            setMessage(result.message);
            setForm(initial);
            setShowForm(false);

            await reload();

        } catch (err) {
            setActionError(err.message);

        } finally {
            setBusy(false);
        }
    }

    async function view(id) {
        setActionError("");

        try {
            const result = await api(
                `/documents/${id}`
            );

            setSelected(result.record);

        } catch (err) {
            setActionError(err.message);
        }
    }

    async function remove(id) {
        if (
            !window.confirm(
                "Remove this document from StaffSync?"
            )
        ) {
            return;
        }

        setActionError("");
        setMessage("");

        try {
            const result = await api(
                `/documents/${id}`,
                {
                    method: "DELETE"
                }
            );

            if (selected?._id === id) {
                setSelected(null);
            }

            setMessage(result.message);

            await reload();

        } catch (err) {
            setActionError(err.message);
        }
    }

    return (
        <>
            <SectionHeader
                title="My documents"
                subtitle="Manage your employment and professional development documents."
            />

            <Message
                error={error || actionError}
                message={message}
            />

            <div className="toolbar">
                <button
                    className="btn btn-primary"
                    onClick={() => {
                        setShowForm(!showForm);
                        setForm(initial);
                    }}
                >
                    <Plus size={18} />
                    Add document
                </button>
            </div>

            {showForm && (
                <form
                    className="content-panel"
                    onSubmit={submit}
                >
                    <h3>Add document</h3>

                    <div className="form-grid">
                        <Field
                            label="Document title"
                            name="title"
                            value={form.title}
                            onChange={update}
                            maxLength={150}
                            required
                        />

                        <label className="form-field">
                            <span>Document category</span>

                            <select
                                className="form-select"
                                name="category"
                                value={form.category}
                                onChange={update}
                            >
                                {[
                                    "CERTIFICATE",
                                    "EMPLOYMENT",
                                    "TRAINING",
                                    "OTHER"
                                ].map(category => (
                                    <option key={category}>
                                        {category}
                                    </option>
                                ))}
                            </select>
                        </label>
                    </div>

                    <label className="form-field">
                        <span>
                            Select fictional TXT document (optional)
                        </span>

                        <input
                            type="file"
                            className="form-control"
                            accept=".txt,text/plain"
                            onChange={selectFile}
                        />
                    </label>

                    {form.fileName && (
                        <p>
                            Selected file: {form.fileName}
                        </p>
                    )}

                    <div className="action-row mb-3">
                        <button
                            type="button"
                            className="btn btn-outline-secondary"
                            onClick={createSample}
                        >
                            <FileText size={16} />
                            Generate sample document
                        </button>
                    </div>

                    <label className="form-field">
                        <span>Document content</span>

                        <textarea
                            className="form-control"
                            name="content"
                            rows={9}
                            maxLength={20000}
                            value={form.content}
                            onChange={update}
                            required
                        />
                    </label>

                    <p className="muted">
                        Documents are stored in the local
                        StaffSync database. Use fictional
                        information only.
                    </p>

                    <div className="action-row">
                        <button
                            className="btn btn-primary"
                            disabled={busy}
                        >
                            {busy
                                ? "Submitting..."
                                : "Submit document"}
                        </button>

                        <button
                            type="button"
                            className="btn btn-outline-secondary"
                            onClick={() => {
                                setShowForm(false);
                                setForm(initial);
                            }}
                        >
                            Cancel
                        </button>
                    </div>
                </form>
            )}

            {loading ? (
                <p>Loading documents...</p>
            ) : (
                <DataTable
                    records={records}
                    columns={[
                        {
                            label: "Document",
                            render: r => r.title
                        },
                        {
                            label: "Category",
                            render: r => r.category
                        },
                        {
                            label: "Submitted",
                            render: r => formatDate(r.createdAt)
                        },
                        {
                            label: "Status",
                            render: r => (
                                <Status value={r.status} />
                            )
                        },
                        {
                            label: "Review",
                            render: r =>
                                r.reviewComment || "—"
                        },
                        {
                            label: "Actions",
                            render: r => (
                                <div className="action-row">
                                    <button
                                        className="btn btn-sm btn-outline-secondary"
                                        onClick={() => view(r._id)}
                                    >
                                        <Eye size={15} />
                                        View
                                    </button>

                                    <button
                                        className="btn btn-sm btn-outline-danger"
                                        onClick={() => remove(r._id)}
                                    >
                                        <Trash2 size={15} />
                                        Remove
                                    </button>
                                </div>
                            )
                        }
                    ]}
                />
            )}

            {selected && (
                <div className="content-panel">
                    <div className="panel-top">
                        <h3 style={{ margin: 0 }}>
                            {selected.title}
                        </h3>

                        <button
                            className="btn btn-sm btn-outline-secondary"
                            onClick={() => setSelected(null)}
                        >
                            Close
                        </button>
                    </div>

                    <Status value={selected.status} />

                    <pre
                        style={{
                            whiteSpace: "pre-wrap",
                            overflowWrap: "anywhere",
                            background: "#f4f7f9",
                            padding: "22px",
                            marginTop: "20px",
                            borderRadius: "8px",
                            fontFamily: "inherit",
                            lineHeight: 1.8
                        }}
                    >
                        {selected.content}
                    </pre>
                </div>
            )}
        </>
    );
}