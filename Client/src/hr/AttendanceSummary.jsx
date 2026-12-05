import { useState } from "react";

import {
    useRecords,
    SectionHeader,
    DataTable,
    Message,
    Status,
    formatDate,
    formatTime
} from "../components/Common";

function formatDuration(minutes = 0) {
    return `${Math.floor(minutes / 60)}h ${minutes % 60}m`;
}

export default function AttendanceSummary() {
    const [date, setDate] = useState("");
    const [search, setSearch] = useState("");
    const [expanded, setExpanded] = useState(null);

    const endpoint = date
        ? `/attendance?date=${encodeURIComponent(date)}`
        : "/attendance";

    const {
        records,
        loading,
        error,
        reload
    } = useRecords(endpoint);

    const filtered = records.filter(record =>
        [
            record.employee?.name,
            record.employee?.email
        ]
            .join(" ")
            .toLowerCase()
            .includes(search.toLowerCase())
    );

    const selectedRecord = filtered.find(
        record => record._id === expanded
    );

    const totalSessions = filtered.reduce(
        (total, record) =>
            total + (record.sessionCount || 0),
        0
    );

    const workingMinutes = filtered.reduce(
        (total, record) =>
            total + (record.workingMinutes || 0),
        0
    );

    return (
        <>
            <SectionHeader
                title="Attendance overview"
                subtitle="Review employee working sessions and recorded attendance."
            />

            <Message error={error} />

            <div className="stats-grid">
                <article className="stat-card">
                    <span>Attendance records</span>
                    <strong>{filtered.length}</strong>
                </article>

                <article className="stat-card">
                    <span>Total sessions</span>
                    <strong>{totalSessions}</strong>
                </article>

                <article className="stat-card">
                    <span>Active sessions</span>

                    <strong>
                        {filtered.filter(
                            record => record.isCheckedIn
                        ).length}
                    </strong>
                </article>

                <article className="stat-card">
                    <span>Completed working time</span>

                    <strong>
                        {formatDuration(workingMinutes)}
                    </strong>
                </article>
            </div>

            <div className="toolbar">
                <input
                    className="form-control"
                    placeholder="Search employee..."
                    value={search}
                    onChange={event =>
                        setSearch(event.target.value)
                    }
                />

                <label>
                    Filter by date

                    <input
                        type="date"
                        className="form-control"
                        value={date}
                        onChange={event => {
                            setDate(event.target.value);
                            setExpanded(null);
                        }}
                    />
                </label>

                <button
                    className="btn btn-outline-secondary"
                    onClick={() => {
                        setDate("");
                        setSearch("");
                        setExpanded(null);
                    }}
                >
                    Show all records
                </button>

                <button
                    className="btn btn-primary"
                    disabled={loading}
                    onClick={reload}
                >
                    Refresh
                </button>
            </div>

            {loading ? (
                <p>Loading attendance...</p>
            ) : (
                <DataTable
                    records={filtered}
                    columns={[
                        {
                            label: "Employee",
                            render: r => r.employee?.name
                        },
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
                            label: "Session status",
                            render: r => (
                                <Status
                                    value={
                                        r.isCheckedIn
                                            ? "ONGOING"
                                            : "COMPLETED"
                                    }
                                />
                            )
                        },
                        {
                            label: "Attendance",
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
                            {selectedRecord.employee?.name}
                            {" — "}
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
                                label: "Status",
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
                        Total working time:{" "}
                        {formatDuration(
                            selectedRecord.workingMinutes
                        )}
                    </strong>
                </div>
            )}
        </>
    );
}