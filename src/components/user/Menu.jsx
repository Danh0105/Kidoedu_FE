import React from "react";
import { NavLink } from "react-router-dom";
import {
    Home,
    Store,
    FileText,
    PackagePlus,
    Star,
    Info
} from "lucide-react";
import "../../components/user/css/Menu.css";

const items = [
    { to: "/", label: "Trang chủ", icon: Home },
    { to: "/store", label: "Cửa hàng", icon: Store },
    { to: "/quotation", label: "Báo giá", icon: FileText },
    { to: "/newproduct", label: "Sản phẩm mới", icon: PackagePlus },
    { to: "/featuredproducts", label: "Nổi bật", icon: Star },
    { to: "/about", label: "Giới thiệu", icon: Info },
];

export default function Menu({ home = false }) {
    const getClass = (isActive) =>
        `menu-link ${isActive ? "active" : ""}`;

    return (
        <ul className={home ? "kido-home-nav" : "menu-container"}>
            {items.map(({ to, label, icon: Icon }) => (
                <li key={to}>
                    <NavLink to={to} className={home ? undefined : ({ isActive }) => getClass(isActive)}
                        style={home ? undefined : { textDecoration: "none" }}>
                        {!home && <Icon size={18} />} {label}
                    </NavLink>
                </li>
            ))}
        </ul>
    );
}
