import {
    BrowserRouter,
    Routes,
    Route,
    Navigate
} from "react-router-dom";

import {
    AuthProvider,
    useAuth
} from "./auth/AuthContext";

import LandingPage from "./pages/LandingPage";
import Login from "./auth/Login";
import Register from "./auth/Register";

import EmployeeDashboard from "./pages/EmployeeDashboard";
import HrDashboard from "./pages/HrDashboard";
import ManagerDashboard from "./pages/ManagerDashboard";

import "./App.css";

function ProtectedDashboard() {
    const { user } = useAuth();

    if (!user) {
        return <Navigate to="/login" replace />;
    }

    if (user.role === "HR") {
        return <HrDashboard />;
    }

    if (user.role === "MANAGER") {
        return <ManagerDashboard />;
    }

    if (user.role === "EMPLOYEE") {
        return <EmployeeDashboard />;
    }

    return <Navigate to="/login" replace />;
}

function PublicOnly({ children }) {
    const { user } = useAuth();

    return user
        ? <Navigate to="/dashboard" replace />
        : children;
}

export default function App() {
    return (
        <BrowserRouter>
            <AuthProvider>
                <Routes>
                    <Route
                        path="/"
                        element={<LandingPage />}
                    />

                    <Route
                        path="/login"
                        element={
                            <PublicOnly>
                                <Login />
                            </PublicOnly>
                        }
                    />

                    <Route
                        path="/register"
                        element={
                            <PublicOnly>
                                <Register />
                            </PublicOnly>
                        }
                    />

                    <Route
                        path="/dashboard"
                        element={<ProtectedDashboard />}
                    />

                    <Route
                        path="*"
                        element={<Navigate to="/" replace />}
                    />
                </Routes>
            </AuthProvider>
        </BrowserRouter>
    );
}