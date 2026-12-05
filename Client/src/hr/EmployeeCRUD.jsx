import { useState, useEffect } from "react";

import { api } from "../api/client";

import {
    useRecords,
    SectionHeader,
    Field,
    Message,
    DataTable,
    Status
} from "../components/Common";

const initial = {
    name: "",
    email: "",
    password: "",
    role: "EMPLOYEE",
    department: "",
    designation: "",
    phone: "",
    manager: ""
};

export default function EmployeeCRUD() {
    const { records, loading, error, reload } =
        useRecords("/employees");

    const [managers, setManagers] = useState([]);
    const [form, setForm] = useState(initial);
    const [editing, setEditing] = useState(null);
    const [search, setSearch] = useState("");
    const [showForm, setShowForm] = useState(false);
    const [message, setMessage] = useState("");
    const [actionError, setActionError] = useState("");
    const [busy, setBusy] = useState(false);

    async function loadManagers() {
        try {
            const result = await api("/employees/managers");
            setManagers(result.records);
        } catch (err) {
            setActionError(err.message);
        }
    }

    useEffect(() => {
        loadManagers();
    }, []);

    function update(event) {
        setForm({
            ...form,
            [event.target.name]: event.target.value
        });
    }

    function startEdit(record) {
        setEditing(record._id);

        setForm({
            ...initial,
            name: record.user?.name || "",
            email: record.user?.email || "",
            role: record.user?.role || "EMPLOYEE",
            department: record.department,
            designation: record.designation,
            phone: record.phone || "",
            manager: record.manager?._id || ""
        });

        setShowForm(true);
        setActionError("");
    }

    function reset() {
        setEditing(null);
        setForm(initial);
        setShowForm(false);
    }

    async function submit(event) {
        event.preventDefault();

        setBusy(true);
        setActionError("");
        setMessage("");

        try {
            const result = await api(
                editing ? `/employees/${editing}` : "/employees",
                {
                    method: editing ? "PUT" : "POST",
                    body: form
                }
            );

            setMessage(result.message);

            reset();
            await reload();
            await loadManagers();

        } catch (err) {
            setActionError(err.message);
        } finally {
            setBusy(false);
        }
    }

    async function deactivate(id) {
        if (!window.confirm("Deactivate this employee account?")) {
            return;
        }

        setActionError("");
        setMessage("");

        try {
            const result = await api(`/employees/${id}`, {
                method: "DELETE"
            });

            setMessage(result.message);
            await reload();
            await loadManagers();

        } catch (err) {
            setActionError(err.message);
        }
    }

    const filtered = records.filter(record =>
        [
            record.user?.name,
            record.user?.email,
            record.employeeId,
            record.department,
            record.designation
        ].join(" ").toLowerCase().includes(search.toLowerCase())
    );

    return (
        <>
            <SectionHeader
                title="Employee management"
                subtitle="Create, organize and maintain workforce records."
            />

            <Message
                error={error || actionError}
                message={message}
            />

            <div className="toolbar">
                <input
                    className="form-control"
                    placeholder="Search employees..."
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                />

                <button
                    className="btn btn-primary"
                    onClick={() => {
                        setEditing(null);
                        setForm(initial);
                        setShowForm(true);
                    }}
                >
                    + Add employee
                </button>
            </div>

            {showForm && (
                <form
                    className="content-panel"
                    onSubmit={submit}
                >
                    <h3>
                        {editing ? "Edit employee" : "New employee"}
                    </h3>

                    <div className="form-grid">
                        {[
                            ["name", "Full name"],
                            ["email", "Email address"],
                            ["department", "Department"],
                            ["designation", "Designation"],
                            ["phone", "Contact number"]
                        ].map(([key, label]) => (
                            <Field
                                key={key}
                                label={label}
                                name={key}
                                value={form[key]}
                                onChange={update}
                                type={key === "email" ? "email" : "text"}
                                readOnly={editing && key === "email"}
                                required={key !== "phone"}
                            />
                        ))}

                        {!editing && (
                            <>
                                <Field
                                    label="Temporary password"
                                    name="password"
                                    type="password"
                                    minLength={8}
                                    value={form.password}
                                    onChange={update}
                                    required
                                />

                                <label className="form-field">
                                    <span>Role</span>

                                    <select
                                        className="form-select"
                                        name="role"
                                        value={form.role}
                                        onChange={update}
                                    >
                                        <option value="EMPLOYEE">
                                            Employee
                                        </option>
                                        <option value="MANAGER">
                                            Manager
                                        </option>
                                    </select>
                                </label>
                            </>
                        )}

                        <label className="form-field">
                            <span>Reporting manager</span>

                            <select
                                className="form-select"
                                name="manager"
                                value={form.manager}
                                onChange={update}
                            >
                                <option value="">Not assigned</option>

                                {managers.map(manager => (
                                    <option
                                        key={manager._id}
                                        value={manager._id}
                                    >
                                        {manager.name}
                                    </option>
                                ))}
                            </select>
                        </label>
                    </div>

                    <div className="action-row">
                        <button
                            className="btn btn-primary"
                            disabled={busy}
                        >
                            {busy ? "Saving..." : "Save employee"}
                        </button>

                        <button
                            type="button"
                            className="btn btn-outline-secondary"
                            onClick={reset}
                        >
                            Cancel
                        </button>
                    </div>
                </form>
            )}

            {loading ? <p>Loading employees...</p> : (
                <DataTable
                    records={filtered}
                    columns={[
                        { label: "Employee ID", render: r => r.employeeId },
                        {
                            label: "Employee",
                            render: r => (
                                <>
                                    <strong>{r.user?.name}</strong>
                                    <small className="table-secondary">
                                        {r.user?.email}
                                    </small>
                                </>
                            )
                        },
                        { label: "Department", render: r => r.department },
                        { label: "Designation", render: r => r.designation },
                        { label: "Role", render: r => r.user?.role },
                        {
                            label: "Status",
                            render: r => (
                                <Status value={r.employmentStatus} />
                            )
                        },
                        {
                            label: "Actions",
                            render: r => r.user?.role !== "HR" ? (
                                <div className="action-row">
                                    <button
                                        className="btn btn-sm btn-outline-secondary"
                                        onClick={() => startEdit(r)}
                                    >
                                        Edit
                                    </button>

                                    {r.employmentStatus === "ACTIVE" && (
                                        <button
                                            className="btn btn-sm btn-outline-danger"
                                            onClick={() => deactivate(r._id)}
                                        >
                                            Deactivate
                                        </button>
                                    )}
                                </div>
                            ) : "Protected"
                        }
                    ]}
                />
            )}
        </>
    );
}