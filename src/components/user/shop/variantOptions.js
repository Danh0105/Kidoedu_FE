import { slugify } from "./shopUtils";

/* Màu chấm tròn dự phòng khi BE chưa nhập colorHex */
const COLORS = {
    "xanh duong": "#3b82f6", "xanh la": "#4caf50", "vang": "#facc15", "do": "#e02424", "tim": "#8b5cf6",
    "hong": "#f472b6", "bac": "#c0c5cc", "cam": "#f59e2e", "den": "#000", "nau": "#8b5a2b", "trang": "#fff", "xam": "#8a8f98",
};
const COLOR_NAME = /^(mau|mau sac|color|colour)$/;

const optionsOf = (variant) => (variant?.attributeValues ?? []).filter((a) => a?.option);

/** { attributeId: optionId } của một phiên bản. */
export const selectionOf = (variant) =>
    Object.fromEntries(optionsOf(variant).map((a) => [a.attributeId, a.option.optionId]));

/** Gom thuộc tính của các phiên bản thành từng hàng nút; null nếu thuộc tính không phân biệt được các phiên bản. */
export function optionGroups(variants) {
    const keys = variants.map((v) => JSON.stringify(selectionOf(v)));
    if (keys.includes("{}") || new Set(keys).size < variants.length) return null;

    const groups = new Map();
    for (const { attributeId, attribute, option } of variants.flatMap(optionsOf)) {
        if (!groups.has(attributeId)) {
            groups.set(attributeId, {
                id: attributeId,
                name: attribute?.name ?? "Tuỳ chọn",
                isColor: [attribute?.code, attribute?.name].some((s) => COLOR_NAME.test(slugify(s ?? "").trim())),
                options: new Map(),
            });
        }
        const group = groups.get(attributeId);
        if (option.colorHex) group.isColor = true;
        const label = option.label || option.value;
        group.options.set(option.optionId, {
            id: option.optionId, label, sortOrder: option.sortOrder ?? 0,
            color: option.colorHex || COLORS[slugify(label).trim()],
        });
    }
    return [...groups.values()]
        .map((g) => ({ ...g, options: [...g.options.values()].sort((a, b) => a.sortOrder - b.sortOrder) }))
        .sort((a, b) => a.isColor - b.isColor);
}

/** Phiên bản có option vừa chọn và trùng nhiều nhất với các lựa chọn hiện tại; exact = trùng toàn bộ. */
export function matchVariant(variants, current, attributeId, optionId) {
    const wanted = Object.entries({ ...current, [attributeId]: optionId });
    let best = null;
    let bestScore = -1;
    for (const v of variants) {
        const own = selectionOf(v);
        if (own[attributeId] !== optionId) continue;
        const score = wanted.filter(([id, option]) => own[id] === option).length;
        if (score > bestScore) { best = v; bestScore = score; }
    }
    return { variant: best, exact: bestScore === wanted.length };
}
