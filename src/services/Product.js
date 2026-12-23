import axios from "axios";
import authenticatedApi from "../utils/axiosClient";
import { getCustomerToken } from "../hooks/useCustomerSession";

const apiBase = (process.env.REACT_APP_API_URL || "").replace(/\/+$/, "");
export const api = axios.create({
    baseURL: apiBase,
    timeout: 15000,
});

export async function recordProductView(productId, token = getCustomerToken()) {
    if (!token) return;
    await authenticatedApi.post("/viewed-products", { productId }, {
        headers: { Authorization: `Bearer ${token}` },
    });
}

export async function fetchViewedProducts(limit = 12, signal) {
    const token = getCustomerToken();
    if (!token) return [];

    const { data } = await authenticatedApi.get("/viewed-products/me", {
        headers: { Authorization: `Bearer ${token}` },
        params: { limit },
        signal,
    });
    return Array.isArray(data) ? data : [];
}

export async function fetchBrandsApi(categoryId, signal) {
    const { data } = await api.get("/brands", {
        params: { category_id: categoryId || undefined },
        signal,
    });
    return Array.isArray(data) ? data : [];
}

export async function fetchAllProductsApi(params = {}, signal) {
    const {
        page = 1,
        limit = 12,
        category_id,
        brand_id,
        sort,
        q,
        min_price,
        max_price,
        featured,
        discount,
    } = params;

    const res = await api.get("/products", {
        params: {
            page,
            limit,
            ...(category_id && { category_id }),
            ...(brand_id && { brand_id }),
            ...(sort && { sort }),
            ...(q && { q }),
            ...(min_price && { min: min_price }),
            ...(max_price && { max: max_price }),
            ...(featured && { featured: 1 }),
            ...(discount && { discount: 1 }),
        },
        signal,
    });

    return res.data;
}
export async function fetchAllProductsApiForAdmin(params = {}, signal) {
    const res = await authenticatedApi.get("/products/admin", {
        params,
        signal,
    });

    return res.data;
}
export async function fetchAllProductsApiForAdminInventerProduct(params = {}, signal) {
    const res = await authenticatedApi.get("/products/admin-inventory-products", {
        params,
        signal,
    });

    return res.data;
}
export const fetchHomeProductsApi = async () => {
    const res = await axios.get(`${process.env.REACT_APP_API_URL}/products/home-data`);
    return res.data;
};
