import React, { memo, useState, useEffect, useRef, useCallback } from "react";
import "../../components/user/csss/Carouse.css";

const API = process.env.REACT_APP_API_URL;

function Carousel({ banners = [], autoPlay = true }) {

    const [activeIndex, setActiveIndex] = useState(0);
    const intervalRef = useRef(null);

    /* ===== START AUTO SLIDE ===== */

    const startAutoSlide = useCallback(() => {

        if (intervalRef.current) {
            clearInterval(intervalRef.current);
        }

        if (!autoPlay || banners.length <= 1) return;

        intervalRef.current = setInterval(() => {
            setActiveIndex((prev) =>
                prev === banners.length - 1 ? 0 : prev + 1
            );
        }, 4000);

    }, [autoPlay, banners.length]);

    /* ===== INIT AUTO SLIDE ===== */

    useEffect(() => {

        startAutoSlide();

        return () => {
            if (intervalRef.current) clearInterval(intervalRef.current);
        };

    }, [startAutoSlide]);

    /* ===== USER CLICK ===== */

    const handleTabClick = useCallback((index) => {

        setActiveIndex(index);

        // reset autoplay
        startAutoSlide();

    }, [startAutoSlide]);

    const visibleIndex = Math.min(activeIndex, Math.max(0, banners.length - 1));

    return (
        <div className="d-flex flex-column align-items-center h-100">

            <div className="carousel-frame overflow-hidden w-100">

                <div
                    className="carousel-track d-flex"
                    style={{
                        transform: `translate3d(-${visibleIndex * 100}%,0,0)`,
                        transition: "transform 0.5s ease"
                    }}
                >

                    {banners.map((banner, index) => {

                        const imgSrc = banner?.imageUrl
                            ? (/^https?:\/\//i.test(banner.imageUrl) ? banner.imageUrl : `${API || ""}${banner.imageUrl}`)
                            : "/placeholder.png";
                        const picture = (
                            <img src={imgSrc} alt={banner.content || "Chương trình từ KIDO EDU"}
                                className="w-100 carousel-image" loading="lazy" decoding="async" />
                        );

                        return (
                            <div
                                className="carousel-slide w-100 flex-shrink-0"
                                key={banner.id}
                                aria-hidden={visibleIndex !== index}
                            >
                                {banner.linkUrl ? (
                                    <a href={banner.linkUrl} target="_blank" rel="noopener noreferrer"
                                        tabIndex={visibleIndex === index ? undefined : -1}>
                                        {picture}
                                    </a>
                                ) : picture}

                            </div>
                        );
                    })}

                </div>
            </div>

            {/* TABS */}

            {banners.length > 1 && <div className="carousel-tabs">

                {banners.map((banner, index) => (

                    <button
                        key={banner.id}
                        type="button"
                        aria-pressed={visibleIndex === index}
                        className={`carousel-tab ${visibleIndex === index ? "active" : ""
                            }`}
                        onClick={() => handleTabClick(index)}
                    >
                        {banner.content || `Chương trình ${index + 1}`}
                    </button>

                ))}

            </div>}

        </div>
    );
}

export default memo(Carousel);
