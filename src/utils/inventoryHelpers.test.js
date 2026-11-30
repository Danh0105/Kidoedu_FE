import { createIdempotencyKey, idempotencyHeaders, parseInventoryError } from './inventoryHelpers';

const requestError = (data, status = 409) => ({ response: { status, data } });

test('creates distinct UUID v4 keys with and without crypto.randomUUID', () => {
    const cryptoDescriptor = Object.getOwnPropertyDescriptor(window, 'crypto');
    try {
        for (const crypto of [undefined, { getRandomValues: (bytes) => bytes.fill(7) }, { randomUUID: () => 'native-uuid' }]) {
            Object.defineProperty(window, 'crypto', { configurable: true, value: crypto });
            const key = createIdempotencyKey();
            if (crypto?.randomUUID) expect(key).toBe('native-uuid');
            else expect(key).toMatch(/^[\da-f]{8}-[\da-f]{4}-4[\da-f]{3}-[89ab][\da-f]{3}-[\da-f]{12}$/);
        }
        Object.defineProperty(window, 'crypto', { configurable: true, value: undefined });
        expect(createIdempotencyKey()).not.toBe(createIdempotencyKey());
    } finally {
        if (cryptoDescriptor) Object.defineProperty(window, 'crypto', cryptoDescriptor);
        else delete window.crypto;
    }
});

test('preserves the caller-owned key on retry', () => {
    const key = createIdempotencyKey();
    expect(idempotencyHeaders(key)).toEqual({ 'Idempotency-Key': key });
    expect(idempotencyHeaders(key)).toEqual(idempotencyHeaders(key));
});

test('formats every stock conflict with names and falls back to variant IDs', () => {
    const error = requestError({ code: 'INSUFFICIENT_STOCK', message: 'Thiếu tồn', lines: [
        { variantId: 12, warehouseId: 3, requested: 5, available: 2 },
        { variantId: 13, warehouseId: 4, requested: 8, available: 0 },
    ] });
    expect(parseInventoryError(error, [{ variantId: '12', variantName: 'Bộ STEM' }])).toBe(
        'Thiếu tồn\nBộ STEM · Kho #3: yêu cầu 5, khả dụng 2\nBiến thể #13 · Kho #4: yêu cầu 8, khả dụng 0'
    );
});

test.each([409, 503])('handles pending inventory at HTTP %i', (status) => {
    expect(parseInventoryError(requestError({ code: 'INVENTORY_PENDING' }, status))).toBe(
        'Thao tác kho đang được xử lý, vui lòng tải lại sau ít phút'
    );
});

test('handles platform failures, message arrays and network errors', () => {
    expect(parseInventoryError(requestError({ code: 'INVENTORY_PLATFORM_ERROR' }, 502))).toBe('Hệ thống kho đang lỗi, thử lại sau');
    expect(parseInventoryError(requestError({ message: ['A', 'B'] }))).toBe('A. B');
    expect(parseInventoryError(new Error('network'), [], 'Thử lại')).toBe('Thử lại');
    expect(parseInventoryError(requestError({}, 403))).toBe('Không có quyền');
});
