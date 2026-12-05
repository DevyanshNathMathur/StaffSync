const BASE_URL = "http://127.0.0.1:8000/api";

let sessionToken = null;
let unauthorizedHandler = null;

export function setSessionToken(token) {
    sessionToken = token;
}

export function setUnauthorizedHandler(handler) {
    unauthorizedHandler = handler;
}

export async function api(endpoint, options = {}) {
    if (
        typeof endpoint !== "string" ||
        !/^\/[a-zA-Z0-9]/.test(endpoint) ||
        endpoint.includes("\\") ||
        endpoint.includes("..") ||
        endpoint.includes("#")
    ) {
        throw new Error("Invalid local endpoint.");
    }

    const requestToken = sessionToken;

    const headers = {
        "Content-Type": "application/json"
    };

    if (requestToken) {
        headers.Authorization = `Bearer ${requestToken}`;
    }

    const controller = new AbortController();

    const timeout = setTimeout(
        () => controller.abort(),
        15000
    );

    let response;
    let data;

    try {
        response = await fetch(BASE_URL + endpoint, {
            method: options.method || "GET",
            headers,
            body: options.body !== undefined
                ? JSON.stringify(options.body)
                : undefined,
            redirect: "error",
            credentials: "omit",
            cache: "no-store",
            referrerPolicy: "no-referrer",
            signal: controller.signal
        });

        data = await response.json();

    } catch (error) {
        if (error.name === "AbortError") {
            throw new Error(
                "Request timed out. Please try again."
            );
        }

        throw new Error(
            "Unable to communicate with the local StaffSync server."
        );

    } finally {
        clearTimeout(timeout);
    }

    if (
        response.status === 401 &&
        requestToken &&
        requestToken === sessionToken
    ) {
        sessionToken = null;
        unauthorizedHandler?.();
    }

    if (!response.ok || data.success === false) {
        throw new Error(
            data.message || "Request failed."
        );
    }

    return data;
}