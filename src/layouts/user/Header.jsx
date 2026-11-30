import React, { useState, useEffect, useContext } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import logo from "../../assets/user/Logo.png";
import '../../assets/user/header.css';
import Menu from '../../components/user/Menu';
import axios from 'axios';
import { jwtDecode } from 'jwt-decode';
import Cookies from 'js-cookie';
import { CartContext } from '../../hooks/CartContext';
import '../../components/user/css/Header.css'
import MenuCompact from '../../components/user/MenuCompact';
import { Menu as MenuIcon, Phone, Search, ShoppingCart, UserRound } from 'lucide-react';

function HomeHeader({ cartCount, isLoggedIn, logout }) {
    const navigate = useNavigate();

    function search(event) {
        event.preventDefault();
        const query = new FormData(event.currentTarget).get('q').trim();
        if (query) navigate(`/search?${new URLSearchParams({ q: query })}`);
    }

    return (
        <header className="kido-home-header">
            <div className="kido-home-utility">
                <div className="kido-home-container">
                    <span>Thiết bị & giải pháp giáo dục</span>
                    <a href="tel:+84789636979"><Phone size={13} /> 0789 636 979</a>
                </div>
            </div>
            <div className="kido-home-header-main kido-home-container">
                <Link to="/" className="kido-home-brand">
                    <img src={logo} alt="" width="58" height="58" />
                    <span>KIDO EDU</span>
                </Link>
                <nav className="kido-home-desktop-nav" aria-label="Điều hướng chính"><Menu home /></nav>
                <div className="kido-home-header-actions">
                    <details className="kido-home-header-details">
                        <summary className="kido-home-icon-button" aria-label="Tìm kiếm"><Search size={19} /></summary>
                        <form className="kido-home-header-popup kido-home-search" role="search" onSubmit={search}>
                            <input type="search" name="q" aria-label="Từ khóa tìm kiếm" placeholder="Tìm sản phẩm…" required />
                            <button type="submit">Tìm</button>
                        </form>
                    </details>
                    <Link to="/cart" className="kido-home-icon-button" aria-label={`Giỏ hàng (${cartCount})`}>
                        <ShoppingCart size={19} />
                        {cartCount > 0 && <span className="kido-home-cart-count">{cartCount}</span>}
                    </Link>
                    {isLoggedIn ? (
                        <details className="kido-home-header-details">
                            <summary className="kido-home-icon-button" aria-label="Tài khoản"><UserRound size={19} /></summary>
                            <div className="kido-home-header-popup">
                                <Link to="/order">Đơn hàng</Link>
                                <button type="button" onClick={logout}>Đăng xuất</button>
                            </div>
                        </details>
                    ) : (
                        <Link to="/login" className="kido-home-icon-button" aria-label="Đăng nhập"><UserRound size={19} /></Link>
                    )}
                    <details className="kido-home-header-details kido-home-mobile-nav">
                        <summary className="kido-home-icon-button" aria-label="Mở menu"><MenuIcon size={19} /></summary>
                        <nav className="kido-home-header-popup" aria-label="Điều hướng chính"><Menu home /></nav>
                    </details>
                </div>
            </div>
        </header>
    );
}

export default function Header({ home = false }) {
    const navigate = useNavigate();
    const [scrolled, setScrolled] = useState(false);
    const [isLoggedIn, setIsLoggedIn] = useState(!!localStorage.getItem('Authorization'));
    const { CartCT, addToCartContext, cartCount, setCartCount } = useContext(CartContext);

    const fetchCountCart = async () => {
        try {
            const token = localStorage.getItem("Authorization");
            if (!token || typeof token !== "string" || token.trim() === "") {
                const guestCart = JSON.parse(Cookies.get('guest_cart') || '[]');
                guestCart.forEach(item => addToCartContext(item));
                return;
            }
            let decoded;
            try {
                decoded = jwtDecode(token);
            } catch (err) {
                console.error("Token không hợp lệ:", err);
                return;
            }

            const resCart = await axios.get(`${process.env.REACT_APP_API_URL}/cart/${decoded.sub}`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            const cart = resCart.data;
            setCartCount(cart.items.length || 0);
        } catch (err) {
            console.error("Lỗi khi lấy giỏ hàng:", err);
        }
    };

    const logout = () => {
        setCartCount(CartCT.length);
        localStorage.removeItem('Authorization');
        localStorage.removeItem('role');
        setIsLoggedIn(false);
        navigate("/login");
    };

    useEffect(() => {
        fetchCountCart();

        const handleScroll = () => setScrolled(window.scrollY > 80);
        window.addEventListener("scroll", handleScroll);

        // Theo dõi thay đổi token (đúng key)
        const handleStorage = (e) => {
            if (!e || e.key === 'Authorization') {
                setIsLoggedIn(!!localStorage.getItem('Authorization'));
            }
        };
        window.addEventListener("storage", handleStorage);

        return () => {
            window.removeEventListener("scroll", handleScroll);
            window.removeEventListener("storage", handleStorage);
        };
    }, []);


    const [banners, setBanners] = useState([]);
    // Stable axios instance
    useEffect(() => {
        if (home) return;
        let active = true;
        axios.get(`${process.env.REACT_APP_API_URL}/banners/1`).then(({ data }) => {
            if (active) setBanners(data);
        }).catch(() => {});
        return () => { active = false; };
    }, [home]);

    if (home) {
        return <HomeHeader cartCount={cartCount || CartCT.length} isLoggedIn={isLoggedIn} logout={logout} />;
    }

    const BannerBox = ({ label, className }) => {


        return (
            <div className={className}>
                {banners?.imageUrl ? (
                    <img
                        src={`${process.env.REACT_APP_API_URL}${banners.imageUrl}`}   // Rất quan trọng
                        alt={label}
                        className='banner-img'
                    />
                ) : (
                    <span>{label}</span>
                )}
            </div>
        );
    };
    return (
        <>
            <div className='d-flex w-100 justify-content-center' >
                <BannerBox label="B — Main Slider" className="top-promo" />
            </div>
            <div className={`sticky-lg-top ${scrolled ? 'bg-menu2 shadow-sm pt-2' : 'bg-menu1'}`}>

                <header className="container d-flex justify-content-between align-items-center py-0 gap-3  mb-2">
                    {/* Left: Logo + Menu */}
                    <div className="navbar-nav d-flex flex-row gap-3 justify-content-between align-items-center w-100 w-lg-auto">
                        <div className="logo-wrap">
                            <div className="white-motion"></div>
                            <Link to="/" className="d-inline-block">
                                <img
                                    src={logo}
                                    alt="Logo công ty Gentech"
                                    className="img-fluid logo-img"
                                    style={{ width: 'clamp(72px, 10vw, 90px)', height: 'auto' }}
                                />
                            </Link>
                        </div>

                        {/* Nav (giữ nguyên cấu trúc) */}
                        <nav
/*                             className={`navbar navbar-expand-lg sticky-lg-top ${scrolled ? 'bg-menu2' : ''} flex-grow-1`}
 */                            aria-label="Eleventh navbar example"
                        >

                            <div className="container-fluid px-0 d-flex justify-content-center">

                                {/* Mobile / Tablet: chỉ hiện icon dropdown */}
                                <div className="d-lg-none">
                                    <MenuCompact />
                                </div>

                                {/* Desktop: menu bình thường */}
                                <div className="collapse navbar-collapse show d-none d-lg-block" id="navbarsExample09">
                                    <ul className="navbar-nav me-auto mb-lg-0 p-2 header-menu-scroll">
                                        <Menu />
                                    </ul>
                                </div>
                            </div>
                        </nav>

                    </div>

                    {/* Right: Icons */}
                    <div className="navbar-nav d-flex flex-row gap-3 ms-lg-3">
                        <NavLink to="/cart" className="d-inline-block position-relative" aria-label="Giỏ hàng">
                            <i className="bi bi-cart3"
                                style={{
                                    fontSize: 'clamp(1.4rem, 3.2vw, 1.75rem)',
                                    color: '#ffffff'
                                }}
                            />

                            <span
                                className="position-absolute top-0 start-100 translate-middle badge rounded-circle text-danger border d-flex align-items-center justify-content-center bg-white"
                                style={{
                                    width: 'clamp(16px, 3.2vw, 20px)',
                                    height: 'clamp(16px, 3.2vw, 20px)',
                                    fontSize: 'clamp(10px, 2.2vw, 12px)',
                                }}
                            >
                                {cartCount || CartCT.length}
                            </span>
                        </NavLink>

                        {isLoggedIn ? (
                            <a href="#" className="link-success p-0" aria-label="Đơn hàng">
                                <div className="position-relative d-inline-block">
                                    <i className="bi bi-receipt link-warning"
                                        style={{ fontSize: 'clamp(1.4rem, 3.2vw, 1.75rem)' }} />
                                    <span
                                        className="position-absolute top-0 start-100 translate-middle badge rounded-circle text-danger border d-flex align-items-center justify-content-center bg-white"
                                        style={{
                                            width: 'clamp(16px, 3.2vw, 20px)',
                                            height: 'clamp(16px, 3.2vw, 20px)',
                                            fontSize: 'clamp(10px, 2.2vw, 12px)',
                                        }}
                                    >
                                        0
                                    </span>
                                </div>
                            </a>
                        ) : null}

                        {isLoggedIn ? (
                            <a href="#" className="link-success p-0" aria-label="Thông báo">
                                <div className="position-relative d-inline-block">
                                    <i className="bi bi-bell-fill link-info"
                                        style={{ fontSize: 'clamp(1.4rem, 3.2vw, 1.75rem)' }} />
                                    <span
                                        className="position-absolute top-0 start-100 translate-middle badge rounded-circle text-danger border d-flex align-items-center justify-content-center bg-white"
                                        style={{
                                            width: 'clamp(16px, 3.2vw, 20px)',
                                            height: 'clamp(16px, 3.2vw, 20px)',
                                            fontSize: 'clamp(10px, 2.2vw, 12px)',
                                        }}
                                    >
                                        0
                                    </span>
                                </div>
                            </a>
                        ) : null}

                        {isLoggedIn ? (
                            <div className="navbar-nav d-flex flex-row">
                                <div className="btn-group">
                                    <a
                                        href="#"
                                        className="link-success dropdown-toggle p-0"
                                        data-bs-toggle="dropdown"
                                        role="button"
                                        aria-expanded="false"
                                        aria-label="Tài khoản"
                                    >
                                        <i className="bi bi-person-circle"
                                            style={{ fontSize: 'clamp(1.4rem, 3.2vw, 1.75rem)' }} />
                                    </a>

                                    <ul className="dropdown-menu dropdown-menu-lg dropdown-menu-end">
                                        <li className="d-flex justify-content-center p-2" style={{ width: 300, height: 200 }}>
                                            <img src={logo} className="rounded-circle shadow" width={200} alt="User" />
                                        </li>
                                        <li className="user-header text-bg-primary p-2">
                                            <p>Admin <small> Member since Nov. 2023</small></p>
                                        </li>

                                        <li className="user-footer">
                                            <div className="d-flex justify-content-between">
                                                <a href="#" className="btn btn-default btn-flat">Profile</a>
                                                <NavLink
                                                    className="btn btn-default btn-flat"
                                                    to="/login"
                                                    type="button"
                                                    onClick={logout}
                                                >
                                                    Đăng xuất
                                                </NavLink>
                                            </div>
                                        </li>
                                    </ul>
                                </div>
                            </div>
                        ) : (
                            <NavLink to="/login" type="button" aria-label="Đăng nhập">
                                <i className="bi bi-person-circle link-warning"
                                    style={{ fontSize: 'clamp(1.4rem, 3.2vw, 1.75rem)' }} />
                            </NavLink>
                        )}
                    </div>
                </header>
            </div>
        </>
    );
}
