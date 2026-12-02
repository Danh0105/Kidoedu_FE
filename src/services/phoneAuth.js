import axios from "axios";

const authApi = axios.create({
  baseURL: process.env.REACT_APP_API_URL,
  timeout: 10000,
  withCredentials: true,
});

async function post(action, payload, signal) {
  const { data } = await authApi.post(`/auth/phone/${action}`, payload, { signal });
  return data;
}

export const phoneAuth = {
  check: (phone, signal) => post("check", { phone }, signal),
  login: (phone, password, signal) => post("login", { phone, password }, signal),
  register: (payload, signal) => post("register", payload, signal),
};

export function phoneAuthError(error) {
  const message = error.response?.data?.message;
  if (Array.isArray(message) && message.length) return message.join(". ");
  if (typeof message === "string" && message.trim()) return message;
  return "Không thể xác thực tài khoản. Vui lòng thử lại.";
}
