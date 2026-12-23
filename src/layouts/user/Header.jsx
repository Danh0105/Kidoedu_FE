import useCustomerSession from "../../hooks/useCustomerSession";
import React, { useContext, useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { jwtDecode } from 'jwt-decode';
import Cookies from 'js-cookie';
import { ChevronRight, House, LayoutGrid, Menu as MenuIcon, Phone, Search, ShoppingCart, Sparkles, Store, Tag, UserRound, X } from 'lucide-react';
import logo from "../../assets/user/Logo.png";
import { CartContext } from '../../hooks/CartContext';
import { openPhoneAuth } from '../../components/user/PhoneAuthModal';
import CategoryGroupCards from '../../components/user/shop/CategoryGroupCards';
import { groupHref, useCategoryGroups } from '../../components/user/shop/categoryGroups';
import { HOTLINE, HOTLINE_TEL, imgUrl } from '../../components/user/shop/shopUtils';

const pageLinks = [
    { to: "/store", label: "Cửa hàng" },
    { to: "/newproduct", label: "Sản phẩm mới" },
    { to: "/featuredproducts", label: "Nổi bật" },
    { to: "/quotation", label: "Báo giá" },
    { to: "/about", label: "Giới thiệu" },
];

// Thanh tab dưới đáy trên điện thoại (thêm nút Tài khoản ở cuối)
const mobileTabs = [
    { to: "/", label: "Trang chủ", icon: House },
    { to: "/store?discount=1", label: "Deals", icon: Tag },
    { to: "/store", label: "Cửa hàng", icon: Store },
    { to: "/newproduct", label: "Hàng mới", icon: Sparkles },
];

/** Menu danh mục xổ xuống: lưới thẻ nhóm danh mục. */
function MegaMenu({ onClose }) {
    return (
        <div className="ks-mega" onClick={(e) => { if (e.target.closest("a")) onClose(); }}>
            <div className="ks-section-head">
                <h2>Danh mục sản phẩm</h2>
                <Link to="/danh-muc" className="ks-more">Xem tất cả <ChevronRight size={16} aria-hidden="true" /></Link>
            </div>
            <CategoryGroupCards limit={5} />
        </div>
    );
}

// Các trang có danh sách sản phẩm: lướt ngược lên thì hiện lại danh mục
const browsingPages = /^\/($|store|newproduct|featuredproducts|search|productdetail)/;

/** Điện thoại: thanh danh mục hiện dưới ô tìm kiếm khi lướt ngược lên, ẩn khi lướt xuống. */
function CategoryPeek({ groups, pathname }) {
    const [shown, setShown] = useState(false);
    useEffect(() => {
        setShown(false);
        if (!browsingPages.test(pathname)) return undefined;
        const topZone = pathname === "/" ? 260 : 60; // đầu trang chủ đã có sẵn hàng icon danh mục
        let last = window.scrollY;
        const onScroll = () => {
            // Chặn trên ở cuối trang để cú nảy của iOS không bị tính là lướt lên
            const y = Math.min(window.scrollY, document.documentElement.scrollHeight - window.innerHeight);
            if (y < topZone) setShown(false);
            else if (Math.abs(y - last) < 6) return;
            else setShown(y < last);
            last = y;
        };
        window.addEventListener("scroll", onScroll, { passive: true });
        return () => window.removeEventListener("scroll", onScroll);
    }, [pathname]);
    return (
        <nav className={shown ? "ks-catpeek is-shown" : "ks-catpeek"} aria-label="Danh mục nhanh">
            <ul>
                {groups.map((g) => (
                    <li key={g.key}><Link to={groupHref(g.key)}><g.icon size={17} aria-hidden="true" />{g.name}</Link></li>
                ))}
            </ul>
        </nav>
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
    const groups = useCategoryGroups();
    const [isLoggedIn, setIsLoggedIn] = useState(!!localStorage.getItem('Authorization'));
    const [megaOpen, setMegaOpen] = useState(false);
    const [drawerOpen, setDrawerOpen] = useState(false);
    const megaRef = useRef(null);
    const { CartCT, addToCartContext, cartCount, setCartCount } = useContext(CartContext);
    const count = cartCount || CartCT.length;
    const currentQuery = new URLSearchParams(location.search).get("q") ?? "";
    const onDeals = location.pathname === "/store" && new URLSearchParams(location.search).get("discount") === "1";
    const currentTab = onDeals ? "/store?discount=1" : location.pathname;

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
    useEffect(() => { setMegaOpen(false); setDrawerOpen(false); }, [location.pathname, location.search, location.hash]);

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

    const accountMenu = (
        <div className="ks-popup">
            <Link to="/order">Đơn hàng của tôi</Link>
            {customer && <Link to="/tai-khoan/so-dia-chi">Sổ địa chỉ</Link>}
            <button type="button" onClick={logout}>Đăng xuất</button>
        </div>
    );

    return (
        <>
        <TopPromo />
        <header className={location.pathname === "/" ? "ks-header is-home" : "ks-header"}>
            <div className="ks-mainbar">
                <div className="ks-container ks-mainbar-inner">
                    <button type="button" className="ks-hbtn ks-only-mobile ks-menubtn" onClick={() => setDrawerOpen(true)} aria-label="Mở menu">
                        <MenuIcon size={22} />
                    </button>
                    <Link to="/" className="ks-brand" aria-label="KIDO EDU - Trang chủ">
                        <img src={logo} alt="" width="44" height="44" />
                        <span>KIDO EDU</span>
                    </Link>

                    <form className="ks-search" role="search" onSubmit={search} key={currentQuery}>
                        <Search size={18} aria-hidden="true" className="ks-search-icon" />
                        <input type="search" name="q" defaultValue={currentQuery} aria-label="Từ khóa tìm kiếm"
                            placeholder="Bạn tìm gì hôm nay? Robot, bộ STEM, laptop…" required />
                        <button type="submit">Tìm</button>
                    </form>

                    <div className="ks-actions">
                        <Link to="/cart" className="ks-hbtn ks-cartbtn" aria-label={`Giỏ hàng (${count} sản phẩm)`}>
                            <span className="ks-cart-icon">
                                <ShoppingCart size={20} />
                                {count > 0 && <span className="ks-cart-count">{count}</span>}
                            </span>
                            <span className="ks-hbtn-label">Giỏ hàng</span>
                        </Link>
                        {(customer || isLoggedIn) ? (
                            <details className="ks-account">
                                <summary className="ks-hbtn" aria-label="Tài khoản">
                                    <UserRound size={20} /><span className="ks-hbtn-label">Tài khoản</span>
                                </summary>
                                {accountMenu}
                            </details>
                        ) : (
                            <>
                                <button type="button" className="ks-hbtn" aria-label="Đăng nhập"
                                    aria-haspopup="dialog" onClick={openPhoneAuth}>
                                    <UserRound size={20} /><span className="ks-hbtn-label">Đăng nhập</span>
                                </button>
                                <Link to="/register" className="ks-signup ks-only-desktop">Tạo tài khoản</Link>
                            </>
                        )}
                    </div>
                </div>
                <CategoryPeek groups={groups} pathname={location.pathname} />
            </div>

            <div className="ks-navbar ks-only-desktop" ref={megaRef} onMouseLeave={() => setMegaOpen(false)}>
                <nav className="ks-container" aria-label="Điều hướng chính">
                    <button type="button" className="ks-catbtn" aria-expanded={megaOpen}
                        onClick={() => setMegaOpen((v) => !v)} onMouseEnter={() => setMegaOpen(true)}>
                        <LayoutGrid size={17} aria-hidden="true" /> Tất cả danh mục
                    </button>
                    <NavLink to="/quotation">Giải pháp cho trường học</NavLink>
                    <NavLink to="/about" className="ks-navbar-right">Về KIDO EDU</NavLink>
                    <NavLink to="/overview">Trung tâm hỗ trợ</NavLink>
                    <NavLink to="/ContactFeedbackPage">Liên hệ</NavLink>
                    <a href={HOTLINE_TEL} className="ks-hotline"><Phone size={14} aria-hidden="true" /> {HOTLINE}</a>
                    {megaOpen && <MegaMenu onClose={() => setMegaOpen(false)} />}
                </nav>
            </div>

            <nav className="ks-catnav" aria-label="Danh mục sản phẩm">
                <ul className="ks-container">
                    {groups.map((g) => (
                        <li key={g.key}><Link to={groupHref(g.key)}><g.icon size={17} aria-hidden="true" />{g.name}</Link></li>
                    ))}
                </ul>
            </nav>

            <nav className="ks-tabbar" aria-label="Điều hướng nhanh">
                {mobileTabs.map(({ to, label, icon: Icon }) => (
                    <Link key={to} to={to} aria-current={currentTab === to ? "page" : undefined}>
                        <Icon size={22} aria-hidden="true" />{label}
                    </Link>
                ))}
                {(customer || isLoggedIn) ? (
                    <details className="ks-account" key={location.key}>
                        <summary><UserRound size={22} aria-hidden="true" />Tài khoản</summary>
                        {accountMenu}
                    </details>
                ) : (
                    <button type="button" aria-haspopup="dialog" onClick={openPhoneAuth}>
                        <UserRound size={22} aria-hidden="true" />Tài khoản
                    </button>
                )}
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
                        <ul className="ks-drawer-cats" onClick={() => setDrawerOpen(false)}>
                            {groups.map((g) => (
                                <li key={g.key}>
                                    <Link to={groupHref(g.key)}><g.icon size={18} aria-hidden="true" />{g.name}</Link>
                                    <ul>{g.items.map((c) => <li key={c.id}><Link to={c.to}>{c.name}</Link></li>)}</ul>
                                </li>
                            ))}
                        </ul>
                        <a className="ks-drawer-hotline" href={HOTLINE_TEL}><Phone size={16} /> Gọi tư vấn {HOTLINE}</a>
                    </aside>
                </div>
            )}
        </header>
        </>
    );
}
