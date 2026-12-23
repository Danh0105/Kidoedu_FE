import React from "react";
import ProductListing from "../../components/user/shop/ProductListing";
import { useSEO } from "../../hooks/useSEO";

export default function Store() {
    useSEO({
        title: "Cửa hàng thiết bị giáo dục | KIDO EDU",
        description: "Mua thiết bị giáo dục, phần mềm, giải pháp chuyển đổi số với giá tốt tại KIDO EDU.",
        canonical: "https://kidoedu.edu.vn/store",
    });
    return <ProductListing />;
}
