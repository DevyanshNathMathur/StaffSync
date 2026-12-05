import { useState } from "react";

import {
    Eye,
    FileCheck,
    FileX
} from "lucide-react";

import { api } from "../api/client";

import {
    useRecords,
    SectionHeader,
    Message,
    DataTable,
    Status,
    formatDate
} from "../components/Common";

export default function DocumentManagement() {
    const {
        records,
        loading,
        error,
        reload
    } = useRecords("/documents");

    const [selected, setSelected] = useState(null);
    const [filter, setFilter] = useState("ALL");
    const [search, setSearch] = useState("");
    const [comment, setComment] = useState("");
    const [message, setMessage] = useState("");
    const [actionError, setActionError] = useState("");
    const [busy, setBusy] = useState(false);

    const filtered = records.filter(record => {
        const matchesStatus =
            filter === "ALL" ||
            record.status === filter;

        const matchesSearch = [
            record.employee?.name,
            record.title,
            record.category
        ]
            .join(" ")
            .toLowerCase()
            .includes(search.toLowerCase());

        return matchesStatus && matchesSearch;
    });

    async function view(id) {
        setActionError("");
        setComment("");

        try {
            const result = await api(
                `/documents/${id}`
            );

            setSelected(result.record);

        } catch (err) {
            setActionError(err.message);
        }
    }

    async function review(status) {
        if (!selected) return;

        setBusy(true);
        setMessage("");
        setActionError("");

        try {
            const result = await api(
                `/documents/${selected._id}/review`,
                {
                    method: "PATCH",
                    body: {
                        status,
                        comment
                    }
                }
            );

            setMessage(result.message);
            setSelected(null);
            setComment("");

            await reload();

        } catch (err) {
            setActionError(err.message);

        } finally {
            setBusy(false);
        }
    }

    return (
        <>
            <SectionHeader
                title="Document management"
                subtitle="Review and verify employee documents."
            />

            <Message
                error={error || actionError}
                message={message}
            />

            <div className="stats-grid">
                {[
                    ["Total documents", records.length],
                    [
                        "Pending review",
                        records.filter(
                            r => r.status === "PENDING"
                        ).length
                    ],
                    [
                        "Verified",
                        records.filter(
                            r => r.status === "VERIFIED"
                        ).length
                    ],
                    [
                        "Rejected",
                        records.filter(
                            r => r.status === "REJECTED"
                        ).length
                    ]
                ].map(([label, value]) => (
                    <article
                        className="stat-card"
                        key={label}
                    >
                        <span>{label}</span>
                        <strong>{value}</strong>
                    </article>
                ))}
            </div>

            <div className="toolbar">
                <input
                    className="form-control"
                    placeholder="Search documents..."
                    value={search}
                    onChange={e =>
                        setSearch(e.target.value)
                    }
                />

                <select
                    className="form-select"
                    value={filter}
                    onChange={e =>
                        setFilter(e.target.value)
                    }
                >
                    {[
                        "ALL",
                        "PENDING",
                        "VERIFIED",
                        "REJECTED"
                    ].map(value => (
                        <option key={value}>
                            {value}
                        </option>
                    ))}
                </select>
            </div>

            {loading ? (
                <p>Loading documents...</p>
            ) : (
                <DataTable
                    records={filtered}
                    columns={[
                        {
                            label: "Employee",
                            render: r =>
                                r.employee?.name || "—"
                        },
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
                            render: r =>
                                formatDate(r.createdAt)
                        },
                        {
                            label: "Status",
                            render: r => (
                                <Status value={r.status} />
                            )
                        },
                        {
                            label: "Reviewed by",
                            render: r =>
                                r.reviewedBy?.name || "—"
                        },
                        {
                            label: "Action",
                            render: r => (
                                <button
                                    className="btn btn-sm btn-outline-secondary"
                                    onClick={() => view(r._id)}
                                >
                                    <Eye size={16} />
                                    View document
                                </button>
                            )
                        }
                    ]}
                />
            )}

            {selected && (
                <div className="content-panel">
                    <div className="panel-top">
                        <div>
                            <h3>
                                {selected.title}
                            </h3>

                            <p>
                                Employee:{" "}
                                {selected.employee?.name}
                            </p>

                            <Status
                                value={selected.status}
                            />
                        </div>

                        <button
                            className="btn btn-sm btn-outline-secondary"
                            onClick={() => setSelected(null)}
                        >
                            Close
                        </button>
                    </div>

                    <pre
                        style={{
                            whiteSpace: "pre-wrap",
                            overflowWrap: "anywhere",
                            padding: "22px",
                            background: "#f4f7f9",
                            borderRadius: "8px",
                            fontFamily: "inherit",
                            lineHeight: 1.8
                        }}
                    >
                        {selected.content}
                    </pre>

                    {selected.status === "PENDING" && (
                        <>
                            <label className="form-field">
                                <span>Review comment</span>

                                <textarea
                                    className="form-control"
                                    rows={3}
                                    maxLength={500}
                                    value={comment}
                                    onChange={e =>
                                        setComment(e.target.value)
                                    }
                                />
                            </label>

                            <div className="action-row">
                                <button
                                    className="btn btn-success"
                                    disabled={busy}
                                    onClick={() =>
                                        review("VERIFIED")
                                    }
                                >
                                    <FileCheck size={17} />
                                    Verify document
                                </button>

                                <button
                                    className="btn btn-outline-danger"
                                    disabled={busy}
                                    onClick={() =>
                                        review("REJECTED")
                                    }
                                >
                                    <FileX size={17} />
                                    Reject document
                                </button>
                            </div>
                        </>
                    )}

                    {selected.status !== "PENDING" && (
                        <p>
                            <strong>Review comment:</strong>{" "}
                            {selected.reviewComment ||
                                "No comment provided."}
                        </p>
                    )}
                </div>
            )}
        </>
    );
}