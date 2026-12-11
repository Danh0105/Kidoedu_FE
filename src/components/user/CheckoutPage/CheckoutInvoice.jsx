import { useEffect, useId, useRef, useState } from "react";
import axios from "axios";
import { customerAuthorization } from "../../../services/customerAddresses";

const apiUrl = process.env.REACT_APP_API_URL;
const emptyDraft = {
  buyerType: "company",
  taxCode: "",
  name: "",
  address: "",
  email: "",
  buyerName: "",
};

const normalizeTaxCode = (value) => value.replace(/[\s.]/g, "");
const validTaxCode = (value, isCompany) =>
  /^\d{10}(?:-\d{3})?$/.test(value) || (!isCompany && /^\d{12}$/.test(value));

function taxCodeError(isCompany) {
  return isCompany
    ? "Mã số thuế phải có 10 chữ số hoặc có dạng 10 số-3 số."
    : "Nhập mã số thuế 10 số, 10 số-3 số hoặc số CCCD 12 số.";
}

export function useCheckoutInvoice(token) {
  const [enabled, setEnabled] = useState(false);
  const [saved, setSaved] = useState(null);
  const [selection, setSelection] = useState(null);
  const [draft, setDraft] = useState(emptyDraft);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!enabled || !token) return;
    const controller = new AbortController();

    axios.get(apiUrl + "/me/tax-information", {
      ...customerAuthorization(token),
      signal: controller.signal,
      timeout: 10000,
    }).then(({ data }) => {
      if (!Array.isArray(data)) throw new Error("Danh sách thông tin hóa đơn không hợp lệ.");
      if (!controller.signal.aborted) setSaved({ token, entries: data });
    }).catch(() => {
      if (!controller.signal.aborted) setSaved({ token, entries: [], failed: true });
    });

    return () => controller.abort();
  }, [enabled, token]);

  const accountRecords = token && saved?.token === token ? saved : null;
  const entries = accountRecords?.entries ?? [];
  const loading = Boolean(enabled && token && !accountRecords);
  const requestedId = selection && selection.token === token
    ? selection.id
    : (entries.find((entry) => entry.isDefault) ?? entries[0])?.id ?? null;
  const selectedId = entries.find((entry) => entry.id === requestedId)?.id ?? null;

  function toggle(checked) {
    if (!checked) setSaved(null);
    setEnabled(checked);
    setError("");
  }

  function select(id) {
    setSelection({ token, id });
    setError("");
  }

  function updateDraft(update) {
    setDraft(update);
    setError("");
  }

  function buildPayload() {
    if (!enabled) return undefined;
    if (loading) throw new Error("Vui lòng đợi tải thông tin hóa đơn.");
    if (selectedId !== null) return { taxInformationId: selectedId };

    const { buyerType } = draft;
    const isCompany = buyerType === "company";
    const taxCode = normalizeTaxCode(draft.taxCode);
    const name = draft.name.trim();
    const address = draft.address.trim();
    const email = draft.email.trim();
    const buyerName = draft.buyerName.trim();

    if (isCompany && !taxCode) throw new Error("Vui lòng nhập mã số thuế công ty.");
    if (taxCode && !validTaxCode(taxCode, isCompany)) throw new Error(taxCodeError(isCompany));
    if (!name) throw new Error(isCompany ? "Vui lòng nhập tên công ty." : "Vui lòng nhập họ tên.");
    if (!address) throw new Error("Vui lòng nhập địa chỉ xuất hóa đơn.");
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      throw new Error("Email nhận hóa đơn không hợp lệ.");
    }

    return {
      buyerType,
      name,
      address,
      ...(taxCode && { taxCode }),
      ...(email && { email }),
      ...(isCompany && buyerName && { buyerName }),
    };
  }

  return {
    enabled, toggle, entries, loading, loadFailed: accountRecords?.failed, selectedId,
    select, draft, updateDraft, error, setError, buildPayload,
  };
}

function InvoiceFields({ draft, updateDraft }) {
  const id = useId();
  const request = useRef(null);
  const [lookingUp, setLookingUp] = useState(false);
  const [lookupMessage, setLookupMessage] = useState("");
  const isCompany = draft.buyerType === "company";

  useEffect(() => () => request.current?.abort(), []);

  function change(event) {
    const { name, value } = event.target;
    if (name === "buyerType" || name === "taxCode") {
      request.current?.abort();
      request.current = null;
      setLookingUp(false);
      setLookupMessage("");
    }
    updateDraft((current) => ({ ...current, [name]: value }));
  }

  async function lookup() {
    if (request.current) return;
    const taxCode = normalizeTaxCode(draft.taxCode);
    if (!validTaxCode(taxCode, isCompany)) {
      setLookupMessage(taxCode ? taxCodeError(isCompany) : "Nhập mã số thuế để tra cứu.");
      return;
    }

    const controller = new AbortController();
    request.current = controller;
    setLookingUp(true);
    setLookupMessage("");

    try {
      const { data } = await axios.get(apiUrl + "/tax-lookup/" + encodeURIComponent(taxCode), {
        signal: controller.signal,
        timeout: 12000,
      });
      if (controller.signal.aborted) return;

      if (!data.found) {
        setLookupMessage("Không tìm thấy thông tin. Bạn có thể nhập thủ công.");
        return;
      }

      updateDraft((current) => ({
        ...current,
        name: current.name === draft.name ? data.name || current.name : current.name,
        address: current.address === draft.address ? data.address || current.address : current.address,
      }));
      setLookupMessage("Đã tìm thấy thông tin. Vui lòng kiểm tra tên và địa chỉ.");
    } catch (error) {
      if (controller.signal.aborted) return;
      setLookupMessage(error.response?.status === 429
        ? "Bạn đã tra cứu quá nhiều lần. Vui lòng thử lại sau hoặc nhập thủ công."
        : "Chưa thể tra cứu mã số thuế. Bạn có thể thử lại hoặc nhập thủ công.");
    } finally {
      if (request.current === controller) {
        request.current = null;
        setLookingUp(false);
      }
    }
  }

  const fields = [
    { name: "name", label: isCompany ? "Tên công ty" : "Họ tên", required: true },
    { name: "address", label: "Địa chỉ xuất hóa đơn", required: true },
    { name: "email", label: "Email nhận hóa đơn (tùy chọn)", type: "email" },
    ...(isCompany ? [{ name: "buyerName", label: "Người mua hàng (tùy chọn)" }] : []),
  ];

  return (
    <div className="row g-3">
      <div className="col-12 col-md-6">
        <label className="form-label" htmlFor={id + "-type"}>Đối tượng xuất hóa đơn</label>
        <select className="form-select" id={id + "-type"} name="buyerType" value={draft.buyerType} onChange={change}>
          <option value="company">Công ty</option>
          <option value="individual">Cá nhân</option>
        </select>
      </div>
      <div className="col-12 col-md-6">
        <label className="form-label" htmlFor={id + "-tax"}>
          {isCompany ? "Mã số thuế *" : "Mã số thuế hoặc CCCD (tùy chọn)"}
        </label>
        <div className="input-group">
          <input className="form-control" id={id + "-tax"} name="taxCode"
            value={draft.taxCode} onChange={change} required={isCompany}
            aria-describedby={id + "-lookup"} />
          <button type="button" className="btn btn-outline-secondary" disabled={lookingUp} onClick={lookup}>
            Tra cứu
          </button>
        </div>
        <div className="form-text" id={id + "-lookup"} role="status">
          {lookingUp ? "Đang tra cứu…" : lookupMessage}
        </div>
      </div>
      {fields.map(({ name, label, required, type = "text" }) => (
        <div className="col-12 col-md-6" key={name}>
          <label className="form-label" htmlFor={id + "-" + name}>{label}{required && " *"}</label>
          <input className="form-control" id={id + "-" + name} type={type}
            name={name} value={draft[name]} onChange={change} required={required} />
        </div>
      ))}
    </div>
  );
}

export default function CheckoutInvoice({ invoice }) {
  const id = useId();
  const errorRef = useRef(null);

  useEffect(() => {
    errorRef.current?.focus();
  }, [invoice.error]);

  return (
    <section className="container bg-white rounded-3 shadow-sm my-3 p-3" aria-labelledby={id}>
      <label className="d-flex align-items-center gap-2 fw-bold" id={id}>
        <input className="form-check-input mt-0" type="checkbox"
          checked={invoice.enabled} onChange={(event) => invoice.toggle(event.target.checked)} />
        Xuất hóa đơn VAT
      </label>
      {invoice.enabled && (
        <div className="mt-3">
          {invoice.loading ? (
            <p className="text-muted mb-0" role="status">Đang tải thông tin hóa đơn đã lưu…</p>
          ) : (
            <>
              {invoice.loadFailed && (
                <p className="text-muted" role="status">
                  Không tải được thông tin hóa đơn đã lưu. Bạn có thể nhập thông tin mới.
                </p>
              )}
              {invoice.entries.length > 0 && (
                <fieldset className="mb-3">
                  <legend className="visually-hidden">Chọn thông tin xuất hóa đơn</legend>
                  {invoice.entries.map((entry) => (
                    <label className="d-flex align-items-start gap-2 border rounded p-2 mb-2" key={entry.id}>
                      <input className="form-check-input flex-shrink-0" type="radio" name={id}
                        checked={invoice.selectedId === entry.id} onChange={() => invoice.select(entry.id)} />
                      <span className="text-break">
                        <span className="fw-semibold">{entry.name}</span>
                        {entry.isDefault && <span className="small text-muted ms-2">(Mặc định)</span>}
                        {entry.taxCode && <span className="small d-block">{entry.taxCode}</span>}
                        <span className="small d-block">{entry.address}</span>
                        {entry.email && <span className="small d-block">{entry.email}</span>}
                      </span>
                    </label>
                  ))}
                  <label className="d-flex align-items-center gap-2">
                    <input className="form-check-input mt-0" type="radio" name={id}
                      checked={invoice.selectedId === null} onChange={() => invoice.select(null)} />
                    Nhập thông tin mới
                  </label>
                </fieldset>
              )}
              {invoice.selectedId === null && (
                <InvoiceFields draft={invoice.draft} updateDraft={invoice.updateDraft} />
              )}
            </>
          )}
          {invoice.error && (
            <div className="text-danger small mt-2" role="alert" ref={errorRef} tabIndex={-1}>
              {invoice.error}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
