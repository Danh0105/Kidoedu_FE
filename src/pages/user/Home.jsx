import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ChevronRight, Headphones, ShieldCheck, Truck, Zap, RotateCcw } from "lucide-react";
import hero from "../../assets/user/home-stem-hero.jpg";
import BannerMarquee from "../../components/user/shop/BannerMarquee";
import ProductRail from "../../components/user/shop/ProductRail";
import ScrollLoader from "../../components/user/shop/ScrollLoader";
import ShopProductCard, { ShopProductSkeleton } from "../../components/user/shop/ShopProductCard";
import { HOTLINE, HOTLINE_TEL } from "../../components/user/shop/shopUtils";
import { useSEO } from "../../hooks/useSEO";
import useViewedProducts from "../../hooks/useViewedProducts";
import { fetchBannersApi, fetchBannersSlideApi } from "../../services/Banner";
import { fetchAllProductsApi, fetchHomeProductsApi } from "../../services/Product";
import { getHomeDataUltraFast } from "../../services/promotion";

const FEED_PAGES = 4; // trang chủ tự tải tối đa 4 trang rồi dẫn sang cửa hàng, để khách còn xuống được chân trang

const services = [
    { icon: ShieldCheck, title: "Hàng chính hãng", detail: "Bảo hành theo nhà sản xuất", to: "/warrantypolicy" },
    { icon: Truck, title: "Giao hàng toàn quốc", detail: "Xem chính sách vận chuyển", to: "/ShippingPolicyPage" },
    { icon: RotateCcw, title: "Đổi trả dễ dàng", detail: "Xem chính sách đổi trả", to: "/ReturnPolicyPage" },
    { icon: Headphones, title: "Tư vấn miễn phí", detail: HOTLINE, to: HOTLINE_TEL },
];

/** Đếm ngược tới thời điểm kết thúc khuyến mãi (chỉ hiện khi BE có ngày kết thúc thật). */
function Countdown({ end }) {
    const target = end ? new Date(end).getTime() : NaN;
    const [now, setNow] = useState(Date.now());
    useEffect(() => {
        if (!Number.isFinite(target)) return undefined;
        const t = setInterval(() => setNow(Date.now()), 1000);
        return () => clearInterval(t);
    }, [target]);
    const left = target - now;
    if (!Number.isFinite(left) || left <= 0) return null;
    const d = Math.floor(left / 86400000);
    const [h, m, s] = [left / 3600000 % 24, left / 60000 % 60, left / 1000 % 60].map((x) => String(Math.floor(x)).padStart(2, "0"));
    return (
        <div className="ks-countdown" aria-label="Thời gian còn lại">
            <span>Kết thúc sau</span>
            {d > 0 && <b>{d} ngày</b>}<b>{h}</b>:<b>{m}</b>:<b>{s}</b>
        </div>
    );
}

function SectionHead({ title, to, children }) {
    return (
        <div className="ks-section-head">
            <h2>{title}</h2>
            {children}
            {to && <Link to={to} className="ks-more">Xem tất cả <ChevronRight size={16} /></Link>}
        </div>
    );
}

export default function Home() {
    const [home, setHome] = useState(null);
    const [failed, setFailed] = useState(false);
    const [reload, setReload] = useState(0);
    const [promotions, setPromotions] = useState([]);
    const [promoTab, setPromoTab] = useState(0);
    const [banners, setBanners] = useState([]);
    const [slides, setSlides] = useState([]);
    const [tab, setTab] = useState("featured");
    const [feed, setFeed] = useState({ items: [], page: 0, lastPage: 1, loading: false, failed: false });
    const viewed = useViewedProducts();

    useSEO({
        title: "KIDOEDU",
        description: "KIDO EDU cung cấp giải pháp công nghệ, thiết bị giáo dục, chuyển đổi số toàn diện cho trường học và doanh nghiệp.",
        canonical: "https://kidoedu.edu.vn/",
    });

    useEffect(() => {
        let active = true;
        fetchBannersApi().then((d) => active && Array.isArray(d) && setBanners(d)).catch(() => { });
        fetchBannersSlideApi().then((d) => active && Array.isArray(d) && setSlides(d)).catch(() => { });
        getHomeDataUltraFast().then((d) => {
            if (active && Array.isArray(d)) setPromotions(d.filter((p) => p.products?.length));
        }).catch(() => { });
        return () => { active = false; };
    }, []);

    useEffect(() => {
        let active = true;
        fetchHomeProductsApi()
            .then((d) => active && setHome(d ?? {}))
            .catch(() => active && setFailed(true));
        return () => { active = false; };
    }, [reload]);

    const loadFeed = () => {
        setFeed((f) => ({ ...f, loading: true, failed: false }));
        fetchAllProductsApi({ page: feed.page + 1, limit: 20, sort: "newest" })
            .then((res) => setFeed((f) => ({
                items: [...f.items, ...(res?.data ?? [])], page: f.page + 1, lastPage: res?.meta?.last_page ?? 1, loading: false, failed: false,
            })))
            .catch(() => setFeed((f) => ({ ...f, loading: false, failed: true })));
    };

    const featuredFrame = banners.find(({ id }) => id === 11);
    const newFrame = banners.find(({ id }) => id === 10);
    // Banner id 1 là dải khuyến mãi trên cùng (hiển thị trong Header), không đưa vào slider
    const campaignSlides = slides.filter((b) => b?.imageUrl && b.id !== 1);
    const loading = !home && !failed;

    const deals = useMemo(() => {
        if (promotions.length) return promotions;
        const list = home?.promotionProducts ?? [];
        return list.length ? [{ id: "promo", name: "Đang giảm giá", products: list }] : [];
    }, [promotions, home]);
    const deal = deals[Math.min(promoTab, deals.length - 1)];

    const tabs = [
        { key: "featured", label: "Nổi bật", list: home?.featuredProducts ?? [], frame: featuredFrame, to: "/featuredproducts" },
        { key: "new", label: "Mới về", list: home?.newProducts ?? [], frame: newFrame, to: "/newproduct" },
    ];
    const current = tabs.find((t) => t.key === tab);
    // Danh sách của tab trước, rồi tới các sản phẩm còn lại tải thêm khi lướt
    const listed = new Set(current.list.map((p) => p.productId));
    const suggestions = [...current.list, ...feed.items.filter((p) => !listed.has(p.productId))];
    const feedDone = feed.page >= Math.min(FEED_PAGES, feed.lastPage);

    return (
        <main className="ks-page ks-home">
            <div className="ks-container">
                <h1 className="visually-hidden">KIDO EDU – Thiết bị giáo dục, công nghệ và chuyển đổi số</h1>

                {/* Banner chính */}
                <section aria-label="Chương trình nổi bật">
                    <div className="ks-hero-main">
                        {campaignSlides.length ? (
                            <BannerMarquee banners={campaignSlides} />
                        ) : (
                            <div className="ks-hero-fallback">
                                <div>
                                    <p className="ks-eyebrow">Công nghệ giáo dục</p>
                                    <p className="ks-hero-title">Thiết bị cho lớp học <span>hiện đại</span></p>
                                    <Link to="/store" className="ks-btn ks-btn-primary">Mua sắm ngay <ChevronRight size={18} /></Link>
                                </div>
                                <img src={hero} alt="Học sinh lắp ráp robot trong lớp học STEM" width="1250" height="937" fetchpriority="high" />
                            </div>
                        )}
                    </div>
                </section>

                {/* Khuyến mãi online */}
                {deal && (
                    <section className="ks-deals" aria-labelledby="home-deals">
                        <div className="ks-deals-head">
                            <h2 id="home-deals"><Zap size={24} aria-hidden="true" /> Khuyến mãi Online</h2>
                            <Countdown end={deal.endDate ?? deal.endAt ?? deal.end_date} />
                        </div>
                        {deals.length > 1 && (
                            <div className="ks-deals-tabs" role="tablist">
                                {deals.map((p, i) => (
                                    <button key={p.id ?? p.name} type="button" role="tab" aria-selected={i === promoTab}
                                        onClick={() => setPromoTab(i)}>{p.name}</button>
                                ))}
                            </div>
                        )}
                        <ProductRail products={deal.products} frame={featuredFrame} label={deal.name} />
                        <div className="ks-deals-foot">
                            <Link to="/store?discount=1" className="ks-btn ks-btn-light">Xem tất cả khuyến mãi <ChevronRight size={16} /></Link>
                        </div>
                    </section>
                )}

                {/* Gợi ý theo tab */}
                <section className="ks-box" aria-labelledby="home-suggest">
                    <SectionHead title={<span id="home-suggest">Gợi ý cho bạn</span>} to={current.to}>
                        <div className="ks-tabs" role="tablist">
                            {tabs.map((t) => (
                                <button key={t.key} type="button" role="tab" aria-selected={t.key === tab} onClick={() => setTab(t.key)}>
                                    {t.label}
                                </button>
                            ))}
                        </div>
                    </SectionHead>
                    {loading ? (
                        <div className="ks-grid">{Array.from({ length: 10 }, (_, i) => <ShopProductSkeleton key={i} />)}</div>
                    ) : failed ? (
                        <div className="ks-empty">
                            <p>Không thể tải sản phẩm lúc này.</p>
                            <button type="button" className="ks-btn ks-btn-outline" onClick={() => { setFailed(false); setReload((r) => r + 1); }}>Thử lại</button>
                        </div>
                    ) : suggestions.length ? (
                        <div className="ks-grid" aria-busy={feed.loading}>
                            {suggestions.map((p) => <ShopProductCard key={p.productId} product={p} frame={listed.has(p.productId) ? current.frame : undefined} />)}
                            {feed.loading && Array.from({ length: 5 }, (_, i) => <ShopProductSkeleton key={`sk${i}`} />)}
                        </div>
                    ) : (
                        <div className="ks-empty"><p>Chưa có sản phẩm trong mục này.</p></div>
                    )}
                    {home && !feed.loading && !feed.failed && !feedDone && <ScrollLoader key={feed.page} onReach={loadFeed} />}
                    {feed.failed && (
                        <div className="ks-center">
                            <button type="button" className="ks-btn ks-btn-outline" onClick={loadFeed}>Tải thêm sản phẩm</button>
                        </div>
                    )}
                    {feedDone && (
                        <div className="ks-center">
                            <Link to="/store" className="ks-btn ks-btn-outline">Xem tất cả sản phẩm <ChevronRight size={16} /></Link>
                        </div>
                    )}
                </section>

                {viewed.length > 0 && (
                    <section className="ks-box" aria-labelledby="home-viewed">
                        <SectionHead title={<span id="home-viewed">Sản phẩm bạn đã xem</span>} />
                        <ProductRail products={viewed} label="Sản phẩm đã xem" />
                    </section>
                )}

                <ul className="ks-services" aria-label="Cam kết của KIDO EDU">
                    {services.map(({ icon: Icon, title, detail, to }) => {
                        const body = <><Icon size={28} aria-hidden="true" /><span><strong>{title}</strong><small>{detail}</small></span></>;
                        return <li key={title}>{to.startsWith("tel:") ? <a href={to}>{body}</a> : <Link to={to}>{body}</Link>}</li>;
                    })}
                </ul>
            </div>
        </main>
    );
}
