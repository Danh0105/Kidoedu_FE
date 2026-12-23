import React, { useEffect, useRef } from "react";

/** Điểm mốc cuối danh sách: gọi onReach khi khách lướt gần tới. Chỉ render khi còn trang và không đang tải. */
export default function ScrollLoader({ onReach }) {
    const mark = useRef(null);
    const reach = useRef(onReach);
    reach.current = onReach;
    useEffect(() => {
        // Tải trước khoảng một màn hình để khách không phải chờ
        const observer = new IntersectionObserver(([entry]) => entry.isIntersecting && reach.current(), { rootMargin: "0px 0px 800px" });
        observer.observe(mark.current);
        return () => observer.disconnect();
    }, []);
    return <div ref={mark} aria-hidden="true" style={{ height: 1 }} />;
}
