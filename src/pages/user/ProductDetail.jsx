import React, { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import axios from "axios";
import { ChevronDown, ChevronLeft, ChevronRight, FileText, Link2, PlayCircle, ShieldCheck, Sparkles } from "lucide-react";
import { ProductSpecs } from "../../components/user/ProductSpecs";
import ProductReviewSummary from "../../components/user/ProductReviewSummary";
import BuyBox from "../../components/user/shop/BuyBox";
import ProductRail from "../../components/user/shop/ProductRail";
import { imgUrl } from "../../components/user/shop/shopUtils";
import { useCategories } from "../../hooks/useCategories";
import { getCustomerToken } from "../../hooks/useCustomerSession";
import { recordProductView } from "../../services/Product";

const PLACEHOLDER = "/placeholder-800x800.png";

const variantImages = (v) => {
    const img = v?.imageUrl;
    if (!img) return [];
    if (typeof img === "string") return [img];
    if (Array.isArray(img)) return img.map((x) => (typeof x === "string" ? x : x?.imageUrl)).filter(Boolean);
    return [img.imageUrl || img.image_url || img.url].filter(Boolean);
};

/* Ghi chú an toàn / lưu ý sử dụng (giữ nguyên logic cũ) */
const CautionNotes = ({ notes, maxVisible = 6, title = "Lưu ý quan trọng" }) => {
    const [expanded, setExpanded] = useState(false);

    const META = {
        info: { icon: "bi bi-info-circle-fill text-info", label: "Mẹo", badge: "text-bg-info" },
        warning: { icon: "bi bi-exclamation-triangle-fill text-warning", label: "Cảnh báo", badge: "text-bg-warning" },
        danger: { icon: "bi bi-exclamation-octagon-fill text-danger", label: "Nguy hiểm", badge: "text-bg-danger" },
        default: { icon: "bi bi-dot text-secondary", label: "Lưu ý", badge: "text-bg-secondary" },
    };

    if (!notes) return <p className="text-muted m-0">Chưa có lưu ý.</p>;

    const splitText = (t) =>
        String(t)
            .replace(/\r\n|\n|\t/g, " ")
            .replace(/\s{2,}/g, " ")
            .trim()
            .split(/\s+[–|-]\s+|;(?=\s)|\u2022|\.\s+(?=[A-ZÀ-ỹ0-9])/g)
            .map((s) => s.trim())
            .filter(Boolean);

    const list = Array.isArray(notes) ? notes.flatMap((n) => splitText(n)) : splitText(notes);

    const items = list.map((text) => {
        const m = text.match(/\((info|warning|danger)\)\s*$/i);
        const level = m ? m[1].toLowerCase() : "default";
        return {
            text: m ? text.replace(m[0], "").trim().replace(/[.;,]$/, "") : text,
            level,
        };
    });

    const visible = expanded ? items : items.slice(0, maxVisible);

    return (
        <div className="vstack gap-2">
            <div className="d-flex align-items-center gap-2">
                <i className="bi bi-shield-check text-primary" />
                <strong>{title}</strong>
            </div>

            <ul className="list-unstyled m-0">
                {visible.map((it, i) => {
                    const meta = META[it.level] ?? META.default;
                    return (
                        <li key={i} className="d-flex align-items-start gap-2 py-1">
                            <i className={meta.icon} />
                            <div>
                                <span className={`badge rounded-pill me-2 ${meta.badge}`}>{meta.label}</span>
                                <span>{it.text}</span>
                            </div>
                        </li>
                    );
                })}
            </ul>

            {items.length > maxVisible && (
                <button
                    type="button"
                    className="btn btn-sm btn-outline-secondary align-self-start"
                    onClick={() => setExpanded((v) => !v)}
                >
                    {expanded ? "Thu gọn" : `Xem thêm ${items.length - maxVisible} mục`}
                </button>
            )}
        </div>
    );
};

function Gallery({ images, index, setIndex, name }) {
    const count = images.length;
    const go = (d) => setIndex((i) => (i + d + count) % count);
    return (
        <div className="ks-gallery">
            <div className="ks-gallery-main">
                <img src={imgUrl(images[index]) || PLACEHOLDER} alt={name}
                    onError={(e) => { e.currentTarget.src = PLACEHOLDER; }} />
                {count > 1 && <>
                    <button type="button" className="ks-gallery-nav ks-gallery-prev" onClick={() => go(-1)} aria-label="Ảnh trước"><ChevronLeft size={22} /></button>
                    <button type="button" className="ks-gallery-nav ks-gallery-next" onClick={() => go(1)} aria-label="Ảnh sau"><ChevronRight size={22} /></button>
                    <span className="ks-gallery-count">{index + 1}/{count}</span>
                </>}
            </div>
            {count > 1 && (
                <ul className="ks-thumbs">
                    {images.map((src, i) => (
                        <li key={src}>
                            <button type="button" aria-label={`Xem ảnh ${i + 1}`} aria-current={i === index}
                                className={i === index ? "is-active" : undefined} onClick={() => setIndex(i)}>
                                <img src={imgUrl(src)} alt="" loading="lazy" onError={(e) => { e.currentTarget.src = PLACEHOLDER; }} />
                            </button>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}

function parseManual(raw) {
    if (!raw) return null;
    if (typeof raw === "string") {
        try { raw = JSON.parse(raw); } catch { return { pdf: null, video: null, steps: [raw] }; }
    }
    let pdf = raw.pdf || null;
    let video = raw.video || null;
    const steps = [];
    (Array.isArray(raw.steps) ? raw.steps : []).forEach((item) => {
        if (typeof item === "string") {
            try {
                const parsed = JSON.parse(item);
                if (!pdf && parsed.pdf) pdf = parsed.pdf;
                if (!video && parsed.video) video = parsed.video;
                if (Array.isArray(parsed.steps)) steps.push(...parsed.steps.filter((s) => typeof s === "string"));
            } catch { steps.push(item); }
        } else if (item?.text) steps.push(item.text);
    });
    if (!steps.length && raw.text) steps.push(raw.text);
    return pdf || video || steps.length ? { pdf, video, steps } : null;
}

export default function ProductDetail() {
    const { slug } = useParams();
    const categories = useCategories();
    const [product, setProduct] = useState(null);
    const [status, setStatus] = useState("loading");
    const [images, setImages] = useState([]);
    const [imageIndex, setImageIndex] = useState(0);
    const [specs, setSpecs] = useState([]);
    const [related, setRelated] = useState([]);
    const [descOpen, setDescOpen] = useState(false);
    const [copied, setCopied] = useState(false);

    useEffect(() => {
        if (!slug) return undefined;
        let active = true;
        setStatus("loading");
        setDescOpen(false);
        axios.get(`${process.env.REACT_APP_API_URL}/products/slug/${slug}`).then(({ data }) => {
            if (!active) return;
            const prod = data?.data ?? data;
            if (!prod?.productId) throw new Error("not found");
            const prodImages = (Array.isArray(prod.images) ? prod.images : [])
                .slice().sort((a, b) => (b.isPrimary - a.isPrimary) || ((a.sortOrder ?? 0) - (b.sortOrder ?? 0)))
                .map((i) => (typeof i === "string" ? i : i?.imageUrl)).filter(Boolean);
            const all = [...new Set([...prodImages, ...(prod.variants ?? []).flatMap(variantImages)])];
            setProduct(prod);
            setImages(all.length ? all : [PLACEHOLDER]);
            setImageIndex(0);
            setSpecs(prod.variants?.[0]?.specs ?? []);
            setStatus("ready");
            void Promise.resolve().then(() => {
                const token = getCustomerToken();
                if (token) return recordProductView(prod.productId, token);
            }).catch(() => {});
        }).catch(() => {
            if (!active) return;
            setProduct(null);
            setStatus("error");
        });
        return () => { active = false; };
    }, [slug]);

    useEffect(() => {
        if (!product?.categoryId) return undefined;
        let active = true;
        axios.get(`${process.env.REACT_APP_API_URL}/products`, { params: { category_id: product.categoryId, limit: 12, status: 4 } })
            .then(({ data }) => {
                const list = data?.data ?? data ?? [];
                if (active) setRelated(Array.isArray(list) ? list.filter((p) => p.productId !== product.productId) : []);
            })
            .catch(() => active && setRelated([]));
        return () => { active = false; };
    }, [product?.categoryId, product?.productId]);

    useEffect(() => {
        document.title = product?.productName ? `${product.productName} | KIDO EDU` : "Chi tiết sản phẩm | KIDO EDU";
    }, [product]);

    const manual = useMemo(() => parseManual(product?.userManual), [product]);
    const notes = product?.cautionNotes;
    const hasNotes = Array.isArray(notes) ? notes.length > 0 : !!notes;

    const onVariantChange = (v) => {
        setSpecs(v?.specs ?? []);
        const img = variantImages(v)[0];
        const idx = img ? images.indexOf(img) : -1;
        if (idx >= 0) setImageIndex(idx);
    };

    const copyLink = async () => {
        try {
            await navigator.clipboard.writeText(window.location.href);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch { }
    };

    if (status === "error") {
        return (
            <main className="ks-page"><div className="ks-container">
                <div className="ks-box ks-empty">
                    <p>Không tìm thấy sản phẩm hoặc sản phẩm đã ngừng kinh doanh.</p>
                    <Link to="/store" className="ks-btn ks-btn-outline">Về cửa hàng</Link>
                </div>
            </div></main>
        );
    }

    const cat = categories.find(product?.categoryId) ?? (product?.category && { id: product.category.categoryId, name: product.category.categoryName });
    const parentCat = cat?.parent != null ? categories.find(cat.parent) : null;

    return (
        <main className="ks-page ks-detail">
            <div className="ks-container">
                <nav aria-label="breadcrumb" className="ks-breadcrumb">
                    <ol>
                        <li><Link to="/">Trang chủ</Link></li>
                        {parentCat && <li><Link to={`/store?cat=${parentCat.id}`}>{parentCat.name}</Link></li>}
                        {cat && <li><Link to={`/store?cat=${cat.id}`}>{cat.name}</Link></li>}
                        <li><span aria-current="page">{product?.productName ?? "Đang tải…"}</span></li>
                    </ol>
                </nav>

                <div className="ks-detail-title">
                    {product ? <h1>{product.productName}</h1> : <div className="ks-sk ks-sk-title" />}
                    {product && (
                        <div className="ks-detail-meta">
                            <span>Mã SP: {product.variants?.[0]?.sku || product.productId}</span>
                            {product.tags?.length > 0 && (
                                <span className="ks-detail-tags">
                                    {product.tags.map((t) => <span key={t.id ?? t.name} className="ks-label ks-label-tag">{t.name}</span>)}
                                </span>
                            )}
                            <button type="button" onClick={copyLink}><Link2 size={14} aria-hidden="true" /> {copied ? "Đã sao chép" : "Chia sẻ"}</button>
                        </div>
                    )}
                </div>

                <div className="ks-detail-grid">
                    <div className="ks-detail-left">
                        <div className="ks-box ks-box-tight">
                            {product ? <Gallery images={images} index={imageIndex} setIndex={setImageIndex} name={product.productName} />
                                : <div className="ks-sk ks-sk-gallery" />}
                        </div>

                        {product?.shortDescription && (
                            <section className="ks-box" aria-labelledby="pd-highlights">
                                <h2 id="pd-highlights" className="ks-box-title"><Sparkles size={18} aria-hidden="true" /> Thông tin nổi bật</h2>
                                <div className="ks-highlights" dangerouslySetInnerHTML={{ __html: product.shortDescription }} />
                            </section>
                        )}

                        <section className="ks-box ks-policy" aria-labelledby="pd-policy">
                            <h2 id="pd-policy" className="ks-box-title"><ShieldCheck size={18} aria-hidden="true" /> KIDO EDU cam kết</h2>
                            <ul>
                                <li><Link to="/warrantypolicy">Bảo hành chính hãng theo nhà sản xuất</Link></li>
                                <li><Link to="/ReturnPolicyPage">Đổi trả theo chính sách của KIDO EDU</Link></li>
                                <li><Link to="/ShippingPolicyPage">Giao hàng toàn quốc</Link></li>
                                <li><Link to="/PaymentPolicyPage">Nhiều hình thức thanh toán</Link></li>
                            </ul>
                        </section>
                    </div>

                    <aside className="ks-detail-right" aria-label="Mua sản phẩm">
                        {product ? <BuyBox product={product} onVariantChange={onVariantChange} /> : <div className="ks-sk ks-sk-buy" />}
                    </aside>
                </div>

                {product && (
                    <div className="ks-detail-info">
                        <div className="ks-detail-info-main">
                            {product.longDescription && (
                                <section className="ks-box" aria-labelledby="pd-desc">
                                    <h2 id="pd-desc" className="ks-box-title">Đặc điểm nổi bật</h2>
                                    <div className={`ks-article${descOpen ? " is-open" : ""}`}
                                        dangerouslySetInnerHTML={{ __html: product.longDescription }} />
                                    <div className="ks-center">
                                        <button type="button" className="ks-btn ks-btn-outline" onClick={() => setDescOpen((v) => !v)} aria-expanded={descOpen}>
                                            {descOpen ? "Thu gọn" : "Xem thêm"} <ChevronDown size={16} className={descOpen ? "ks-rotate" : undefined} aria-hidden="true" />
                                        </button>
                                    </div>
                                </section>
                            )}
                            {hasNotes && (
                                <section className="ks-box"><CautionNotes notes={notes} /></section>
                            )}
                            {manual && (
                                <section className="ks-box" aria-labelledby="pd-manual">
                                    <h2 id="pd-manual" className="ks-box-title">Hướng dẫn sử dụng</h2>
                                    <div className="ks-manual-links">
                                        {manual.pdf && <a href={manual.pdf} target="_blank" rel="noreferrer" className="ks-btn ks-btn-outline"><FileText size={16} /> Xem PDF</a>}
                                        {manual.video && <a href={manual.video} target="_blank" rel="noreferrer" className="ks-btn ks-btn-outline"><PlayCircle size={16} /> Xem video</a>}
                                    </div>
                                    {manual.steps.length > 0 && <ol className="ks-manual-steps">{manual.steps.map((s, i) => <li key={i}>{s}</li>)}</ol>}
                                </section>
                            )}
                            <section className="ks-box ks-review"><ProductReviewSummary average={4.9} total={69} distribution={{ 5: 62, 4: 5, 3: 2, 2: 0, 1: 0 }} /></section>
                        </div>
                        <aside className="ks-detail-info-side">
                            <section className="ks-box ks-specs" aria-labelledby="pd-specs">
                                <h2 id="pd-specs" className="ks-box-title">Thông số kỹ thuật</h2>
                                {specs.length ? <ProductSpecs specs={specs} /> : <p className="ks-muted">Đang cập nhật thông số.</p>}
                            </section>
                        </aside>
                    </div>
                )}

                {related.length > 0 && (
                    <section className="ks-box" aria-labelledby="pd-related">
                        <div className="ks-section-head"><h2 id="pd-related">Sản phẩm cùng danh mục</h2>
                            {cat && <Link to={`/store?cat=${cat.id}`} className="ks-more">Xem tất cả <ChevronRight size={16} /></Link>}</div>
                        <ProductRail products={related} label="Sản phẩm cùng danh mục" />
                    </section>
                )}
            </div>
        </main>
    );
}
