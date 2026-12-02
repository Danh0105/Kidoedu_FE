import React, { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { customerAddresses, customerApiError } from "../../services/customerAddresses";
import CustomerAddressForm from "./CustomerAddressForm";

export function AddressDialog({ title, children, onClose }) {
  const dialog = useRef(null);
  const titleId = useId();

  useEffect(() => {
    const element = dialog.current;
    element.showModal();
    return () => element.close();
  }, []);

  return createPortal(
    <dialog ref={dialog} className="border-0 rounded-3 shadow p-0"
      style={{ width: "min(720px, calc(100% - 2rem))" }} aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}>
      <div className="p-3 d-flex align-items-center justify-content-between gap-3 border-bottom">
        <h2 id={titleId} className="h5 mb-0">{title}</h2>
        <button type="button" className="btn-close" aria-label="Đóng" onClick={onClose} />
      </div>
      <div className="p-3">{children}</div>
    </dialog>,
    document.body
  );
}

export default function CustomerAddressBook({ book, onSelect, selectedId }) {
  const { addresses, loading, error, reload, token } = book;
  const [editor, setEditor] = useState(null);
  const [actionError, setActionError] = useState("");
  const [busy, setBusy] = useState(false);
  const requestInProgress = useRef(false);

  function openEditor(address) {
    setActionError("");
    setEditor({ address });
  }

  function closeEditor() {
    if (requestInProgress.current) return;
    setEditor(null);
    setActionError("");
  }

  async function mutate(action, fallback) {
    if (requestInProgress.current) return;
    requestInProgress.current = true;
    setBusy(true);
    setActionError("");
    try {
      await action();
      setEditor(null);
      await reload();
    } catch (error) {
      setActionError(customerApiError(error, fallback));
    } finally {
      requestInProgress.current = false;
      setBusy(false);
    }
  }

  const editorTitle = editor?.address ? "Sửa địa chỉ" : "Thêm địa chỉ";
  const form = editor && (
    <CustomerAddressForm address={editor.address} busy={busy} error={actionError}
      onCancel={closeEditor} onSave={(payload) => {
        const id = editor.address?.id;
        mutate(() => id ? customerAddresses.update(token, id, payload) : customerAddresses.create(token, payload),
          "Không thể lưu địa chỉ. Vui lòng thử lại.");
      }} />
  );

  if (editor && onSelect) {
    return <><h3 className="h6 mb-3">{editorTitle}</h3>{form}</>;
  }

  return (
    <>
      {loading && <div className="text-muted" role="status">Đang tải sổ địa chỉ…</div>}
      {error && (
        <div className="alert alert-danger" role="alert">
          {error}{" "}
          <button type="button" className="btn btn-link p-0" onClick={reload}>Thử lại</button>
        </div>
      )}
      {!loading && !error && (
        <>
          {!editor && actionError && (
            <div className="alert alert-danger" role="alert">
              {actionError}{" "}
              <button type="button" className="btn btn-link p-0" onClick={() => { setActionError(""); reload(); }}>
                Tải lại danh sách
              </button>
            </div>
          )}
          <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
            {addresses.length === 0 && <span className="text-muted">Bạn chưa có địa chỉ nhận hàng.</span>}
            <button type="button" className="btn btn-success ms-auto" disabled={busy}
              onClick={() => openEditor(null)}>Thêm địa chỉ</button>
          </div>
          <div className="d-grid gap-3">
            {addresses.map((address) => (
              <article key={address.id} className={`card ${selectedId === address.id ? "border-success" : ""}`}>
                <div className="card-body">
                  <div className="d-flex flex-wrap align-items-center gap-2 mb-1">
                    {address.label && <span className="fw-semibold">{address.label}</span>}
                    {address.isDefault && <span className="badge bg-success">Mặc định</span>}
                    {selectedId === address.id && <span className="badge bg-secondary">Đang chọn</span>}
                  </div>
                  <div className="fw-semibold">{address.fullName} · {address.phoneNumber}</div>
                  <p className="text-muted mb-3">{[address.street, address.ward, address.district, address.city].join(", ")}</p>
                  <div className="d-flex flex-wrap gap-2">
                    {onSelect && <button type="button" className="btn btn-sm btn-success" disabled={busy}
                      onClick={() => onSelect(address.id)}>Dùng địa chỉ này</button>}
                    <button type="button" className="btn btn-sm btn-outline-primary" disabled={busy}
                      onClick={() => openEditor(address)}>Sửa</button>
                    {!address.isDefault && (
                      <button type="button" className="btn btn-sm btn-outline-success" disabled={busy}
                        onClick={() => mutate(() => customerAddresses.setDefault(token, address.id),
                          "Không thể đặt địa chỉ mặc định.")}>Đặt làm mặc định</button>
                    )}
                    <button type="button" className="btn btn-sm btn-outline-danger" disabled={busy}
                      onClick={() => {
                        if (window.confirm("Bạn có muốn xoá địa chỉ này?")) {
                          mutate(() => customerAddresses.remove(token, address.id), "Không thể xoá địa chỉ.");
                        }
                      }}>Xoá</button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </>
      )}
      {editor && <AddressDialog title={editorTitle} onClose={closeEditor}>{form}</AddressDialog>}
    </>
  );
}
