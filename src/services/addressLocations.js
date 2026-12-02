import axios from "axios";

const CITY_API = "https://esgoo.net/api-tinhthanh";

export async function fetchAddressLocations(level, parentId, signal) {
  const { data } = await axios.get(`${CITY_API}/${level}/${parentId}.htm`, {
    signal,
    timeout: 10000,
  });
  if (!Array.isArray(data?.data)) {
    throw new Error("Không thể tải danh mục địa chỉ");
  }
  return data.data;
}
