import { useState } from "react";

import { api } from "../api/client";

import {
    useRecords,
    SectionHeader,
    Message,
    DataTable,
    Status,
    formatDate
} from "../components/Common";

export default function LeaveApplications() {
    const { records, loading, error, reload } =
        useRecords("/leaves");

    const [filter, setFilter] = useState("ALL");
    const [message, setMessage] = useState("");
    const [actionError, setActionError] = useState("");
    const [comments, setComments] = useState({});
    const [busy, setBusy] = useState(false);

    async function review(id, status) {
        setBusy(true);
        setActionError("");
        setMessage("");

        try {
            const result = await api(
                `/leaves/${id}/review`,
                {
                    method: "PATCH",
                    body: {
                        status,
                        comment: comments[id] || ""
                    }
                }
            );

            setMessage(result.message);
            await reload();

        } catch (err) {
            setActionError(err.message);
        } finally {
            setBusy(false);
        }
    }

    const filtered = filter === "ALL"
        ? records
        : records.filter(record => record.status === filter);

    return (
        <>
            <SectionHeader
                title="Leave applications"
                subtitle="Review and process authorized employee leave requests."
            />

            <Message
                error={error || actionError}
                message={message}
            />

            <div className="toolbar">
                <select
                    className="form-select"
                    value={filter}
                    onChange={e => setFilter(e.target.value)}
                >
                    {["ALL", "PENDING", "APPROVED", "REJECTED", "CANCELLED"]
                        .map(value => (
                            <option key={value}>{value}</option>
                        ))}
                </select>
            </div>

            {loading ? <p>Loading applications...</p> : (
                <DataTable
                    records={filtered}
                    columns={[
                        { label: "Employee", render: r => r.employee?.name },
                        { label: "Type", render: r => r.leaveType },
                        {
                            label: "Period",
                            render: r => (
                                `${formatDate(r.startDate)} – ${formatDate(r.endDate)}`
                            )
                        },
                        { label: "Days", render: r => r.totalDays },
                        { label: "Reason", render: r => r.reason },
                        { label: "Status", render: r => <Status value={r.status} /> },
                        {
                            label: "Decision",
                            render: r => r.status === "PENDING" ? (
                                <div className="review-actions">
                                    <input
                                        className="form-control form-control-sm"
                                        placeholder="Review comment"
                                        aria-label="Review comment"
                                        maxLength={500}
                                        value={comments[r._id] || ""}
                                        onChange={e => setComments({
                                            ...comments,
                                            [r._id]: e.target.value
                                        })}
                                    />

                                    <div className="action-row">
                                        <button
                                            className="btn btn-sm btn-success"
                                            disabled={busy}
                                            onClick={() => review(r._id, "APPROVED")}
                                        >
                                            Approve
                                        </button>

                                        <button
                                            className="btn btn-sm btn-outline-danger"
                                            disabled={busy}
                                            onClick={() => review(r._id, "REJECTED")}
                                        >
                                            Reject
                                        </button>
                                    </div>
                                </div>
                            ) : (
                                r.reviewedBy?.name ||
                                r.reviewComment ||
                                "—"
                            )
                        }
                    ]}
                />
            )}
        </>
    );
}