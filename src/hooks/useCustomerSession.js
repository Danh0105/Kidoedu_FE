import { useMemo, useSyncExternalStore } from "react";
import { jwtDecode } from "jwt-decode";

const sessionKeys = ["access_token", "Authorization"];

export function getCustomerToken() {
  for (const key of sessionKeys) {
    const token = localStorage.getItem(key);
    if (!token) continue;

    try {
      const { sub, role, exp } = jwtDecode(token);
      if (sub && (role?.name ?? role)?.toUpperCase() === "CUSTOMER" &&
          (exp === undefined || exp * 1000 > Date.now())) {
        return token;
      }
    } catch {
      // Ignore invalid tokens left in storage.
    }
  }
  return null;
}

function subscribe(listener) {
  window.addEventListener("storage", listener);
  return () => window.removeEventListener("storage", listener);
}

export default function useCustomerSession() {
  const token = useSyncExternalStore(subscribe, getCustomerToken);
  return useMemo(() => token ? { token, email: jwtDecode(token).email } : null, [token]);
}
