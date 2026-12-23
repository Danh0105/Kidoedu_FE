import React from "react";
import ProductListing from "../../components/user/shop/ProductListing";
import { useSEO } from "../../hooks/useSEO";

// Mọi sản phẩm đang bật Hiển thị (API public đã lọc), mới tạo trước — không cần cờ Mới.
export default function NewProducts() {
    useSEO({
        title: "Sản phẩm mới cập nhật | KIDO EDU",
        description: "Khám phá các sản phẩm giáo dục và công nghệ mới nhất vừa được cập nhật tại KIDO EDU.",
        canonical: "https://kidoedu.edu.vn/newproduct",
    });
    return <ProductListing title="Sản phẩm mới" preset={{ sort: "newest" }} />;
}
