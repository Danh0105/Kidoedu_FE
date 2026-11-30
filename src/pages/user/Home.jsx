import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
    ArrowRight, BookOpen, Boxes, ChevronDown, Cpu, FlaskConical, Headphones,
    FileText, Laptop, LayoutGrid, ShieldCheck, Snowflake, Tag, Truck,
} from "lucide-react";
import hero from "../../assets/user/home-stem-hero.jpg";
import Carousel from "../../components/user/Carousel";
import ProductCard from "../../components/user/HomePage/ProductCard";
import { useSEO } from "../../hooks/useSEO";
import { fetchBannersApi, fetchBannersSlideApi } from "../../services/Banner";
import { fetchCategoriesApi } from "../../services/Category";
import { fetchHomeProductsApi } from "../../services/Product";
import { getHomeDataUltraFast } from "../../services/promotion";
import "../../components/user/csss/Home.css";
import "./Home.css";

const categoryThemes = [
    { label: "STEM", icon: FlaskConical, theme: "green", match: /stem|khoa hoc/ },
    { label: "Robot giáo dục", icon: Cpu, theme: "blue", match: /robot|lap trinh/ },
    { label: "Thiết bị dạy học", icon: BookOpen, theme: "sand", match: /day hoc|hoc tap|giao duc|truong hoc/ },
    { label: "Máy tính", icon: Laptop, theme: "purple", match: /may tinh|tin hoc|laptop/ },
    { label: "Chuyển đổi số", icon: Boxes, theme: "pink", match: /chuyen doi so|phan mem/ },
    { label: "Điện lạnh", icon: Snowflake, theme: "sky", match: /dien lanh|dien may/ },
];

const serviceLinks = [
    { icon: Headphones, title: "Tư vấn thiết bị", detail: "0789 636 979", to: "tel:+84789636979" },
    { icon: Truck, title: "Giao hàng", detail: "Xem chính sách vận chuyển", to: "/ShippingPolicyPage" },
    { icon: ShieldCheck, title: "Bảo hành", detail: "Xem chính sách bảo hành", to: "/warrantypolicy" },
];

function normalizeCategories(value) {
    return (Array.isArray(value) ? value : []).map((category) => ({
        id: category.categoryId ?? category.category_id ?? category.id,
        parent: category.parentId ?? (typeof category.parent === "object"
            ? category.parent?.categoryId ?? category.parent?.id ?? category.parent?.category_id
            : category.parent),
        name: category.categoryName ?? category.name,
    })).filter(({ id, name }) => id != null && name);
}

function getCategoryTheme(name) {
    const normalized = name.toLowerCase().normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d");
    return categoryThemes.find(({ match }) => match.test(normalized))
        ?? { icon: LayoutGrid, theme: "green" };
}

function getViewedProducts() {
    try {
        const viewed = JSON.parse(localStorage.getItem("viewed_products"));
        return Array.isArray(viewed) ? viewed.filter((product) => product?.productId != null) : [];
    } catch {
        return [];
    }
}

function ProductSection({ title, products, frame, to, loading, failed, onRetry, deal = false }) {
    if (!products.length && !loading && !failed && !to) return null;

    return (
        <section className={`kido-home-section${deal ? " kido-home-deals" : ""}`}>
            <div className="kido-home-section-heading">
                <h2>{deal && <Tag size={22} aria-hidden="true" />}{title}</h2>
                {to && <Link to={to}>Xem tất cả <ArrowRight size={16} /></Link>}
            </div>
            {loading ? (
                <div className="kido-home-products" aria-label={`Đang tải ${title.toLowerCase()}`} aria-busy="true">
                    {[0, 1, 2, 3].map((index) => <div key={index} className="kido-home-product-skeleton" />)}
                </div>
            ) : products.length ? (
                <div className="kido-home-products">
                    {products.map((product) => <ProductCard key={product.productId} p={product} banners={frame} />)}
                </div>
            ) : (
                <div className="kido-home-empty">
                    <p>{failed ? "Không thể tải sản phẩm lúc này." : "Hiện chưa có sản phẩm trong mục này."}</p>
                    {failed && onRetry && <button type="button" onClick={onRetry}>Thử lại</button>}
                </div>
            )}
        </section>
    );
}

export default function Home() {
    const [categories, setCategories] = useState([]);
    const [products, setProducts] = useState(null);
    const [productsFailed, setProductsFailed] = useState(false);
    const [productRequest, setProductRequest] = useState(0);
    const [promotions, setPromotions] = useState([]);
    const [banners, setBanners] = useState([]);
    const [slides, setSlides] = useState([]);
    const [viewedProducts] = useState(getViewedProducts);

    useSEO({
        title: "KIDO EDU | Giải pháp công nghệ – giáo dục – chuyển đổi số",
        description: "KIDO EDU cung cấp giải pháp công nghệ, thiết bị giáo dục, chuyển đổi số toàn diện cho trường học và doanh nghiệp.",
        canonical: "https://kidoedu.vn/",
    });

    useEffect(() => {
        let active = true;
        fetchCategoriesApi().then((data) => {
            if (active) setCategories(normalizeCategories(data));
        }).catch(() => {});
        fetchBannersApi().then((data) => {
            if (active && Array.isArray(data)) setBanners(data);
        }).catch(() => {});
        fetchBannersSlideApi().then((data) => {
            if (active && Array.isArray(data)) setSlides(data);
        }).catch(() => {});
        getHomeDataUltraFast().then((data) => {
            if (active && Array.isArray(data)) setPromotions(data.filter((promo) => promo.products?.length));
        }).catch(() => {});
        return () => { active = false; };
    }, []);

    useEffect(() => {
        let active = true;
        fetchHomeProductsApi().then((data) => {
            if (active) setProducts(data ?? {});
        }).catch(() => {
            if (active) setProductsFailed(true);
        });
        return () => { active = false; };
    }, [productRequest]);

    function retryProducts() {
        setProductsFailed(false);
        setProductRequest((request) => request + 1);
    }

    const roots = categories.filter(({ parent }) => parent == null);
    const categoryCards = roots.length ? roots.map(({ id, name }) => ({
        ...getCategoryTheme(name),
        label: name,
        to: `/store?cat=${encodeURIComponent(id)}`,
        children: categories.filter(({ parent }) => parent != null && String(parent) === String(id)),
        key: id,
    })) : categoryThemes.map((theme) => ({
        ...theme,
        key: theme.label,
        to: `/search?${new URLSearchParams({ q: theme.label })}`,
    }));

    const featuredFrame = banners.find(({ id }) => id === 11);
    const newFrame = banners.find(({ id }) => id === 10);
    const topBanner = banners.find(({ id }) => id === 1 && !slides.some((slide) => slide.id === id));
    const campaignSlides = [topBanner, ...slides].filter((banner) => banner?.imageUrl);
    const loading = !products && !productsFailed;

    return (
        <main className="kido-home" id="home-content">
            <div className="kido-home-container">
                <div className="kido-home-campaign-layout">
                    {campaignSlides.length ? (
                        <section className="kido-home-campaigns" aria-labelledby="home-hero-title">
                            <h1 className="visually-hidden" id="home-hero-title">Thiết bị giáo dục KIDO EDU</h1>
                            <Carousel banners={campaignSlides} autoPlay={false} />
                        </section>
                    ) : (
                        <section className="kido-home-hero" aria-labelledby="home-hero-title">
                            <div className="kido-home-hero-copy">
                                <p className="kido-home-eyebrow">Công nghệ giáo dục</p>
                                <h1 id="home-hero-title">Thiết bị cho lớp học <span>hiện đại.</span></h1>
                                <p className="kido-home-hero-description">
                                    Khám phá bộ học cụ STEM, robot giáo dục và giải pháp công nghệ cho trường học.
                                </p>
                                <div className="kido-home-hero-actions">
                                    <Link to="/store" className="kido-home-button kido-home-button-primary">
                                        Khám phá cửa hàng <ArrowRight size={19} />
                                    </Link>
                                </div>
                            </div>
                            <img className="kido-home-hero-image" src={hero} width="1250" height="937"
                                fetchPriority="high" alt="Hai học sinh cùng lắp ráp robot trong lớp học STEM" />
                        </section>
                    )}
                    <aside className="kido-home-campaign-shortcuts" aria-label="Lối tắt mua sắm">
                        <Link to="/store?discount=1">
                            <Tag aria-hidden="true" size={25} />
                            <span><strong>Sản phẩm giảm giá</strong><small>Xem trong cửa hàng</small></span>
                            <ArrowRight aria-hidden="true" size={19} />
                        </Link>
                        <Link to="/quotation">
                            <FileText aria-hidden="true" size={25} />
                            <span><strong>Báo giá thiết bị</strong><small>Xem bảng giá KIDO EDU</small></span>
                            <ArrowRight aria-hidden="true" size={19} />
                        </Link>
                    </aside>
                </div>

                <section className="kido-home-section kido-home-categories" aria-labelledby="home-category-title">
                    <div className="kido-home-section-heading">
                        <h2 id="home-category-title">Khám phá danh mục</h2>
                        <Link to="/store">Tất cả danh mục <ArrowRight size={16} /></Link>
                    </div>
                    <ul className="kido-home-category-grid">
                        {categoryCards.map(({ key, label, icon: Icon, theme, to, children }) => (
                            <li key={key} className="kido-home-category-card">
                                <Link to={to} className="kido-home-category-link">
                                    <span className={`kido-home-category-icon kido-home-theme-${theme}`}><Icon size={23} /></span>
                                    <span>{label}</span>
                                    <ArrowRight className="kido-home-category-arrow" size={15} />
                                </Link>
                                {!!children?.length && (
                                    <details className="kido-home-subcategories">
                                        <summary aria-label={`Danh mục con của ${label}`}><ChevronDown size={16} /></summary>
                                        <ul>{children.map(({ id, name }) => (
                                            <li key={id}><Link to={`/store?cat=${encodeURIComponent(id)}`}>{name}</Link></li>
                                        ))}</ul>
                                    </details>
                                )}
                            </li>
                        ))}
                    </ul>
                </section>

                {(promotions.length ? promotions : [{ name: "Sản phẩm khuyến mãi", products: products?.promotionProducts ?? [] }])
                    .map((promotion) => (
                        <ProductSection key={promotion.id ?? promotion.name} title={promotion.name}
                            products={promotion.products} frame={featuredFrame} deal />
                    ))}

                <ProductSection title="Sản phẩm nổi bật" products={(products?.featuredProducts ?? []).slice(0, 8)}
                    frame={featuredFrame} to="/featuredproducts" loading={loading} failed={productsFailed} onRetry={retryProducts} />

                <ProductSection title="Sản phẩm mới" products={(products?.newProducts ?? []).slice(0, 8)}
                    frame={newFrame} to="/newproduct" loading={loading} failed={productsFailed} onRetry={retryProducts} />

                <ProductSection title="Sản phẩm đã xem" products={viewedProducts} frame={featuredFrame} />
                <div className="kido-home-services" aria-label="Hỗ trợ mua hàng">
                    {serviceLinks.map(({ icon: Icon, title, detail, to }) => {
                        const content = <><Icon size={23} /><span><strong>{title}</strong><small>{detail}</small></span></>;
                        return to.startsWith("tel:")
                            ? <a key={to} href={to}>{content}</a>
                            : <Link key={to} to={to}>{content}</Link>;
                    })}
                </div>
            </div>
        </main>
    );
}
