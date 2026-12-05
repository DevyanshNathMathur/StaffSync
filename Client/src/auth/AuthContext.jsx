import {
    createContext,
    useContext,
    useState,
    useEffect,
    useCallback,
    useRef
} from "react";

import {
    api,
    setSessionToken,
    setUnauthorizedHandler
} from "../api/client";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [sessionNotice, setSessionNotice] = useState("");

    const expiryTimer = useRef(null);

    const logout = useCallback(() => {
        clearTimeout(expiryTimer.current);
        expiryTimer.current = null;

        setSessionToken(null);
        setUser(null);
        setSessionNotice("");
    }, []);

    const expireSession = useCallback(() => {
        logout();

        setSessionNotice(
            "Your session has expired. Please sign in again."
        );
    }, [logout]);

    useEffect(() => {
        setUnauthorizedHandler(expireSession);

        return () => {
            setUnauthorizedHandler(null);
            clearTimeout(expiryTimer.current);
        };
    }, [expireSession]);

    async function login(email, password) {
        const result = await api("/auth/login", {
            method: "POST",
            body: {
                email,
                password
            }
        });

        setSessionToken(result.token);
        setSessionNotice("");
        setUser(result.user);

        clearTimeout(expiryTimer.current);

        expiryTimer.current = setTimeout(
            expireSession,
            2 * 60 * 60 * 1000
        );

        return result.user;
    }

    async function refreshProfile() {
        const result = await api("/auth/me");

        setUser(result.user);
    }

    return (
        <AuthContext.Provider
            value={{
                user,
                login,
                logout,
                refreshProfile,
                sessionNotice
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    return useContext(AuthContext);
}