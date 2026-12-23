import React, { useEffect } from "react";
import { useLocation } from "react-router-dom";
import CategoryGroupCards from "../../components/user/shop/CategoryGroupCards";
import { useCategories } from "../../hooks/useCategories";
import { useSEO } from "../../hooks/useSEO";

export default function Categories() {
    const { hash, key } = useLocation();
    const { roots } = useCategories();

    useSEO({
        title: "Danh mục sản phẩm | KIDO EDU",
        description: "Tất cả danh mục thiết bị giáo dục, STEM, đồ gia dụng, sách và khóa học tại KIDO EDU.",
        canonical: "https://kidoedu.edu.vn/danh-muc",
    });

    // Chờ một khung hình vì Layout cuộn lên đầu trang ngay khi đổi đường dẫn
    useEffect(() => {
        if (!hash) return undefined;
        const frame = requestAnimationFrame(() => document.getElementById(hash.slice(1))?.scrollIntoView());
        return () => cancelAnimationFrame(frame);
    }, [hash, key, roots]);

    return (
        <main className="ks-page">
            <div className="ks-container ks-categories">
                <h1>Danh mục sản phẩm</h1>
                <p>Chọn nhóm sản phẩm bạn quan tâm để xem hàng và giá.</p>
                <CategoryGroupCards />
            </div>
        </main>
    );
}
