const STAFF_PORTALS = {
    ADMIN: "https://admin.kidoedu.edu.vn",
    SALE: "https://sales.kidoedu.edu.vn",
    STORE: "https://store.kidoedu.edu.vn",
    RD: "https://manufacturing.kidoedu.edu.vn",
    RD_STAFF: "https://manufacturing.kidoedu.edu.vn",
};

const SSO_COOKIE = "kido_sso";

export function openStaffPortal(token, roleName) {
    const origin = STAFF_PORTALS[String(roleName || "").toUpperCase()];
    if (!origin) return false;

    document.cookie = `${SSO_COOKIE}=${token}; Domain=kidoedu.edu.vn; Path=/; Max-Age=60; Secure; SameSite=Strict`;
    localStorage.removeItem("access_token");

    const written = document.cookie
        .split("; ")
        .some((cookie) => cookie === `${SSO_COOKIE}=${token}`);
    if (!written) {
        throw new Error("Không chuyển được phiên đăng nhập. Vui lòng thử lại.");
    }

    window.location.replace(origin);
    return true;
}
