import client from '../utils/axiosClient';

const resource = (type) => type === 'issue' ? '/inventory-issues' : '/inventory-receipts';

export const inventoryApi = {
    list: (type, params, signal) => client.get(resource(type), { params, signal }),
    detail: (type, id, signal) => client.get(`${resource(type)}/${id}`, { signal }),
    create: (type, payload) => client.post(resource(type), payload),
    getSuppliers: (signal) => client.get('/suppliers', { signal }),
    getProducts: (q) => client.get('/products/admin-inventory-receipt', { params: { q, limit: 30 } }),
    getWarehouses: (signal) => client.get('/warehouses', { signal }),
    history: (variantId, warehouseId, signal) => client.get('/inventory-transactions', { params: { variantId, warehouseId }, signal }),
};

export const getInventoryStock = (variant, warehouseId) => {
    if (Array.isArray(variant.inventory)) {
        return variant.inventory.reduce((total, row) => (
            !warehouseId || Number(row.warehouseId) === Number(warehouseId)
                ? total + Number(row.stockQuantity || 0)
                : total
        ), 0);
    }
    return warehouseId ? null : variant.stockQuantity ?? null;
};
