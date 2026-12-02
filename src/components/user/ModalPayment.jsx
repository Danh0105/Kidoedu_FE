import { useEffect, useState } from "react";
import { PAYMENT_OPTIONS } from "../../hooks/usePaymentMethods";

export default function ModalPayment({ show, onClose, onConfirm, options = PAYMENT_OPTIONS, value }) {
  const [paymentMethod, setPaymentMethod] = useState(value ?? "cod");

  useEffect(() => {
    if (show) setPaymentMethod(value ?? options[0]?.id ?? "cod");
  }, [show, value, options]);

  if (!show) return null;

  const handleConfirm = () => {
    onConfirm(paymentMethod);
    onClose();
  };

  return (
    <div
      className="modal d-block"
      tabIndex="-1"
      role="dialog"
      style={{ backgroundColor: "rgba(0,0,0,0.5)" }}
      onClick={onClose}
    >
      <div
        className="modal-dialog modal-md"
        role="document"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-content rounded-3 shadow">
          <div className="modal-header">
            <h5 className="modal-title fw-bold">Chọn phương thức thanh toán</h5>
            <button type="button" className="btn-close" onClick={onClose}></button>
          </div>

          <div className="modal-body">
            <div className="row g-3">
              {options.length === 0 && (
                <div className="col-12 text-muted">Hiện chưa có phương thức thanh toán khả dụng.</div>
              )}
              {options.map((opt) => (
                <div className="col-12" key={opt.id}>
                  <div
                    className={`card p-2 d-flex flex-row align-items-center cursor-pointer ${paymentMethod === opt.id
                      ? "border-primary shadow-sm"
                      : "border-light"
                      }`}
                    style={{ cursor: "pointer" }}
                    onClick={() => setPaymentMethod(opt.id)}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      value={opt.id}
                      checked={paymentMethod === opt.id}
                      onChange={() => setPaymentMethod(opt.id)}
                      className="d-none"
                    />
                    <img
                      src={opt.icon}
                      alt={opt.label}
                      style={{ width: "36px", height: "36px", marginRight: "12px" }}
                    />
                    <span className="fw-semibold">{opt.label}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Hủy
            </button>
            <button
              type="button"
              className="btn btn-primary"
              disabled={!options.some((opt) => opt.id === paymentMethod)}
              onClick={handleConfirm}
            >
              Xác nhận
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
