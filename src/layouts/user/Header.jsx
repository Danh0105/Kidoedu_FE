import useCustomerSession from "../../hooks/useCustomerSession";
import React, { useContext, useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { jwtDecode } from 'jwt-decode';
import Cookies from 'js-cookie';
import {
    ChevronRight, FileText, LayoutGrid, Menu as MenuIcon, Phone, Search, ShoppingCart, UserRound, X,
} from 'lucide-react';
import logo from "../../assets/user/Logo.png";
import { CartContext } from '../../hooks/CartContext';
import { useCategories } from '../../hooks/useCategories';
import { openPhoneAuth } from '../../components/user/PhoneAuthModal';
import { categoryIcon, HOTLINE, HOTLINE_TEL, imgUrl } from '../../components/user/shop/shopUtils';

const pageLinks = [
    { to: "/store", label: "Cửa hàng" },
    { to: "/newproduct", label: "Sản phẩm mới" },
    { to: "/featuredproducts", label: "Nổi bật" },
    { to: "/quotation", label: "Báo giá" },
    { to: "/about", label: "Giới thiệu" },
];

const catHref = (id) => `/store?cat=${encodeURIComponent(id)}`;

/** Menu danh mục xổ xuống: cột trái là danh mục gốc, bên phải là danh mục con. */
function MegaMenu({ roots, onClose }) {
    const [activeId, setActiveId] = useState(null);
    const active = roots.find((c) => c.id === activeId) ?? roots[0];

    return (
        <div className="ks-mega" role="menu">
            <ul className="ks-mega-roots">
                {roots.map((c) => {
                    const Icon = categoryIcon(c.name);
                    return (
                        <li key={c.id}>
                            <Link to={catHref(c.id)} onClick={onClose} role="menuitem"
                                className={active?.id === c.id ? "is-active" : undefined}
                                onMouseEnter={() => setActiveId(c.id)} onFocus={() => setActiveId(c.id)}>
                                <Icon size={18} aria-hidden="true" />
                                <span>{c.name}</span>
                                {c.children.length > 0 && <ChevronRight size={15} aria-hidden="true" />}
                            </Link>
                        </li>
                    );
                })}
                {!roots.length && <li className="ks-mega-empty">Đang tải danh mục…</li>}
            </ul>
            {active && (
                <div className="ks-mega-panel">
                    <Link to={catHref(active.id)} onClick={onClose} className="ks-mega-title">
                        {active.name} <ChevronRight size={16} aria-hidden="true" />
                    </Link>
                    {active.children.length ? (
                        <ul className="ks-mega-children">
                            {active.children.map((child) => (
                                <li key={child.id}><Link to={catHref(child.id)} onClick={onClose}>{child.name}</Link></li>
                            ))}
                        </ul>
                    ) : <p className="ks-mega-empty">Xem tất cả sản phẩm {active.name.toLowerCase()}.</p>}
                </div>
            )}
        </div>
    );
}

/** Dải banner khuyến mãi trên cùng (banner id 1), nằm trên cả header và cuộn đi theo trang. */
function TopPromo() {
    const [banner, setBanner] = useState(null);
    useEffect(() => {
        let active = true;
        axios.get(`${process.env.REACT_APP_API_URL}/banners/1`)
            .then(({ data }) => active && data?.imageUrl && setBanner(data))
            .catch(() => { });
        return () => { active = false; };
    }, []);
    if (!banner) return null;
    const alt = banner.content || "Chương trình khuyến mãi KIDO EDU";
    // Lặp ảnh thành 2 nửa giống hệt nhau, trượt -50% để chạy ngang liền mạch
    const half = Array.from({ length: 4 }, (_, i) => (
        <img key={i} src={imgUrl(banner.imageUrl)} alt={i === 0 ? alt : ""} draggable="false" />
    ));
    const track = (
        <div className="ks-top-promo-track">
            <div className="ks-top-promo-half">{half}</div>
            <div className="ks-top-promo-half" aria-hidden="true">{half}</div>
        </div>
    );
    return (
        <div className="ks-top-promo">
            {banner.linkUrl
                ? <a href={banner.linkUrl} target="_blank" rel="noopener noreferrer" aria-label={alt}>{track}</a>
                : track}
        </div>
    );
}

export default function Header() {
    const customer = useCustomerSession();
    const navigate = useNavigate();
    const location = useLocation();
    const { roots } = useCategories();
    const [isLoggedIn, setIsLoggedIn] = useState(!!localStorage.getItem('Authorization'));
    const [megaOpen, setMegaOpen] = useState(false);
    const [drawerOpen, setDrawerOpen] = useState(false);
    const megaRef = useRef(null);
    const { CartCT, addToCartContext, cartCount, setCartCount } = useContext(CartContext);
    const count = cartCount || CartCT.length;
    const currentQuery = new URLSearchParams(location.search).get("q") ?? "";
    const currentCat = new URLSearchParams(location.search).get("cat");

    useEffect(() => {
        const fetchCountCart = async () => {
            try {
                const token = localStorage.getItem("Authorization");
                if (!token?.trim()) {
                    const guestCart = JSON.parse(Cookies.get('guest_cart') || '[]');
                    guestCart.forEach(item => addToCartContext(item));
                    return;
                }
                const decoded = jwtDecode(token);
                const { data } = await axios.get(`${process.env.REACT_APP_API_URL}/cart/${decoded.sub}`, {
                    headers: { Authorization: `Bearer ${token}` },
                });
                setCartCount(data.items.length || 0);
            } catch (err) {
                console.error("Lỗi khi lấy giỏ hàng:", err);
            }
        };
        fetchCountCart();

        const handleStorage = (e) => {
            if (!e || e.key === 'Authorization') setIsLoggedIn(!!localStorage.getItem('Authorization'));
        };
        window.addEventListener("storage", handleStorage);
        return () => window.removeEventListener("storage", handleStorage);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // Đóng menu khi chuyển trang
    useEffect(() => { setMegaOpen(false); setDrawerOpen(false); }, [location.pathname, location.search]);

    useEffect(() => {
        if (!megaOpen && !drawerOpen) return;
        const onKey = (e) => { if (e.key === "Escape") { setMegaOpen(false); setDrawerOpen(false); } };
        const onDown = (e) => { if (megaOpen && !megaRef.current?.contains(e.target)) setMegaOpen(false); };
        document.addEventListener("keydown", onKey);
        document.addEventListener("mousedown", onDown);
        return () => {
            document.removeEventListener("keydown", onKey);
            document.removeEventListener("mousedown", onDown);
        };
    }, [megaOpen, drawerOpen]);

    function search(event) {
        event.preventDefault();
        const query = new FormData(event.currentTarget).get('q').trim();
        if (query) navigate(`/search?${new URLSearchParams({ q: query })}`);
    }

    const logout = () => {
        setCartCount(CartCT.length);
        if (customer && customer.token === localStorage.getItem('access_token')) {
            localStorage.removeItem('access_token');
        }
        localStorage.removeItem('Authorization');
        localStorage.removeItem('role');
        setIsLoggedIn(false);
        window.dispatchEvent(new Event("storage"));
        navigate("/login");
    };

    return (
        <>
        <TopPromo />
        <header className="ks-header">
            <div className="ks-topbar">
                <div className="ks-container">
                    <span>Thiết bị &amp; giải pháp giáo dục chính hãng</span>
                    <nav aria-label="Liên kết nhanh">
                        <Link to="/overview">Chính sách</Link>
                        <Link to="/ContactFeedbackPage">Góp ý</Link>
                        <a href={HOTLINE_TEL}><Phone size={12} aria-hidden="true" /> {HOTLINE}</a>
                    </nav>
                </div>
            </div>

            <div className="ks-mainbar">
                <div className="ks-container ks-mainbar-inner">
                    <button type="button" className="ks-hbtn ks-only-mobile" onClick={() => setDrawerOpen(true)} aria-label="Mở menu">
                        <MenuIcon size={22} />
                    </button>
                    <Link to="/" className="ks-brand" aria-label="KIDO EDU - Trang chủ">
                        <img src={logo} alt="" width="44" height="44" />
                        <span>KIDO EDU</span>
                    </Link>

                    <div className="ks-mega-wrap ks-only-desktop" ref={megaRef}
                        onMouseLeave={() => setMegaOpen(false)}>
                        <button type="button" className="ks-catbtn" aria-expanded={megaOpen}
                            onClick={() => setMegaOpen((v) => !v)} onMouseEnter={() => setMegaOpen(true)}>
                            <LayoutGrid size={18} aria-hidden="true" /> Danh mục
                        </button>
                        {megaOpen && <MegaMenu roots={roots} onClose={() => setMegaOpen(false)} />}
                    </div>

                    <form className="ks-search" role="search" onSubmit={search} key={currentQuery}>
                        <Search size={18} aria-hidden="true" className="ks-search-icon" />
                        <input type="search" name="q" defaultValue={currentQuery} aria-label="Từ khóa tìm kiếm"
                            placeholder="Bạn tìm gì hôm nay? Robot, bộ STEM, laptop…" required />
                        <button type="submit">Tìm</button>
                    </form>

                    <div className="ks-actions">
                        {(customer || isLoggedIn) ? (
                            <details className="ks-account">
                                <summary className="ks-hbtn" aria-label="Tài khoản">
                                    <UserRound size={20} /><span className="ks-hbtn-label">Tài khoản</span>
                                </summary>
                                <div className="ks-popup">
                                    <Link to="/order">Đơn hàng của tôi</Link>
                                    {customer && <Link to="/tai-khoan/so-dia-chi">Sổ địa chỉ</Link>}
                                    <button type="button" onClick={logout}>Đăng xuất</button>
                                </div>
                            </details>
                        ) : (
                            <button type="button" className="ks-hbtn" aria-label="Đăng nhập"
                                aria-haspopup="dialog" onClick={openPhoneAuth}>
                                <UserRound size={20} /><span className="ks-hbtn-label">Đăng nhập</span>
                            </button>
                        )}
                        <Link to="/cart" className="ks-hbtn ks-cartbtn" aria-label={`Giỏ hàng (${count} sản phẩm)`}>
                            <span className="ks-cart-icon">
                                <ShoppingCart size={20} />
                                {count > 0 && <span className="ks-cart-count">{count}</span>}
                            </span>
                            <span className="ks-hbtn-label">Giỏ hàng</span>
                        </Link>
                        <a href={HOTLINE_TEL} className="ks-hotline ks-only-desktop">
                            <Phone size={16} aria-hidden="true" />
                            <span><small>Tư vấn mua hàng</small>{HOTLINE}</span>
                        </a>
                    </div>
                </div>
            </div>

            <nav className="ks-catnav" aria-label="Danh mục sản phẩm">
                <ul className="ks-container">
                    {roots.map((c) => {
                        const Icon = categoryIcon(c.name);
                        const active = currentCat && (String(c.id) === currentCat || c.children.some((x) => String(x.id) === currentCat));
                        return (
                            <li key={c.id}>
                                <Link to={catHref(c.id)} aria-current={active ? "page" : undefined}>
                                    <Icon size={17} aria-hidden="true" />{c.name}
                                </Link>
                            </li>
                        );
                    })}
                    <li className="ks-catnav-sep" aria-hidden="true" />
                    <li><NavLink to="/quotation"><FileText size={17} aria-hidden="true" />Báo giá</NavLink></li>
                </ul>
            </nav>

            {drawerOpen && (
                <div className="ks-drawer-backdrop" onClick={() => setDrawerOpen(false)}>
                    <aside className="ks-drawer" aria-label="Menu" onClick={(e) => e.stopPropagation()}>
                        <div className="ks-drawer-head">
                            <strong>Menu</strong>
                            <button type="button" className="ks-hbtn" onClick={() => setDrawerOpen(false)} aria-label="Đóng menu"><X size={22} /></button>
                        </div>
                        <ul className="ks-drawer-links">
                            <li><NavLink to="/" end>Trang chủ</NavLink></li>
                            {pageLinks.map((l) => <li key={l.to}><NavLink to={l.to}>{l.label}</NavLink></li>)}
                        </ul>
                        <p className="ks-drawer-heading">Danh mục</p>
                        <ul className="ks-drawer-cats">
                            {roots.map((c) => {
                                const Icon = categoryIcon(c.name);
                                return (
                                    <li key={c.id}>
                                        <Link to={catHref(c.id)}><Icon size={18} aria-hidden="true" />{c.name}</Link>
                                        {c.children.length > 0 && (
                                            <ul>{c.children.map((x) => <li key={x.id}><Link to={catHref(x.id)}>{x.name}</Link></li>)}</ul>
                                        )}
                                    </li>
                                );
                            })}
                        </ul>
                        <a className="ks-drawer-hotline" href={HOTLINE_TEL}><Phone size={16} /> Gọi tư vấn {HOTLINE}</a>
                    </aside>
                </div>
            )}
        </header>
        </>
    );
}
