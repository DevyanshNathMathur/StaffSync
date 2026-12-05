import { useState } from "react";

import { api } from "../api/client";
import LeaveApply from "./LeaveApply";

import {
    useRecords,
    SectionHeader,
    Message,
    DataTable,
    Status,
    formatDate
} from "../components/Common";

export default function LeaveList() {
    const { records, loading, error, reload } =
        useRecords("/leaves");

    const [message, setMessage] = useState("");
    const [actionError, setActionError] = useState("");

    async function cancel(id) {
        if (!window.confirm("Cancel this leave request?")) {
            return;
        }

        setActionError("");
        setMessage("");

        try {
            const result = await api(
                `/leaves/${id}/cancel`,
                { method: "PATCH" }
            );

            setMessage(result.message);
            await reload();

        } catch (err) {
            setActionError(err.message);
        }
    }

    return (
        <>
            <SectionHeader
                title="My leaves"
                subtitle="Submit leave applications and track their approval status."
            />

            <LeaveApply onSuccess={reload} />

            <Message
                error={error || actionError}
                message={message}
            />

            <h3 className="subheading">Leave history</h3>

            {loading ? <p>Loading records...</p> : (
                <DataTable
                    records={records}
                    columns={[
                        { label: "Type", render: r => r.leaveType },
                        { label: "From", render: r => formatDate(r.startDate) },
                        { label: "To", render: r => formatDate(r.endDate) },
                        { label: "Days", render: r => r.totalDays },
                        { label: "Reason", render: r => r.reason },
                        { label: "Status", render: r => <Status value={r.status} /> },
                        {
                            label: "Review",
                            render: r => r.reviewComment || "—"
                        },
                        {
                            label: "Action",
                            render: r => r.status === "PENDING" ? (
                                <button
                                    className="btn btn-sm btn-outline-danger"
                                    onClick={() => cancel(r._id)}
                                >
                                    Cancel
                                </button>
                            ) : "—"
                        }
                    ]}
                />
            )}
        </>
    );
}