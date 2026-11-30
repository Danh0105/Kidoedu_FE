import React, { useState } from "react";
import { imgUrl } from "./shopUtils";

/**
 * Các banner xếp liên tiếp và chạy ngang liên tục.
 * Danh sách được lặp thành 2 nửa giống hệt nhau, trượt -50% nên vòng lặp liền mạch.
 */
export default function BannerMarquee({ banners = [], secondsPerBanner = 6 }) {
    // Banner có ảnh lỗi (404) bị loại khỏi dải để không tạo khoảng trống
    const [broken, setBroken] = useState(() => new Set());
    const markBroken = (id) => setBroken((s) => (s.has(id) ? s : new Set(s).add(id)));
    const list = banners.filter((b) => b?.imageUrl && !broken.has(b.id));
    if (!list.length) return null;

    // Đủ dài để luôn phủ kín khung kể cả khi chỉ có 1–2 banner
    const repeat = Math.max(1, Math.ceil(6 / list.length));
    const half = Array.from({ length: repeat }, () => list).flat();
    const duration = `${half.length * secondsPerBanner}s`;

    const renderHalf = (hidden) => (
        <div className="ks-bm-half" aria-hidden={hidden || undefined}>
            {half.map((b, i) => {
                const first = !hidden && i < list.length;
                const img = (
                    <img src={imgUrl(b.imageUrl)} alt={first ? (b.content || "Chương trình khuyến mãi KIDO EDU") : ""}
                        decoding="async" draggable="false" onError={() => markBroken(b.id)} />
                );
                return (
                    <div className="ks-bm-item" key={`${b.id}-${i}`}>
                        {b.linkUrl
                            ? <a href={b.linkUrl} target="_blank" rel="noopener noreferrer" tabIndex={first ? undefined : -1}>{img}</a>
                            : img}
                    </div>
                );
            })}
        </div>
    );

    return (
        <div className="ks-bm" role="region" aria-label="Chương trình khuyến mãi">
            <div className="ks-bm-track" style={{ animationDuration: duration }}>
                {renderHalf(false)}
                {renderHalf(true)}
            </div>
        </div>
    );
}
