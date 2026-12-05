import { Link } from "react-router-dom";

import {
    Users,
    CalendarCheck,
    GraduationCap,
    ShieldCheck,
    ArrowUpRight,
    LayoutDashboard,
    Clock,
    Building2
} from "lucide-react";

import { Footer } from "../components/Common";

const features = [
    {
        icon: Users,
        title: "Employee Management",
        text: "Organize workforce records and manage teams in one workspace."
    },
    {
        icon: CalendarCheck,
        title: "Attendance & Leaves",
        text: "Simplify attendance tracking and employee leave workflows."
    },
    {
        icon: GraduationCap,
        title: "Training & Development",
        text: "Create learning programs and support professional growth."
    },
    {
        icon: ShieldCheck,
        title: "Controlled Access",
        text: "Role-based access for HR personnel, managers and employees."
    }
];

export default function LandingPage() {
    return (
        <div className="public-page">
            <header className="public-header">
                <Link to="/" className="brand">
                    <span className="brand-mark">
                        <Building2 size={23} />
                    </span>
                    StaffSync
                </Link>

                <nav className="public-nav">
                    <a href="#features">Platform</a>
                    <a href="#roles">Solutions</a>

                    <Link to="/login">Sign in</Link>

                    <Link
                        to="/register"
                        className="btn btn-primary"
                    >
                        Get started
                    </Link>
                </nav>
            </header>

            <main>
                <section className="hero-section">
                    <div className="hero-copy">
                        <span className="eyebrow">
                            THE MODERN WORKPLACE
                        </span>

                        <h1>
                            Better people management.
                            <span> Better work.</span>
                        </h1>

                        <p>
                            One connected workspace for employee
                            records, attendance, leave approvals,
                            announcements and team development.
                        </p>

                        <div className="hero-actions">
                            <Link
                                to="/login"
                                className="btn btn-primary"
                            >
                                Access workspace
                                <ArrowUpRight size={18} />
                            </Link>

                            <a
                                href="#features"
                                className="btn btn-outline-secondary"
                            >
                                Explore platform
                            </a>
                        </div>

                        <div className="hero-assurance">
                            <ShieldCheck size={17} />
                            Role-based workforce management
                        </div>
                    </div>

                    <div className="hero-preview">
                        <div className="preview-header">
                            <LayoutDashboard size={20} />
                            Workforce workspace
                        </div>

                        <div className="preview-intro">
                            <span>WORKSPACE OVERVIEW</span>
                            <h3>People operations</h3>
                            <p>Connected. Organized. Efficient.</p>
                        </div>

                        {[
                            [Users, "Employee directory", "Manage your workforce"],
                            [Clock, "Attendance", "Daily check-in and check-out"],
                            [CalendarCheck, "Leave requests", "Review and organize requests"],
                            [GraduationCap, "Training programs", "Develop your team"]
                        ].map(([Icon, title, text]) => (
                            <div className="preview-row" key={title}>
                                <div className="preview-icon">
                                    <Icon size={21} />
                                </div>

                                <div>
                                    <strong>{title}</strong>
                                    <small>{text}</small>
                                </div>

                                <ArrowUpRight size={17} />
                            </div>
                        ))}
                    </div>
                </section>

                <section
                    id="features"
                    className="public-section"
                >
                    <span className="eyebrow">
                        PLATFORM CAPABILITIES
                    </span>

                    <h2>Everything your workforce needs.</h2>

                    <div className="feature-grid">
                        {features.map(feature => (
                            <article key={feature.title}>
                                <feature.icon size={26} />
                                <h3>{feature.title}</h3>
                                <p>{feature.text}</p>
                            </article>
                        ))}
                    </div>
                </section>

                <section
                    id="roles"
                    className="public-section roles-section"
                >
                    <span className="eyebrow">
                        BUILT FOR EVERY ROLE
                    </span>

                    <h2>One platform. Three dedicated workspaces.</h2>

                    <div className="role-grid">
                        {[
                            ["HR", "Manage people, attendance, communications and leave requests."],
                            ["Manager", "Oversee teams, review leaves and organize training."],
                            ["Employee", "Manage your profile, attendance and leave applications."]
                        ].map(([role, text]) => (
                            <article key={role}>
                                <h3>{role}</h3>
                                <p>{text}</p>
                            </article>
                        ))}
                    </div>
                </section>
            </main>

            <Footer />
        </div>
    );
}