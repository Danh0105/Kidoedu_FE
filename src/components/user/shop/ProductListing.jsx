import React, { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ChevronDown, ChevronRight, Filter, X } from "lucide-react";
import ShopProductCard, { ShopProductSkeleton } from "./ShopProductCard";
import ProductRail from "./ProductRail";
import ScrollLoader from "./ScrollLoader";
import { categoryIcon } from "./shopUtils";
import { fetchAllProductsApi, fetchBrandsApi } from "../../../services/Product";
import { loadCategories, useCategories } from "../../../hooks/useCategories";
import { groupCategories } from "./categoryGroups";
import useViewedProducts from "../../../hooks/useViewedProducts";

const PAGE_SIZE = 20;

const PRICE_RANGES = [
    { label: "Dưới 2 triệu", max: 2000000 },
    { label: "Từ 2 - 5 triệu", min: 2000000, max: 5000000 },
    { label: "Từ 5 - 10 triệu", min: 5000000, max: 10000000 },
    { label: "Từ 10 - 20 triệu", min: 10000000, max: 20000000 },
    { label: "Trên 20 triệu", min: 20000000 },
];

const findGroup = (roots, key) => groupCategories(roots).find((g) => g.key === key);

/** category_id gửi API: một danh mục, hoặc mọi danh mục gốc của nhóm ("14,13,8"). */
async function resolveCategoryId(cat, groupKey) {
    if (cat || !groupKey) return cat;
    const { roots } = await loadCategories();
    return findGroup(roots, groupKey)?.rootIds.join(",");
}

const SORTS = [
    { value: "", label: "Phổ biến" },
    { value: "newest", label: "Mới nhất" },
    { value: "best_seller", label: "Bán chạy" },
    { value: "price_asc", label: "Giá thấp - cao" },
    { value: "price_desc", label: "Giá cao - thấp" },
];

/**
 * Trang danh sách sản phẩm kiểu sàn TMĐT: chip danh mục, lọc giá, sắp xếp, tự tải thêm khi lướt xuống.
 * Dùng cho /store, /search, /featuredproducts, /newproduct.
 */
export default function ProductListing({ title, preset = {}, itemFilter, showCategoryChips = true }) {
    const [params, setParams] = useSearchParams();
    const categories = useCategories();
    const cat = params.get("cat");
    const groupKey = cat ? null : params.get("group");
    const q = (params.get("q") ?? "").trim();
    const min = params.get("min") ?? "";
    const max = params.get("max") ?? "";
    const brand = params.get("brand") ?? "";
    const selectedBrands = brand.split(",").filter(Boolean);
    const sort = params.get("sort") ?? preset.sort ?? "";
    const featured = params.get("featured") === "1" || !!preset.featured;
    const discount = params.get("discount") === "1";

    const [brands, setBrands] = useState([]);
    const [items, setItems] = useState([]);
    const [page, setPage] = useState(1);
    const [meta, setMeta] = useState({ total: 0, last_page: 0 });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [retry, setRetry] = useState(0);
    const viewed = useViewedProducts();

    const filterKey = [cat, groupKey, q, min, max, brand, sort, featured, discount].join("|");

    useEffect(() => {
        const ctl = new AbortController();
        setBrands([]);
        resolveCategoryId(cat, groupKey).then((id) => fetchBrandsApi(id, ctl.signal)).then((list) => {
            if (!ctl.signal.aborted) setBrands(list);
        }).catch(() => {
            // API chưa hỗ trợ thương hiệu thì ẩn bộ lọc này.
        });
        return () => ctl.abort();
    }, [cat, groupKey]);

    // Đổi bộ lọc → về trang 1
    useEffect(() => { setPage(1); setItems([]); }, [filterKey]);

    useEffect(() => {
        const ctl = new AbortController();
        setLoading(true);
        setError("");
        resolveCategoryId(cat, groupKey).then((categoryId) => fetchAllProductsApi({
            page, limit: PAGE_SIZE, status: 4,
            ...(categoryId && { category_id: categoryId }),
            ...(brand && { brand_id: brand }),
            ...(q && { q }),
            ...(sort && { sort }),
            ...(min && { min_price: min }),
            ...(max && { max_price: max }),
            ...(featured && { featured: 1 }),
            ...(discount && { discount: 1 }),
        }, ctl.signal)).then((res) => {
            const list = res?.data ?? [];
            setItems((prev) => (page === 1 ? list : [...prev, ...list]));
            setMeta({ total: res?.meta?.total ?? list.length, last_page: res?.meta?.last_page ?? 1 });
        }).catch((e) => {
            if (e?.name !== "CanceledError" && e?.code !== "ERR_CANCELED") setError("Không thể tải sản phẩm lúc này.");
        }).finally(() => {
            if (!ctl.signal.aborted) setLoading(false);
        });
        return () => ctl.abort();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [filterKey, page, retry]);

    const update = (next) => {
        const p = new URLSearchParams(params);
        Object.entries(next).forEach(([k, v]) => (v === "" || v == null || v === false ? p.delete(k) : p.set(k, v)));
        p.delete("page");
        setParams(p);
    };

    const clearFilters = () => update({ min: "", max: "", brand: "", discount: "", featured: "", sort: "" });
    const visibleBrands = brands.filter((b) => b.productCount > 0 || selectedBrands.includes(String(b.id)));
    const brandLabel = selectedBrands.length > 1
        ? `Thương hiệu (${selectedBrands.length})`
        : brands.find((b) => String(b.id) === selectedBrands[0])?.name ?? "Thương hiệu";

    const current = categories.find(cat);
    const root = current?.parent != null ? categories.find(current.parent) : current;
    const group = groupKey ? findGroup(categories.roots, groupKey) : null;
    const chips = root ? root.children
        : group ? group.rootIds.map((id) => categories.find(id)) : categories.roots;
    const shown = itemFilter ? items.filter(itemFilter) : items;
    const activeRange = PRICE_RANGES.find((r) => String(r.min ?? "") === min && String(r.max ?? "") === max);
    const hasFilters = !!(min || max || brand || discount || (featured && !preset.featured) || (sort && sort !== (preset.sort ?? "")));

    const heading = title ?? (q ? <>Kết quả tìm kiếm cho <q>{q}</q></> : current?.name ?? group?.name ?? "Tất cả sản phẩm");

    const crumbs = useMemo(() => {
        const list = [{ to: "/", label: "Trang chủ" }];
        if (q) list.push({ label: "Tìm kiếm" });
        else if (root) {
            list.push({ to: `/store?cat=${root.id}`, label: root.name });
            if (current && current !== root) list.push({ label: current.name });
        } else if (group) list.push({ label: group.name });
        else list.push({ label: typeof title === "string" ? title : "Cửa hàng" });
        return list;
    }, [q, root, current, group, title]);

    return (
        <main className="ks-page">
            <div className="ks-container">
                <nav aria-label="breadcrumb" className="ks-breadcrumb">
                    <ol>
                        {crumbs.map((c, i) => (
                            <li key={i}>{c.to && i < crumbs.length - 1 ? <Link to={c.to}>{c.label}</Link> : <span aria-current="page">{c.label}</span>}</li>
                        ))}
                    </ol>
                </nav>

                <section className="ks-box">
                    <div className="ks-listing-head">
                        <h1>{heading}</h1>
                        {!loading || items.length ? <span className="ks-count">{meta.total} sản phẩm</span> : null}
                    </div>

                    {showCategoryChips && chips.length > 0 && (
                        <ul className="ks-chips" aria-label="Danh mục">
                            {root && (
                                <li><Link to={`/store?cat=${root.id}`} className={String(root.id) === cat ? "is-active" : undefined}>Tất cả</Link></li>
                            )}
                            {chips.map((c) => {
                                const Icon = categoryIcon(c.name);
                                return (
                                    <li key={c.id}>
                                        <Link to={`/store?cat=${c.id}`} className={String(c.id) === cat ? "is-active" : undefined}>
                                            {!root && <Icon size={16} aria-hidden="true" />}{c.name}
                                        </Link>
                                    </li>
                                );
                            })}
                        </ul>
                    )}

                    <div className="ks-filters">
                        <span className="ks-filter-label"><Filter size={15} aria-hidden="true" /> Lọc</span>
                        <details className="ks-filter-drop">
                            <summary aria-label="Lọc theo giá" className={activeRange || min || max ? "is-active" : undefined}>
                                {activeRange?.label ?? (min || max ? "Giá tuỳ chọn" : "Giá")} <ChevronDown size={14} aria-hidden="true" />
                            </summary>
                            <div className="ks-filter-pop">
                                {PRICE_RANGES.map((r) => (
                                    <button key={r.label} type="button" className={r === activeRange ? "is-active" : undefined}
                                        onClick={(e) => { update({ min: r.min ?? "", max: r.max ?? "" }); e.currentTarget.closest("details").open = false; }}>
                                        {r.label}
                                    </button>
                                ))}
                            </div>
                        </details>
                        {visibleBrands.length > 0 && (
                            <details className="ks-filter-drop ks-brand-filter">
                                <summary className={brand ? "is-active" : undefined}>
                                    {brandLabel} <ChevronDown size={14} aria-hidden="true" />
                                </summary>
                                <div className="ks-filter-pop">
                                    {visibleBrands.map((b) => {
                                        const id = String(b.id);
                                        const selected = selectedBrands.includes(id);
                                        return (
                                            <button key={id} type="button" aria-pressed={selected} className={selected ? "is-active" : undefined}
                                                onClick={() => update({ brand: (selected ? selectedBrands.filter((v) => v !== id) : [...selectedBrands, id]).join(",") })}>
                                                {b.name} ({b.productCount})
                                            </button>
                                        );
                                    })}
                                </div>
                            </details>
                        )}
                        {PRICE_RANGES.slice(0, 3).map((r) => (
                            <button key={r.label} type="button" className={`ks-filter-chip ks-only-desktop${r === activeRange ? " is-active" : ""}`}
                                aria-pressed={r === activeRange}
                                onClick={() => update(r === activeRange ? { min: "", max: "" } : { min: r.min ?? "", max: r.max ?? "" })}>
                                {r.label}
                            </button>
                        ))}
                        <button type="button" className={`ks-filter-chip${discount ? " is-active" : ""}`} aria-pressed={discount}
                            onClick={() => update({ discount: discount ? "" : "1" })}>Đang giảm giá</button>
                        {!preset.featured && (
                            <button type="button" className={`ks-filter-chip${featured ? " is-active" : ""}`} aria-pressed={featured}
                                onClick={() => update({ featured: featured ? "" : "1" })}>Nổi bật</button>
                        )}
                        {hasFilters && (
                            <button type="button" className="ks-filter-clear" onClick={clearFilters}>
                                <X size={14} aria-hidden="true" /> Xoá bộ lọc
                            </button>
                        )}
                    </div>

                    <div className="ks-sortbar">
                        <span>Sắp xếp theo</span>
                        <div className="ks-sorts">
                            {SORTS.map((s) => (
                                <button key={s.value || "popular"} type="button" aria-pressed={sort === s.value}
                                    className={sort === s.value ? "is-active" : undefined} onClick={() => update({ sort: s.value })}>
                                    {s.label}
                                </button>
                            ))}
                        </div>
                    </div>

                    {error && !items.length ? (
                        <div className="ks-empty">
                            <p>{error}</p>
                            <button type="button" className="ks-btn ks-btn-outline" onClick={() => setRetry((r) => r + 1)}>Thử lại</button>
                        </div>
                    ) : !loading && !shown.length ? (
                        <div className="ks-empty">
                            <p>{q ? <>Không tìm thấy sản phẩm phù hợp với <q>{q}</q>.</> : "Không có sản phẩm phù hợp với bộ lọc."}</p>
                            {hasFilters && <button type="button" className="ks-btn ks-btn-outline" onClick={clearFilters}>Xoá bộ lọc</button>}
                            {!hasFilters && <Link to="/store" className="ks-btn ks-btn-outline">Xem tất cả sản phẩm</Link>}
                        </div>
                    ) : (
                        <div className="ks-grid" aria-busy={loading}>
                            {shown.map((p) => <ShopProductCard key={p.productId} product={p} />)}
                            {loading && Array.from({ length: page === 1 ? 10 : 5 }, (_, i) => <ShopProductSkeleton key={`sk${i}`} />)}
                        </div>
                    )}

                    {!loading && !error && items.length > 0 && page < meta.last_page && (
                        <ScrollLoader key={page} onReach={() => { setLoading(true); setPage(page + 1); }} />
                    )}
                    {error && items.length > 0 && (
                        <div className="ks-empty" role="alert">
                            <p>{error}</p>
                            <button type="button" className="ks-btn ks-btn-outline" onClick={() => setRetry((r) => r + 1)}>Thử lại</button>
                        </div>
                    )}
                </section>

                {viewed.length > 0 && (
                    <section className="ks-box" aria-labelledby="listing-viewed">
                        <div className="ks-section-head"><h2 id="listing-viewed">Sản phẩm bạn đã xem</h2>
                            <Link to="/store" className="ks-more">Cửa hàng <ChevronRight size={16} /></Link></div>
                        <ProductRail products={viewed} label="Sản phẩm đã xem" />
                    </section>
                )}
            </div>
        </main>
    );
}
