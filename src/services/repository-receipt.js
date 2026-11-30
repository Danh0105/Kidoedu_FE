import api from "../utils/axiosClient";
import { idempotencyHeaders } from "../utils/inventoryHelpers";

// =======================
// INVENTORY RECEIPT SERVICE
// =======================

// GET ALL (có filter + warehouseId)
export const getReceipts = async (params = {}) => {
    const res = await api.get("/inventory-receipts", {
        params,
    });
    return res.data;
};

// GET BY ID
export const getReceiptById = async (id) => {
    const res = await api.get(`/inventory-receipts/${id}`);
    return res.data;
};

// CREATE
export const createReceipt = async (data, key) => {
    const res = await api.post("/inventory-receipts", data, { headers: idempotencyHeaders(key) });
    return res.data;
};

// UPDATE
export const updateReceipt = async (id, data) => {
    const res = await api.patch(`/inventory-receipts/${id}`, data);
    return res.data;
};

// DELETE
export const deleteReceipt = async (id) => {
    const res = await api.delete(`/inventory-receipts/${id}`);
    return res.data;
};