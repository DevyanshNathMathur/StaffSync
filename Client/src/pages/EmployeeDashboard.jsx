import DashboardLayout, {
    Overview
} from "../components/DashboardLayout";

import Attendance from "../employee/Attendance";
import LeaveList from "../employee/LeaveList";
import Announcements from "../employee/Announcements";
import Profile from "../employee/Profile";
import Training from "../employee/Training";
import Documents from "../employee/Documents";

import { useAuth } from "../auth/AuthContext";

export default function EmployeeDashboard() {
    const { user } = useAuth();

    const sections = [
        {
            id: "overview",
            label: "Overview",
            content: (
                <>
                    <Overview
                        title={`Welcome, ${user.name}`}
                        description="Manage your workday and stay connected with your organization."
                        items={[
                            {
                                key: "attendanceDays",
                                label: "Attendance days",
                                icon: "attendance"
                            },
                            {
                                key: "pendingLeaves",
                                label: "Pending leaves",
                                icon: "leaves"
                            },
                            {
                                key: "approvedLeaves",
                                label: "Approved leaves",
                                icon: "leaves"
                            },
                            {
                                key: "trainingPrograms",
                                label: "Training programs",
                                icon: "training"
                            }
                        ]}
                    />

                    <Announcements />
                </>
            )
        },
        {
            id: "attendance",
            label: "My Attendance",
            content: <Attendance />
        },
        {
            id: "leaves",
            label: "My Leaves",
            content: <LeaveList />
        },
        {
            id: "announcements",
            label: "Announcements",
            content: <Announcements />
        },
        {
            id: "training",
            label: "My Training",
            content: <Training />
        },
        {
            id: "documents",
            label: "My Documents",
            content: <Documents />
        },
        {
            id: "profile",
            label: "My Profile",
            content: <Profile />
        }
    ];

    return (
        <DashboardLayout
            title="Employee Workspace"
            sections={sections}
        />
    );
}