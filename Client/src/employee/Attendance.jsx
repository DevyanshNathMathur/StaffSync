import { useState } from "react";

import {
    Clock,
    LogIn,
    LogOut,
    CalendarCheck
} from "lucide-react";

import { api } from "../api/client";

import {
    useRecords,
    SectionHeader,
    Message,
    DataTable,
    Status,
    formatDate,
    formatTime
} from "../components/Common";

function formatDuration(minutes = 0) {
    const hours = Math.floor(minutes / 60);
    const remaining = minutes % 60;

    return `${hours}h ${remaining}m`;
}

function localDate() {
    const now = new Date();

    return [
        now.getFullYear(),
        String(now.getMonth() + 1).padStart(2, "0"),
        String(now.getDate()).padStart(2, "0")
    ].join("-");
}

export default function Attendance() {
    const {
        records,
        error,
        loading,
        reload
    } = useRecords("/attendance");

    const [message, setMessage] = useState("");
    const [actionError, setActionError] = useState("");
    const [busy, setBusy] = useState(false);
    const [expanded, setExpanded] = useState(null);

    const todayRecord = records.find(
        record => record.date === localDate()
    );

    const activeRecord = records.find(
        record => record.isCheckedIn
    );

    const isCheckedIn = Boolean(activeRecord);

    async function mark(action) {
        setBusy(true);
        setActionError("");
        setMessage("");

        try {
            const result = await api(
                `/attendance/${action}`,
                {
                    method: "POST"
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

    const selectedRecord = records.find(
        record => record._id === expanded
    );

    return (
        <>
            <SectionHeader
                title="My attendance"
                subtitle="Manage your daily working sessions and review attendance history."
            />

            <Message
                error={actionError || error}
                message={message}
            />

            <div className="stats-grid">
                <article className="stat-card">
                    <div className="stat-icon">
                        <Clock size={22} />
                    </div>

                    <span>Current status</span>

                    <strong style={{ fontSize: "21px" }}>
                        {loading
                            ? "Loading..."
                            : isCheckedIn
                                ? "Checked in"
                                : "Checked out"}
                    </strong>
                </article>

                <article className="stat-card">
                    <div className="stat-icon">
                        <CalendarCheck size={22} />
                    </div>

                    <span>Today's sessions</span>

                    <strong>
                        {todayRecord?.sessionCount || 0}
                    </strong>
                </article>

                <article className="stat-card">
                    <div className="stat-icon">
                        <Clock size={22} />
                    </div>

                    <span>Completed working time</span>

                    <strong>
                        {formatDuration(
                            todayRecord?.workingMinutes || 0
                        )}
                    </strong>
                </article>

                <article className="stat-card">
                    <div className="stat-icon">
                        <LogIn size={22} />
                    </div>

                    <span>First check-in today</span>

                    <strong style={{ fontSize: "22px" }}>
                        {formatTime(todayRecord?.checkIn)}
                    </strong>
                </article>
            </div>

            <div className="content-panel attendance-actions">
                <div className="attendance-title">
                    <Clock size={28} />

                    <div>
                        <h3>Daily attendance</h3>

                        <p>
                            {isCheckedIn
                                ? "Your working session is active."
                                : "Start a new working session."}
                        </p>
                    </div>
                </div>

                <div className="action-row">
                    <button
                        className="btn btn-primary"
                        disabled={
                            busy ||
                            loading ||
                            Boolean(error) ||
                            isCheckedIn
                        }
                        onClick={() => mark("check-in")}
                    >
                        <LogIn size={17} />
                        Check in
                    </button>

                    <button
                        className="btn btn-outline-secondary"
                        disabled={
                            busy ||
                            loading ||
                            Boolean(error) ||
                            !isCheckedIn
                        }
                        onClick={() => mark("check-out")}
                    >
                        <LogOut size={17} />
                        Check out
                    </button>
                </div>
            </div>

            <h3 className="subheading">
                Attendance history
            </h3>

            {loading ? (
                <p>Loading records...</p>
            ) : (
                <DataTable
                    records={records}
                    columns={[
                        {
                            label: "Date",
                            render: r => formatDate(r.date)
                        },
                        {
                            label: "First check-in",
                            render: r => formatTime(r.checkIn)
                        },
                        {
                            label: "Last check-out",
                            render: r => {
                                const completed =
                                    (r.sessions || []).filter(
                                        s => s.checkOut
                                    );

                                return formatTime(
                                    completed.at(-1)?.checkOut
                                );
                            }
                        },
                        {
                            label: "Sessions",
                            render: r => r.sessionCount
                        },
                        {
                            label: "Working time",
                            render: r =>
                                formatDuration(r.workingMinutes)
                        },
                        {
                            label: "Status",
                            render: r => (
                                <Status value={r.status} />
                            )
                        },
                        {
                            label: "Details",
                            render: r => (
                                <button
                                    className="btn btn-sm btn-outline-secondary"
                                    onClick={() =>
                                        setExpanded(
                                            expanded === r._id
                                                ? null
                                                : r._id
                                        )
                                    }
                                >
                                    {expanded === r._id
                                        ? "Hide sessions"
                                        : "View sessions"}
                                </button>
                            )
                        }
                    ]}
                />
            )}

            {selectedRecord && (
                <div className="content-panel">
                    <div className="panel-top">
                        <h3 style={{ margin: 0 }}>
                            Sessions —{" "}
                            {formatDate(selectedRecord.date)}
                        </h3>

                        <button
                            className="btn btn-sm btn-outline-secondary"
                            onClick={() => setExpanded(null)}
                        >
                            Close
                        </button>
                    </div>

                    <DataTable
                        records={
                            (selectedRecord.sessions || [])
                                .map((session, index) => ({
                                    ...session,
                                    _id: `${selectedRecord._id}-${index}`,
                                    sessionNumber: index + 1
                                }))
                        }
                        columns={[
                            {
                                label: "Session",
                                render: r => r.sessionNumber
                            },
                            {
                                label: "Check in",
                                render: r => formatTime(r.checkIn)
                            },
                            {
                                label: "Check out",
                                render: r => formatTime(r.checkOut)
                            },
                            {
                                label: "Duration",
                                render: r =>
                                    formatDuration(r.workingMinutes)
                            },
                            {
                                label: "Session status",
                                render: r => (
                                    <Status
                                        value={
                                            r.checkOut
                                                ? "COMPLETED"
                                                : "ONGOING"
                                        }
                                    />
                                )
                            }
                        ]}
                    />

                    <strong>
                        Total completed working time:{" "}
                        {formatDuration(
                            selectedRecord.workingMinutes
                        )}
                    </strong>
                </div>
            )}
        </>
    );
}