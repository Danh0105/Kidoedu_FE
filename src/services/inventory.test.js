import client from '../utils/axiosClient';
import { inventoryApi } from './inventory';
import { createReceipt } from './repository-receipt';

jest.mock('../utils/axiosClient', () => ({ post: jest.fn().mockResolvedValue({ data: {} }) }));

beforeEach(() => {
    jest.clearAllMocks();
    client.post.mockResolvedValue({ data: {} });
});

test.each([
    ['receipt', '/inventory-receipts'],
    ['issue', '/inventory-issues'],
    ['transfer', '/inventory-transfers'],
])('sends the same key on %s retries', async (kind, endpoint) => {
    const payload = { warehouseId: 3, items: [] };
    await inventoryApi.create(kind, payload, 'form-key');
    await inventoryApi.create(kind, payload, 'form-key');
    expect(client.post).toHaveBeenNthCalledWith(1, endpoint, payload, { headers: { 'Idempotency-Key': 'form-key' } });
    expect(client.post).toHaveBeenNthCalledWith(2, endpoint, payload, { headers: { 'Idempotency-Key': 'form-key' } });
});

test('receipt service also uses the caller-owned form key', async () => {
    await createReceipt({}, 'receipt-form-key');
    expect(client.post).toHaveBeenCalledWith('/inventory-receipts', {}, { headers: { 'Idempotency-Key': 'receipt-form-key' } });
});
