import { useCallback, useEffect, useRef, useState } from "react";
import { customerAddresses, customerApiError } from "../services/customerAddresses";
import { getCustomerToken } from "./useCustomerSession";

export default function useCustomerAddresses(token) {
  const request = useRef(null);
  const [state, setState] = useState(null);

  const reload = useCallback(async () => {
    if (!token || token !== getCustomerToken()) return;
    request.current?.abort();
    const controller = new AbortController();
    request.current = controller;
    setState({ token, addresses: [], loading: true, error: "" });

    try {
      const addresses = await customerAddresses.list(token, controller.signal);
      if (!controller.signal.aborted) setState({ token, addresses, loading: false, error: "" });
    } catch (error) {
      if (!controller.signal.aborted) {
        setState({
          token,
          addresses: [],
          loading: false,
          error: customerApiError(error, "Không thể tải sổ địa chỉ. Vui lòng thử lại."),
        });
      }
    }
  }, [token]);

  useEffect(() => {
    reload();
    return () => request.current?.abort();
  }, [reload]);

  const current = state?.token === token ? state : null;
  return {
    addresses: current?.addresses ?? [],
    loading: !!token && (current?.loading ?? true),
    error: current?.error ?? "",
    reload,
    token,
  };
}
