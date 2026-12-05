import {
    useState,
    useEffect,
    useCallback
} from "react";

import { useNavigate } from "react-router-dom";

import {
    Building2,
    LayoutDashboard,
    Users,
    CalendarDays,
    Clock,
    Megaphone,
    GraduationCap,
    UserRound,
    LogOut,
    Menu,
    Bell,
    X,
    RefreshCw,
    CheckCheck
} from "lucide-react";

import { useAuth } from "../auth/AuthContext";
import { api } from "../api/client";

import {
    Footer,
    Message,
    formatDate
} from "./Common";

const icons = {
    overview: LayoutDashboard,
    employees: Users,
    team: Users,
    attendance: Clock,
    leaves: CalendarDays,
    announcements: Megaphone,
    training: GraduationCap,
    profile: UserRound
};

const notificationIcons = {
    LEAVE: CalendarDays,
    ANNOUNCEMENT: Megaphone,
    TRAINING: GraduationCap,
    EMPLOYEE: Users
};

function NotificationCenter() {
    const [open, setOpen] = useState(false);
    const [records, setRecords] = useState([]);
    const [read, setRead] = useState([]);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const load = useCallback(async () => {
        setLoading(true);
        setError("");

        try {
            const result = await api("/notifications");

            setRecords(result.records || []);

        } catch (err) {
            setError(err.message);

        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        load();

        const interval = setInterval(() => {
            load();
        }, 30000);

        return () => clearInterval(interval);

    }, [load]);

    useEffect(() => {
        if (!open) return;

        function closeOnEscape(event) {
            if (event.key === "Escape") {
                setOpen(false);
            }
        }

        window.addEventListener(
            "keydown",
            closeOnEscape
        );

        return () => {
            window.removeEventListener(
                "keydown",
                closeOnEscape
            );
        };

    }, [open]);

    const unreadCount = records.filter(
        record => !read.includes(record.id)
    ).length;

    function markAllRead() {
        setRead(previous => [
            ...new Set([
                ...previous,
                ...records.map(record => record.id)
            ])
        ]);
    }

    function markRead(id) {
        setRead(previous =>
            previous.includes(id)
                ? previous
                : [...previous, id]
        );
    }

    return (
        <div style={{ position: "relative" }}>
            <button
                type="button"
                className="btn btn-outline-secondary"
                aria-label="Notifications"
                aria-expanded={open}
                style={{
                    position: "relative",
                    width: "42px",
                    height: "42px",
                    padding: "0"
                }}
                onClick={() => {
                    setOpen(!open);

                    if (!open) {
                        load();
                    }
                }}
            >
                <Bell size={20} />

                {unreadCount > 0 && (
                    <span
                        style={{
                            position: "absolute",
                            top: "-7px",
                            right: "-7px",
                            background: "#a63e3e",
                            color: "#fff",
                            borderRadius: "20px",
                            padding: "2px 6px",
                            fontSize: "10px",
                            fontWeight: 700
                        }}
                    >
                        {unreadCount > 99
                            ? "99+"
                            : unreadCount}
                    </span>
                )}
            </button>

            {open && (
                <section
                    aria-label="Notification panel"
                    style={{
                        position: "absolute",
                        right: 0,
                        top: "55px",
                        width: "min(390px, 80vw)",
                        background: "#ffffff",
                        border: "1px solid #dce5e8",
                        borderRadius: "12px",
                        boxShadow: "0 15px 45px #132e3225",
                        zIndex: 1100,
                        overflow: "hidden"
                    }}
                >
                    <div
                        style={{
                            padding: "18px",
                            borderBottom: "1px solid #dce5e8",
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center"
                        }}
                    >
                        <div>
                            <h3
                                style={{
                                    fontSize: "17px",
                                    margin: "0 0 5px",
                                    fontWeight: 700
                                }}
                            >
                                Notifications
                            </h3>

                            <small>
                                {unreadCount} unread updates
                            </small>
                        </div>

                        <button
                            className="btn btn-sm"
                            onClick={() => setOpen(false)}
                            aria-label="Close notifications"
                        >
                            <X size={20} />
                        </button>
                    </div>

                    <div
                        style={{
                            display: "flex",
                            gap: "8px",
                            padding: "12px",
                            borderBottom: "1px solid #edf1f2"
                        }}
                    >
                        <button
                            className="btn btn-sm btn-outline-secondary"
                            onClick={markAllRead}
                        >
                            <CheckCheck size={15} />
                            Mark all as read
                        </button>

                        <button
                            className="btn btn-sm btn-outline-secondary"
                            onClick={load}
                            disabled={loading}
                            aria-label="Refresh notifications"
                        >
                            <RefreshCw size={15} />
                            Refresh
                        </button>
                    </div>

                    <div
                        style={{
                            maxHeight: "420px",
                            overflowY: "auto"
                        }}
                    >
                        {error && (
                            <div style={{ padding: "15px" }}>
                                <Message error={error} />
                            </div>
                        )}

                        {!records.length && !error && (
                            <div
                                style={{
                                    padding: "30px",
                                    textAlign: "center",
                                    color: "#687986"
                                }}
                            >
                                <Bell size={27} />

                                <p style={{ marginTop: "10px" }}>
                                    {loading
                                        ? "Loading notifications..."
                                        : "You're all caught up."}
                                </p>
                            </div>
                        )}

                        {records.map(record => {
                            const Icon =
                                notificationIcons[record.type]
                                || Bell;

                            const isRead =
                                read.includes(record.id);

                            return (
                                <button
                                    type="button"
                                    key={record.id}
                                    onClick={() =>
                                        markRead(record.id)
                                    }
                                    style={{
                                        display: "flex",
                                        width: "100%",
                                        gap: "12px",
                                        textAlign: "left",
                                        padding: "16px",
                                        background: isRead
                                            ? "#ffffff"
                                            : "#f0f7f4",
                                        border: "none",
                                        borderBottom:
                                            "1px solid #edf1f2",
                                        color: "#172633"
                                    }}
                                >
                                    <span
                                        className="stat-icon"
                                        style={{
                                            flexShrink: 0
                                        }}
                                    >
                                        <Icon size={18} />
                                    </span>

                                    <span style={{ flex: 1 }}>
                                        <strong
                                            style={{
                                                display: "block",
                                                fontSize: "13px",
                                                marginBottom: "5px"
                                            }}
                                        >
                                            {record.title}
                                        </strong>

                                        <span
                                            style={{
                                                display: "block",
                                                fontSize: "12px",
                                                lineHeight: 1.6,
                                                overflowWrap: "anywhere"
                                            }}
                                        >
                                            {record.message}
                                        </span>

                                        <small
                                            style={{
                                                display: "block",
                                                marginTop: "7px"
                                            }}
                                        >
                                            {formatDate(record.date)}
                                        </small>
                                    </span>

                                    {!isRead && (
                                        <span
                                            style={{
                                                width: "8px",
                                                height: "8px",
                                                borderRadius: "50%",
                                                background: "#12645d",
                                                flexShrink: 0,
                                                marginTop: "5px"
                                            }}
                                        />
                                    )}
                                </button>
                            );
                        })}
                    </div>

                    <div
                        style={{
                            padding: "12px",
                            textAlign: "center",
                            color: "#687986",
                            fontSize: "11px",
                            borderTop: "1px solid #edf1f2"
                        }}
                    >
                        StaffSync workspace updates
                    </div>
                </section>
            )}
        </div>
    );
}

export function Overview({
    items,
    title,
    description
}) {
    const [stats, setStats] = useState({});
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        api("/dashboard")
            .then(result => setStats(result.stats))
            .catch(err => setError(err.message))
            .finally(() => setLoading(false));
    }, []);

    return (
        <>
            <div className="overview-banner">
                <span className="eyebrow">
                    WORKSPACE OVERVIEW
                </span>

                <h2>{title}</h2>
                <p>{description}</p>
            </div>

            <Message error={error} />

            <div className="stats-grid">
                {items.map(({ key, label, icon }) => {
                    const Icon =
                        icons[icon] || LayoutDashboard;

                    return (
                        <article
                            className="stat-card"
                            key={key}
                        >
                            <div className="stat-icon">
                                <Icon size={22} />
                            </div>

                            <span>{label}</span>

                            <strong>
                                {loading
                                    ? "..."
                                    : error
                                        ? "—"
                                        : stats[key] ?? 0}
                            </strong>
                        </article>
                    );
                })}
            </div>
        </>
    );
}

export default function DashboardLayout({
    title,
    sections
}) {
    const [active, setActive] =
        useState("overview");

    const [mobileOpen, setMobileOpen] =
        useState(false);

    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const section = sections.find(
        item => item.id === active
    ) || sections[0];

    function signOut() {
        logout();
        navigate("/login", { replace: true });
    }

    return (
        <div className="workspace">
            <aside
                className={`sidebar ${
                    mobileOpen ? "sidebar-open" : ""
                }`}
            >
                <div className="brand sidebar-brand">
                    <span className="brand-mark">
                        <Building2 size={22} />
                    </span>

                    StaffSync
                </div>

                <div className="sidebar-role">
                    {title}
                </div>

                <span className="sidebar-label">
                    WORKSPACE
                </span>

                <nav className="sidebar-nav">
                    {sections.map(item => {
                        const Icon =
                            icons[item.id] || LayoutDashboard;

                        return (
                            <button
                                type="button"
                                key={item.id}
                                className={
                                    item.id === active
                                        ? "nav-item active"
                                        : "nav-item"
                                }
                                onClick={() => {
                                    setActive(item.id);
                                    setMobileOpen(false);
                                }}
                            >
                                <Icon size={19} />
                                {item.label}
                            </button>
                        );
                    })}
                </nav>

                <div className="sidebar-bottom">
                    <button
                        className="nav-item"
                        onClick={signOut}
                    >
                        <LogOut size={19} />
                        Sign out
                    </button>
                </div>
            </aside>

            <div className="workspace-main">
                <header className="workspace-header">
                    <div className="header-title">
                        <button
                            className="mobile-menu btn"
                            onClick={() =>
                                setMobileOpen(!mobileOpen)
                            }
                            aria-label="Toggle navigation"
                        >
                            <Menu />
                        </button>

                        <div>
                            <small>{title}</small>
                            <h1>{section.label}</h1>
                        </div>
                    </div>

                    <div
                        style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "20px"
                        }}
                    >
                        <NotificationCenter key={user.id} />

                        <div className="user-badge">
                            <span className="avatar">
                                {user.name.charAt(0).toUpperCase()}
                            </span>

                            <div>
                                <strong>{user.name}</strong>
                                <small>{user.role}</small>
                            </div>
                        </div>
                    </div>
                </header>

                <main className="workspace-content">
                    {section.content}
                </main>

                <Footer />
            </div>
        </div>
    );
}