import { useState } from "react";

import { api } from "../api/client";

import {
    useRecords,
    SectionHeader,
    Field,
    Message,
    DataTable,
    Status,
    dateInput,
    formatDate
} from "../components/Common";

const initial = {
    title: "",
    description: "",
    trainer: "",
    department: "",
    startDate: "",
    endDate: "",
    assignedEmployees: [],
    status: "SCHEDULED"
};

export default function TrainingManagement() {
    const { records, loading, error, reload } =
        useRecords("/training");

    const {
        records: employees,
        error: teamError
    } = useRecords("/employees");

    const [form, setForm] = useState(initial);
    const [editing, setEditing] = useState(null);
    const [message, setMessage] = useState("");
    const [actionError, setActionError] = useState("");
    const [busy, setBusy] = useState(false);

    function update(event) {
        setForm({
            ...form,
            [event.target.name]: event.target.value
        });
    }

    function reset() {
        setEditing(null);
        setForm(initial);
    }

    function toggleEmployee(id) {
        setForm(previous => ({
            ...previous,
            assignedEmployees:
                previous.assignedEmployees.includes(id)
                    ? previous.assignedEmployees.filter(
                        value => value !== id
                    )
                    : [...previous.assignedEmployees, id]
        }));
    }

    async function submit(event) {
        event.preventDefault();

        setBusy(true);
        setActionError("");
        setMessage("");

        try {
            const result = await api(
                editing ? `/training/${editing}` : "/training",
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
        if (!window.confirm("Delete this training program?")) {
            return;
        }

        setActionError("");
        setMessage("");

        try {
            const result = await api(`/training/${id}`, {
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
                title="Training management"
                subtitle="Plan learning programs and assign training to your team."
            />

            <Message
                error={error || actionError || teamError}
                message={message}
            />

            <form
                className="content-panel"
                onSubmit={submit}
            >
                <h3>
                    {editing ? "Edit training" : "Create training program"}
                </h3>

                <div className="form-grid">
                    {[
                        ["title", "Program title", "text"],
                        ["trainer", "Trainer", "text"],
                        ["department", "Department", "text"],
                        ["startDate", "Start date", "date"],
                        ["endDate", "End date", "date"]
                    ].map(([name, label, type]) => (
                        <Field
                            key={name}
                            name={name}
                            label={label}
                            type={type}
                            value={form[name]}
                            onChange={update}
                            required={
                                ["title", "startDate", "endDate"]
                                    .includes(name)
                            }
                        />
                    ))}

                    <label className="form-field">
                        <span>Program status</span>

                        <select
                            className="form-select"
                            name="status"
                            value={form.status}
                            onChange={update}
                        >
                            {[
                                "SCHEDULED",
                                "ONGOING",
                                "COMPLETED",
                                "CANCELLED"
                            ].map(status => (
                                <option key={status}>{status}</option>
                            ))}
                        </select>
                    </label>
                </div>

                <label className="form-field">
                    <span>Program description</span>

                    <textarea
                        className="form-control"
                        name="description"
                        value={form.description}
                        onChange={update}
                        maxLength={2000}
                        rows={3}
                        required
                    />
                </label>

                <h4 className="subheading">
                    Assign team members
                </h4>

                <div className="assignment-list">
                    {employees.length === 0 && (
                        <p>No team members assigned to this manager.</p>
                    )}

                    {employees.filter(e => e.user).map(employee => (
                        <label
                            className="checkbox-field"
                            key={employee._id}
                        >
                            <input
                                type="checkbox"
                                checked={form.assignedEmployees.includes(
                                    employee.user._id
                                )}
                                onChange={() => toggleEmployee(
                                    employee.user._id
                                )}
                            />

                            {employee.user.name}
                            {" — "}
                            {employee.designation}
                        </label>
                    ))}
                </div>

                <div className="action-row">
                    <button
                        className="btn btn-primary"
                        disabled={busy}
                    >
                        {editing ? "Save changes" : "Create program"}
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

            {loading ? <p>Loading training programs...</p> : (
                <DataTable
                    records={records}
                    columns={[
                        { label: "Program", render: r => r.title },
                        { label: "Trainer", render: r => r.trainer || "—" },
                        { label: "Start date", render: r => formatDate(r.startDate) },
                        { label: "End date", render: r => formatDate(r.endDate) },
                        {
                            label: "Assigned employees",
                            render: r => r.assignedEmployees
                                ?.map(employee => employee.name)
                                .join(", ") || "None"
                        },
                        { label: "Status", render: r => <Status value={r.status} /> },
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
                                                description: r.description,
                                                trainer: r.trainer,
                                                department: r.department,
                                                startDate: dateInput(r.startDate),
                                                endDate: dateInput(r.endDate),
                                                status: r.status,
                                                assignedEmployees:
                                                    r.assignedEmployees
                                                        .filter(Boolean)
                                                        .map(e => e._id)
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