import React, { memo } from "react";
import { Link } from "react-router-dom";
import { Gift } from "lucide-react";
import { fmtVND, imgUrl, normalizeProduct, productHref, saveViewedProduct } from "./shopUtils";

function ShopProductCard({ product, frame }) {
    const p = product?.raw ? product : normalizeProduct(product);
    if (!p) return null;
    const src = imgUrl(p.image);
    const frameSrc = imgUrl(frame?.imageUrl);

    return (
        <article className="ks-card">
            <Link to={productHref(p)} className="ks-card-link" onClick={() => saveViewedProduct(p)}>
                <div className="ks-card-labels">
                    {p.isNew && <span className="ks-label ks-label-new">Mới</span>}
                    {p.isFeatured && <span className="ks-label ks-label-hot">Nổi bật</span>}
                    {(p.tags ?? []).slice(0, 2).map((t) => <span key={t} className="ks-label ks-label-tag">{t}</span>)}
                </div>
                <div className={frameSrc ? "ks-card-image ks-card-image--framed" : "ks-card-image"}>
                    {src ? (
                        <img className="ks-card-photo" src={src} alt={p.name} loading="lazy" decoding="async"
                            onError={(e) => { e.currentTarget.style.visibility = "hidden"; }} />
                    ) : <span className="ks-card-noimg">KIDO EDU</span>}
                    {frameSrc && <img className="ks-card-frame" src={frameSrc} alt="" />}
                </div>
                <h3 className="ks-card-name" title={p.name}>{p.name}</h3>
                {p.options.length > 0 && (
                    <div className="ks-card-options">
                        {p.options.slice(0, 3).map((o) => <span key={o}>{o}</span>)}
                        {p.options.length > 3 && <span>+{p.options.length - 3}</span>}
                    </div>
                )}
                <div className="ks-card-price">
                    {p.price ? <strong>{fmtVND(p.price)}</strong> : <strong>Liên hệ</strong>}
                    {p.basePrice && (
                        <div className="ks-card-oldprice">
                            <del>{fmtVND(p.basePrice)}</del>
                            <span className="ks-percent">-{p.discount}%</span>
                        </div>
                    )}
                </div>
                {p.promoName && (
                    <p className="ks-card-promo"><Gift size={13} aria-hidden="true" />{p.promoName}</p>
                )}
            </Link>
        </article>
    );
}

export function ShopProductSkeleton() {
    return (
        <div className="ks-card ks-card-skeleton" aria-hidden="true">
            <div className="ks-sk ks-sk-img" />
            <div className="ks-sk ks-sk-line" />
            <div className="ks-sk ks-sk-line ks-sk-short" />
            <div className="ks-sk ks-sk-price" />
        </div>
    );
}

export default memo(ShopProductCard);
