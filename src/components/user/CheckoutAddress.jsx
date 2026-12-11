import React from "react";
import ModalInfo from "./ModalInfo";
import { openPhoneAuth } from "./PhoneAuthModal";

export default function CheckoutAddress({ shipping, showModal, onOpen, onClose, onSelect, shippingOnly = false }) {
  const { customer, shippingInfo, addressBook, selectAddress } = shipping;
  const address = shippingInfo?.address;

  return (
    <section className="container my-3 bg-white custom-border-top p-3 rounded-3 shadow-sm">
      <div className="mb-2 d-flex align-items-center">
        <i className="bi bi-geo-alt-fill text-danger me-2" aria-hidden="true" />
        <span className="fw-bold text-danger">Địa Chỉ Nhận Hàng</span>
      </div>
      {!customer && (
        <button type="button" className="btn btn-link p-0 mb-2 small text-start"
          aria-haspopup="dialog" onClick={openPhoneAuth}>
          Đăng nhập bằng số điện thoại để dùng sổ địa chỉ
        </button>
      )}
      {addressBook?.loading ? (
        <span className="text-muted" role="status">Đang tải địa chỉ nhận hàng…</span>
      ) : addressBook?.error ? (
        <div className="alert alert-danger mb-0" role="alert">
          {addressBook.error}{" "}
          <button type="button" className="btn btn-link p-0" onClick={addressBook.reload}>Thử lại</button>
        </div>
      ) : (
        <div className="d-flex flex-wrap justify-content-between align-items-start gap-2">
          {address ? (
            <div className="me-0 me-md-3">
              <div className="fw-bold mb-2 text-wrap">
                {address.full_name} - {!addressBook && "(+84) "}{address.phone_number}
              </div>
              <div>{[address.street, address.ward, address.district, address.city].join(", ")}</div>
              {!shippingOnly && shippingInfo.companyName && (
                <div className="mt-2 small">
                  <strong>Tên công ty:</strong> {shippingInfo.companyName} |{" "}
                  <strong>Email:</strong> {shippingInfo.businessEmail} |{" "}
                  <strong>MST:</strong> {shippingInfo.taxId}
                </div>
              )}
            </div>
          ) : <span className="text-muted">Chưa có địa chỉ nhận hàng</span>}
          <div className="ms-auto d-flex align-items-center gap-2">
            {address?.is_default && (
              <span className="badge bg-light text-danger border border-danger">Mặc định</span>
            )}
            <button type="button" className="btn btn-link text-decoration-none p-0" onClick={onOpen}>
              {address ? "Thay đổi" : "Thêm ngay"}
            </button>
          </div>
        </div>
      )}
      {showModal && (
        <ModalInfo key={addressBook?.token ?? "guest"} shippingOnly={shippingOnly}
          addressBook={addressBook} selectedId={shippingInfo?.customerAddressId} onClose={onClose}
          onUpdate={(value) => {
            const selected = selectAddress(value);
            if (selected) onSelect(selected);
          }} />
      )}
    </section>
  );
}
