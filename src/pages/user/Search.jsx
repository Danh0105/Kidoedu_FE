import React from "react";
import { useSearchParams } from "react-router-dom";
import ProductListing from "../../components/user/shop/ProductListing";
import { useSEO } from "../../hooks/useSEO";

export default function SearchProducts() {
    const [params] = useSearchParams();
    const q = (params.get("q") ?? "").trim();
    useSEO({
        title: q ? `Tìm kiếm "${q}" | KIDO EDU` : "Tìm kiếm sản phẩm | KIDO EDU",
        description: "Tìm kiếm thiết bị giáo dục, robot, bộ STEM và giải pháp công nghệ tại KIDO EDU.",
        canonical: "https://kidoedu.edu.vn/search",
    });
    return <ProductListing />;
}
