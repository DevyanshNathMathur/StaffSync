import DashboardLayout, {
    Overview
} from "../components/DashboardLayout";

import EmployeeCRUD from "../hr/EmployeeCRUD";
import AttendanceSummary from "../hr/AttendanceSummary";
import LeaveApplications from "../hr/LeaveApplications";
import AnnouncementsManager from "../hr/AnnouncementsManager";
import DocumentManagement from "../hr/DocumentManagement";
import Profile from "../employee/Profile";

import { useAuth } from "../auth/AuthContext";

export default function HrDashboard() {
    const { user } = useAuth();

    const sections = [
        {
            id: "overview",
            label: "Overview",
            content: (
                <Overview
                    title={`Welcome, ${user.name}`}
                    description="Manage your workforce and streamline people operations."
                    items={[
                        {
                            key: "employees",
                            label: "Active staff",
                            icon: "employees"
                        },
                        {
                            key: "presentToday",
                            label: "Present today",
                            icon: "attendance"
                        },
                        {
                            key: "pendingLeaves",
                            label: "Pending leaves",
                            icon: "leaves"
                        },
                        {
                            key: "announcements",
                            label: "Published announcements",
                            icon: "announcements"
                        }
                    ]}
                />
            )
        },
        {
            id: "employees",
            label: "Employee Management",
            content: <EmployeeCRUD />
        },
        {
            id: "attendance",
            label: "Attendance Overview",
            content: <AttendanceSummary />
        },
        {
            id: "leaves",
            label: "Leave Applications",
            content: <LeaveApplications />
        },
        {
            id: "announcements",
            label: "Announcement Management",
            content: <AnnouncementsManager />
        },
        {
            id: "documents",
            label: "Document Management",
            content: <DocumentManagement />
        },
        {
            id: "profile",
            label: "My Profile",
            content: <Profile />
        }
    ];

    return (
        <DashboardLayout
            title="HR Workspace"
            sections={sections}
        />
    );
}