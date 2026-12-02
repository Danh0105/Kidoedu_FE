import { useEffect, useState } from "react";
import axios from "axios";

/** Every payment option the storefront knows. `code` is the backend method code. */
export const PAYMENT_OPTIONS = [
  {
    id: "cod",
    code: "cod",
    label: "Thanh toán khi nhận hàng (COD)",
    icon: "https://cdn-icons-png.flaticon.com/512/1041/1041872.png",
  },
  {
    id: "momo",
    code: "momo",
    label: "Thanh toán qua MoMo",
    icon: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQZcQPC-zWVyFOu9J2OGl0j2D220D49D0Z7BQ&s",
  },
  {
    id: "vnpay",
    code: "vnpay",
    label: "Thanh toán qua VNPay",
    icon: "https://stcd02206177151.cloud.edgevnpay.vn/assets/images/logo-icon/logo-primary.svg",
  },
  {
    id: "bank",
    code: "vietqr",
    label: "Thanh toán qua VietQR",
    icon: "https://play-lh.googleusercontent.com/22cJzF0otG-EmmQgILMRTWFPnx0wTCSDY9aFaAmOhHs30oNHxi63KcGwUwmbR76Msko",
  },
];

/**
 * Payment options the admin has enabled. Until the list loads (or if it fails)
 * every option is shown; the backend still rejects a disabled method.
 */
export default function usePaymentMethods() {
  const [options, setOptions] = useState(PAYMENT_OPTIONS);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    axios
      .get(`${process.env.REACT_APP_API_URL}/payment-methods`, { signal: controller.signal })
      .then(({ data }) => {
        if (!Array.isArray(data)) return;
        const enabled = new Set(data.filter((m) => m.enabled).map((m) => m.code));
        setOptions(PAYMENT_OPTIONS.filter((opt) => enabled.has(opt.code)));
      })
      .catch(() => {})
      .finally(() => {
        if (!controller.signal.aborted) setLoaded(true);
      });
    return () => controller.abort();
  }, []);

  return { options, loaded };
}
