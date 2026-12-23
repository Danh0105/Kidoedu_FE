import React, { useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Gift, Minus, PackageCheck, Phone, Plus, ShieldCheck, ShoppingCart, Truck, RotateCcw } from "lucide-react";
import { CartContext } from "../../../hooks/CartContext";
import { addToCartHelper } from "../../../utils/addToCartHelper";
import { makeCheckoutProduct } from "../../../utils/productBuyHelper";
import { fmtVND, HOTLINE, HOTLINE_TEL, variantPrices, variantStock } from "./shopUtils";
import { matchVariant, optionGroups, selectionOf } from "./variantOptions";

/** Khung mua hàng bên phải trang chi tiết. */
export default function BuyBox({ product, onVariantChange }) {
    const navigate = useNavigate();
    const { setCartCount, setSelectedProducts, addToCartContext } = useContext(CartContext);
    const variants = product?.variants ?? [];
    const [variantId, setVariantId] = useState(null);
    const [quantity, setQuantity] = useState(1);

    const variant = variants.find((v) => v.variantId === variantId) ?? variants[0] ?? null;
    const groups = optionGroups(variants);
    const selection = selectionOf(variant);

    useEffect(() => {
        setVariantId(null);
        setQuantity(1);
        if (variants[0]) onVariantChange?.(variants[0]);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [product?.productId]);

    const { base, final } = variantPrices(variant);
    const discount = base && final && base > final ? Math.round(((base - final) / base) * 100) : 0;
    const stock = variantStock(variant);
    const backorder = stock != null && stock < quantity; // hết hàng vẫn đặt được, hẹn giao thêm 2–3 ngày
    const promotions = (product?.promotionApplicabilities ?? []).map((a) => a?.promotion).filter(Boolean);

    const choose = (v) => { setVariantId(v.variantId); onVariantChange?.(v); };

    const addToCart = () => addToCartHelper({
        product, variant, quantity, displayPrice: final, setCartCount, addToCartContext,
    });

    const buyNow = () => {
        setSelectedProducts([makeCheckoutProduct({ product, variant, quantity })]);
        navigate("/checkout");
    };

    return (
        <div className="ks-buybox">
            {variants.length > 1 && (
                <div className="ks-options">
                    {groups ? groups.map((g) => (
                        <div key={g.id} className={`ks-option-row${g.isColor ? " is-color" : ""}`} role="radiogroup" aria-label={g.name}>
                            {g.options.map((o) => {
                                const checked = selection[g.id] === o.id;
                                const match = matchVariant(variants, selection, g.id, o.id);
                                return (
                                    <button key={o.id} type="button" role="radio" aria-checked={checked}
                                        className={match.exact ? undefined : "is-unavailable"} onClick={() => choose(match.variant)}>
                                        {g.isColor && o.color && <span className="ks-option-dot" style={{ background: o.color }} aria-hidden="true" />}
                                        {o.label}
                                    </button>
                                );
                            })}
                        </div>
                    )) : (
                        <div className="ks-option-row" role="radiogroup" aria-label="Phiên bản">
                            {variants.map((v) => (
                                <button key={v.variantId} type="button" role="radio" aria-checked={v.variantId === variant?.variantId}
                                    onClick={() => choose(v)}>
                                    {v.variantName || v.sku}
                                </button>
                            ))}
                        </div>
                    )}
                </div>
            )}

            <div className="ks-pricebox">
                <div className="ks-pricebox-row">
                    <strong className="ks-price-now">{final ? fmtVND(final * 1) : "Liên hệ"}</strong>
                    {discount > 0 && <>
                        <del>{fmtVND(base)}</del>
                        <span className="ks-percent">-{discount}%</span>
                    </>}
                </div>
                {variants.length === 1 && variant?.variantName && <p className="ks-pricebox-note">Phiên bản: {variant.variantName}</p>}
                {Boolean(final) && stock != null && (
                    <p className={`ks-stock${backorder ? " is-backorder" : ""}`}>
                        <PackageCheck size={15} aria-hidden="true" />
                        <span>{backorder
                            ? `${stock > 0 ? `Còn ${stock} sản phẩm, phần còn lại` : "Tạm hết hàng,"} cần thêm 2–3 ngày để chuẩn bị. Hàng có thể giao sớm hơn dự kiến.`
                            : `Còn hàng (${stock} sản phẩm)`}</span>
                    </p>
                )}
            </div>

            {promotions.length > 0 && (
                <div className="ks-promobox">
                    <p className="ks-promobox-head"><Gift size={18} aria-hidden="true" /> Khuyến mãi</p>
                    <ol>
                        {promotions.map((p, i) => (
                            <li key={p.id ?? i}><span className="ks-promobox-num">{i + 1}</span>
                                <div><strong>{p.name}</strong>{p.description && <p>{p.description}</p>}</div>
                            </li>
                        ))}
                    </ol>
                </div>
            )}

            {final ? (
                <>
                    <div className="ks-qty-row">
                        <span className="ks-buy-label">Số lượng</span>
                        <div className="ks-qty">
                            <button type="button" onClick={() => setQuantity((n) => Math.max(1, n - 1))} aria-label="Giảm số lượng" disabled={quantity <= 1}><Minus size={16} /></button>
                            <input type="number" min={1} max={999} value={quantity} aria-label="Số lượng"
                                onChange={(e) => setQuantity(Math.max(1, Math.min(999, Number(e.target.value) || 1)))} />
                            <button type="button" onClick={() => setQuantity((n) => Math.min(999, n + 1))} aria-label="Tăng số lượng"><Plus size={16} /></button>
                        </div>
                    </div>

                    <div className="ks-buy-actions">
                        <button type="button" className="ks-buy-now" onClick={buyNow} disabled={!variant}>
                            <strong>MUA NGAY</strong>
                            <span>Giao tận nơi hoặc nhận tại cửa hàng</span>
                        </button>
                        <div className="ks-buy-secondary">
                            <button type="button" className="ks-add-cart" onClick={addToCart} disabled={!variant}>
                                <ShoppingCart size={18} aria-hidden="true" /> Thêm vào giỏ
                            </button>
                            <a className="ks-call" href={HOTLINE_TEL}>
                                <Phone size={18} aria-hidden="true" /><span><strong>Gọi tư vấn</strong>{HOTLINE}</span>
                            </a>
                        </div>
                    </div>
                </>
            ) : (
                <div className="ks-buy-actions">
                    <a className="ks-buy-now" href={HOTLINE_TEL}>
                        <strong>LIÊN HỆ ĐẶT HÀNG</strong>
                        <span>{HOTLINE}</span>
                    </a>
                    <a className="ks-add-cart" href="https://zalo.me/0789636979" target="_blank" rel="noreferrer">
                        Chat Zalo
                    </a>
                </div>
            )}

            <ul className="ks-commit">
                <li><ShieldCheck size={18} aria-hidden="true" /> Hàng chính hãng, bảo hành theo nhà sản xuất</li>
                <li><Truck size={18} aria-hidden="true" /> Giao hàng toàn quốc</li>
                <li><RotateCcw size={18} aria-hidden="true" /> Hỗ trợ đổi trả theo chính sách</li>
            </ul>
        </div>
    );
}
