import {
    AirVent, Armchair, Bot, Camera, Cpu, FlaskConical, Headphones, LayoutGrid,
    Laptop, Monitor, Printer, Smartphone, Speaker, Tablet, Tv, Watch, BookOpen,
    Boxes, Refrigerator, WashingMachine,
} from "lucide-react";

export const API = (process.env.REACT_APP_API_URL || "").replace(/\/+$/, "");

export const HOTLINE = "0789 636 979";
export const HOTLINE_TEL = "tel:+84789636979";

const vnd = new Intl.NumberFormat("vi-VN");
export const fmtVND = (n) => `${vnd.format(Math.round(Number(n) || 0))}₫`;

export function imgUrl(path) {
    if (!path) return null;
    if (typeof path === "object") path = path.imageUrl || path.image_url || path.url;
    if (!path) return null;
    return /^(https?:)?\/\//i.test(path) || path.startsWith("data:") ? path : `${API}${path}`;
}

export function slugify(text = "") {
    return String(text).toLowerCase().normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d");
}

/* ---------- Giá theo variant (base / promo đang hiệu lực) ---------- */
export function variantPrices(variant) {
    const prices = Array.isArray(variant?.prices) ? variant.prices : [];
    const now = Date.now();
    const base = Number(prices.find((p) => p.priceType === "base")?.price) || null;
    const promoRow = prices.find((p) => p.priceType === "promo"
        && (!p.startAt || new Date(p.startAt).getTime() <= now)
        && (!p.endAt || new Date(p.endAt).getTime() >= now));
    const promo = Number(promoRow?.price) || null;
    const final = promo && base && promo < base ? promo : base;
    return { base, final };
}

export function variantStock(variant) {
    const inv = variant?.inventory;
    if (Array.isArray(inv)) return inv.reduce((s, i) => s + (Number(i.stockQuantity ?? i.stock_quantity) || 0), 0);
    if (inv && typeof inv === "object") return Number(inv.stockQuantity ?? inv.stock_quantity) || 0;
    return null;
}

/**
 * Chuẩn hoá các dạng sản phẩm BE trả về
 * (/products, /products/home-data, /search/products, viewed_products) về một dạng dùng cho thẻ.
 */
export function normalizeProduct(p) {
    if (!p) return null;
    const variants = Array.isArray(p.variants) ? p.variants : [];

    let price = null;
    let basePrice = null;
    if (variants.length) {
        const rows = variants.map(variantPrices).filter((r) => r.final);
        if (rows.length) {
            const cheapest = rows.reduce((a, b) => (b.final < a.final ? b : a));
            price = cheapest.final;
            basePrice = cheapest.base;
        }
    }
    if (price == null) {
        const promo = Number(p.promoPrice) || null;
        const base = Number(p.basePrice ?? p.price) || null;
        price = Number(p.finalPrice) || (promo && base && promo < base ? promo : base);
        basePrice = base;
    }
    const discount = basePrice && price && basePrice > price
        ? Math.round(((basePrice - price) / basePrice) * 100) : 0;

    const image = p.images?.find?.((i) => i.isPrimary)?.imageUrl
        ?? p.images?.[0]?.imageUrl ?? p.imageUrl ?? p.image_url ?? null;

    const status = Number(p.status) || 0;
    return {
        raw: p,
        id: p.productId ?? p.id,
        slug: p.slug,
        name: p.productName ?? p.name ?? "Sản phẩm",
        image,
        price,
        basePrice: discount ? basePrice : null,
        discount,
        options: variants.map((v) => v.variantName).filter(Boolean),
        isNew: (status & 1) !== 0,
        isFeatured: (status & 2) !== 0,
        tags: (Array.isArray(p.tags) ? p.tags : []).map((t) => t?.name ?? t).filter(Boolean),
        promoName: p.promotionApplicabilities?.[0]?.promotion?.name ?? null,
        categoryName: p.category?.categoryName ?? p.categoryName ?? null,
    };
}

export const productHref = (p) => `/productdetail/${p.slug || p.id}`;

/* ---------------------- Sản phẩm đã xem ---------------------- */
const VIEWED_KEY = "viewed_products";

export function getViewedProducts() {
    try {
        const viewed = JSON.parse(localStorage.getItem(VIEWED_KEY));
        return Array.isArray(viewed) ? viewed.filter((x) => x?.productId != null) : [];
    } catch {
        return [];
    }
}

export function saveViewedProduct(p) {
    if (!p?.id) return;
    const entry = {
        productId: p.id,
        slug: p.slug,
        productName: p.name,
        imageUrl: p.image,
        finalPrice: p.price,
        basePrice: p.basePrice ?? p.price,
        status: p.raw?.status,
    };
    const list = [entry, ...getViewedProducts().filter((x) => x.productId !== p.id)].slice(0, 12);
    try { localStorage.setItem(VIEWED_KEY, JSON.stringify(list)); } catch { }
}

/* ------------------------- Danh mục ------------------------- */
export function normalizeCategories(value) {
    const flat = (Array.isArray(value) ? value : []).map((c) => ({
        id: c.categoryId ?? c.category_id ?? c.id,
        name: c.categoryName ?? c.name,
        parent: c.parentId ?? (c.parent && typeof c.parent === "object"
            ? c.parent.categoryId ?? c.parent.id ?? c.parent.category_id
            : c.parent) ?? null,
    })).filter((c) => c.id != null && c.name);

    const byId = new Map(flat.map((c) => [String(c.id), { ...c, children: [] }]));
    for (const c of byId.values()) {
        if (c.parent != null) byId.get(String(c.parent))?.children.push(c);
    }
    const all = [...byId.values()];
    return {
        all,
        roots: all.filter((c) => c.parent == null),
        find: (id) => (id == null ? null : byId.get(String(id)) ?? null),
    };
}

const ICONS = [
    [/dien thoai|smartphone|iphone/, Smartphone],
    [/tablet|may tinh bang|ipad/, Tablet],
    [/laptop/, Laptop],
    [/man hinh|may tinh|pc|desktop|tin hoc/, Monitor],
    [/tivi|tv|man chieu|trinh chieu/, Tv],
    [/may lanh|dieu hoa|dien lanh/, AirVent],
    [/tu lanh/, Refrigerator],
    [/may giat/, WashingMachine],
    [/ban|ghe|noi that/, Armchair],
    [/robot|lap trinh/, Bot],
    [/stem|khoa hoc|thi nghiem/, FlaskConical],
    [/may in|photo/, Printer],
    [/loa|am thanh/, Speaker],
    [/tai nghe|phu kien/, Headphones],
    [/camera|may anh/, Camera],
    [/dong ho|smartwatch/, Watch],
    [/linh kien|chip|vi mach|arduino/, Cpu],
    [/sach|day hoc|giao duc|hoc tap|truong hoc/, BookOpen],
    [/chuyen doi so|phan mem|giai phap/, Boxes],
];

export function categoryIcon(name) {
    const s = slugify(name);
    return ICONS.find(([re]) => re.test(s))?.[1] ?? LayoutGrid;
}
