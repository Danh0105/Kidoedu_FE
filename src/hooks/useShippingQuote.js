import { useEffect, useState } from "react";
import axios from "axios";

/** Phí ship, ngày giao dự kiến và số ngày hẹn thêm khi hết hàng. null = chưa có địa chỉ hoặc chưa hỏi được. */
export default function useShippingQuote(products, address) {
  const [quote, setQuote] = useState(null);

  const items = products
    .map((p) => ({ variantId: p?.variant?.variantId ?? p?.variantId, quantity: p?.quantity }))
    .filter((item) => item.variantId && item.quantity);
  const body = items.length && address?.ward && address?.district && address?.city
    ? JSON.stringify({
      items,
      address: {
        full_name: address.full_name,
        phone_number: address.phone_number,
        street: address.street,
        ward: address.ward,
        district: address.district,
        city: address.city,
      },
    })
    : null;

  useEffect(() => {
    setQuote(null);
    if (!body) return undefined;
    const controller = new AbortController();
    axios
      .post(`${process.env.REACT_APP_API_URL}/shipping/quote`, JSON.parse(body), { signal: controller.signal })
      .then((res) => setQuote(res.data))
      .catch(() => { }); // không báo được thì vẫn đặt hàng bình thường
    return () => controller.abort();
  }, [body]);

  return quote;
}
