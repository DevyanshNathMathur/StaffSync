import { useState, useEffect, useCallback } from "react";
import { api } from "../api/client";

export function useRecords(endpoint) {
    const [records, setRecords] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const reload = useCallback(async () => {
        setLoading(true);
        setError("");

        try {
            const result = await api(endpoint);
            setRecords(result.records || []);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }, [endpoint]);

    useEffect(() => {
        reload();
    }, [reload]);

    return { records, loading, error, reload };
}

export function SectionHeader({ title, subtitle }) {
    return (
        <div className="section-heading">
            <h2>{title}</h2>
            <p>{subtitle}</p>
        </div>
    );
}

export function Message({ error, message }) {
    if (!error && !message) return null;

    return (
        <div
            role="status"
            className={`alert ${
                error ? "alert-danger" : "alert-success"
            }`}
        >
            {error || message}
        </div>
    );
}

export function Status({ value }) {
    return (
        <span className={`status status-${String(value).toLowerCase()}`}>
            {String(value).replaceAll("_", " ")}
        </span>
    );
}

export function DataTable({ columns, records }) {
    return (
        <div className="table-panel">
            <div className="table-responsive">
                <table className="table align-middle mb-0">
                    <thead>
                        <tr>
                            {columns.map(column => (
                                <th key={column.label}>
                                    {column.label}
                                </th>
                            ))}
                        </tr>
                    </thead>

                    <tbody>
                        {records.length === 0 ? (
                            <tr>
                                <td
                                    colSpan={columns.length}
                                    className="empty-state"
                                >
                                    No records available.
                                </td>
                            </tr>
                        ) : (
                            records.map(record => (
                                <tr key={record._id}>
                                    {columns.map(column => (
                                        <td key={column.label}>
                                            {column.render(record)}
                                        </td>
                                    ))}
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

export function Field({ label, ...props }) {
    return (
        <label className="form-field">
            <span>{label}</span>
            <input className="form-control" {...props} />
        </label>
    );
}

export function formatDate(value) {
    if (!value) return "—";

    const date = new Date(value);

    return Number.isNaN(date.getTime())
        ? "—"
        : date.toLocaleDateString("en-GB", {
            day: "2-digit",
            month: "short",
            year: "numeric",
            timeZone: "UTC"
        });
}

export function formatTime(value) {
    if (!value) return "—";

    return new Date(value).toLocaleTimeString(
        "en-IN",
        {
            hour: "2-digit",
            minute: "2-digit"
        }
    );
}

export function dateInput(value) {
    return value ? String(value).slice(0, 10) : "";
}

export function Footer() {
    return (
        <footer
            className="site-footer"
            style={{
                justifyContent: "center",
                textAlign: "center"
            }}
        >
            <span>
                © 2026 Devyansh Nath Mathur. StaffSync. All rights reserved.
            </span>
        </footer>
    );
}