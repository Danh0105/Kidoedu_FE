import React from "react";
import ProductListing from "../../components/user/shop/ProductListing";
import { useSEO } from "../../hooks/useSEO";

// Bit 2 của status = sản phẩm nổi bật (giữ cùng quy ước với bản cũ)
const isFeatured = (p) => (Number(p.status) & 2) !== 0;

export default function FeaturedProducts() {
    useSEO({
        title: "Sản phẩm nổi bật | KIDO EDU",
        description: "Danh sách các sản phẩm bán chạy và nổi bật nhất tại KIDO EDU.",
        canonical: "https://kidoedu.edu.vn/featuredproducts",
    });
    return <ProductListing title="Sản phẩm nổi bật" preset={{ featured: true }} itemFilter={isFeatured} />;
}
