import axios from "axios";

const customerApi = axios.create({
  baseURL: process.env.REACT_APP_API_URL,
  timeout: 10000,
});
const path = "/me/addresses";

export function customerAuthorization(token) {
  return { headers: { Authorization: `Bearer ${token}` } };
}

export const customerAddresses = {
  async list(token, signal) {
    const { data } = await customerApi.get(path, { ...customerAuthorization(token), signal });
    return data;
  },
  async create(token, payload) {
    const { data } = await customerApi.post(path, payload, customerAuthorization(token));
    return data;
  },
  async update(token, id, payload) {
    const { data } = await customerApi.patch(`${path}/${id}`, payload, customerAuthorization(token));
    return data;
  },
  async setDefault(token, id) {
    const { data } = await customerApi.patch(`${path}/${id}/default`, undefined, customerAuthorization(token));
    return data;
  },
  async remove(token, id) {
    await customerApi.delete(`${path}/${id}`, customerAuthorization(token));
  },
};

export function customerApiError(error, fallback) {
  const { status, data } = error.response ?? {};
  const message = typeof data === "string" ? data : data?.message;
  if (Array.isArray(message) && message.length) return message.join(". ");
  if (typeof message === "string" && message.trim()) return message;
  if (status === 404) return "Không tìm thấy địa chỉ này.";
  if (status === 400) return "Thông tin địa chỉ không hợp lệ.";
  if (status === 401) return "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.";
  return fallback;
}
