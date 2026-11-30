import React from "react";
import ProductListing from "../../components/user/shop/ProductListing";
import { useSEO } from "../../hooks/useSEO";

// Bit 1 của status = sản phẩm mới (giữ cùng quy ước với bản cũ)
const isNew = (p) => (Number(p.status) & 1) !== 0;

export default function NewProducts() {
    useSEO({
        title: "Sản phẩm mới cập nhật | KIDO EDU",
        description: "Khám phá các sản phẩm giáo dục và công nghệ mới nhất vừa được cập nhật tại KIDO EDU.",
        canonical: "https://kidoedu.vn/san-pham-moi",
    });
    return <ProductListing title="Sản phẩm mới" preset={{ sort: "newest" }} itemFilter={isNew} />;
}
