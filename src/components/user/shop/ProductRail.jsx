import React, { useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import ShopProductCard, { ShopProductSkeleton } from "./ShopProductCard";

/** Dải sản phẩm cuộn ngang có nút trái/phải. */
export default function ProductRail({ products = [], loading = false, frame, label = "Danh sách sản phẩm" }) {
    const ref = useRef(null);
    const scroll = (dir) => {
        const el = ref.current;
        if (el) el.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: "smooth" });
    };

    return (
        <div className="ks-rail">
            <button type="button" className="ks-rail-btn ks-rail-prev" onClick={() => scroll(-1)} aria-label="Xem sản phẩm trước">
                <ChevronLeft size={20} />
            </button>
            <div className="ks-rail-track" ref={ref} role="list" aria-label={label}>
                {loading
                    ? Array.from({ length: 5 }, (_, i) => <div role="listitem" key={i}><ShopProductSkeleton /></div>)
                    : products.map((p) => (
                        <div role="listitem" key={p.productId ?? p.id}><ShopProductCard product={p} frame={frame} /></div>
                    ))}
            </div>
            <button type="button" className="ks-rail-btn ks-rail-next" onClick={() => scroll(1)} aria-label="Xem sản phẩm tiếp theo">
                <ChevronRight size={20} />
            </button>
        </div>
    );
}
