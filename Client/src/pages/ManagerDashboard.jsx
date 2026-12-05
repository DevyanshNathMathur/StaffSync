import DashboardLayout, {
    Overview
} from "../components/DashboardLayout";

import LeaveApplications from "../manager/LeaveApplications";
import TrainingManagement from "../manager/TrainingManagement";
import AttendanceSummary from "../hr/AttendanceSummary";
import Announcements from "../employee/Announcements";
import Profile from "../employee/Profile";

import { useAuth } from "../auth/AuthContext";

import {
    useRecords,
    SectionHeader,
    Message,
    DataTable
} from "../components/Common";

function TeamDirectory() {
    const { records, loading, error } =
        useRecords("/employees");

    return (
        <>
            <SectionHeader
                title="My team"
                subtitle="View the workforce assigned to your management."
            />

            <Message error={error} />

            {loading ? <p>Loading team...</p> : (
                <DataTable
                    records={records}
                    columns={[
                        { label: "Employee ID", render: r => r.employeeId },
                        { label: "Name", render: r => r.user?.name },
                        { label: "Email", render: r => r.user?.email },
                        { label: "Department", render: r => r.department },
                        { label: "Designation", render: r => r.designation }
                    ]}
                />
            )}
        </>
    );
}

export default function ManagerDashboard() {
    const { user } = useAuth();

    const sections = [
        {
            id: "overview",
            label: "Overview",
            content: (
                <Overview
                    title={`Welcome, ${user.name}`}
                    description="Support your team, manage leave requests and organize professional development."
                    items={[
                        { key: "teamMembers", label: "Team members", icon: "team" },
                        { key: "presentToday", label: "Present today", icon: "attendance" },
                        { key: "pendingLeaves", label: "Pending leaves", icon: "leaves" },
                        { key: "trainingPrograms", label: "Training programs", icon: "training" }
                    ]}
                />
            )
        },
        {
            id: "team",
            label: "My Team",
            content: <TeamDirectory />
        },
        {
            id: "attendance",
            label: "Team Attendance",
            content: <AttendanceSummary />
        },
        {
            id: "leaves",
            label: "Leave Applications",
            content: <LeaveApplications />
        },
        {
            id: "training",
            label: "Training Management",
            content: <TrainingManagement />
        },
        {
            id: "announcements",
            label: "Announcements",
            content: <Announcements />
        },
        {
            id: "profile",
            label: "My Profile",
            content: <Profile />
        }
    ];

    return (
        <DashboardLayout
            title="Manager Workspace"
            sections={sections}
        />
    );
}
