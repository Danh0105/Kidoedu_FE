import React, { useRef } from "react";
import { useLocation } from "react-router-dom";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";

export default function Invoice() {
  const location = useLocation();
  const { order, shippingAddress } = location.state || {};
  const details = order?.order ?? order;
  const items = order?.items ?? details?.items ?? [];
  const address = details?.shippingAddress ?? order?.shippingAddress ?? shippingAddress;
  const recipientName = details?.recipientName || address?.fullName || address?.full_name;
  const recipientPhone = details?.recipientPhone || address?.phoneNumber || address?.phone_number;
  const fullAddress = details?.fullAddress || (typeof address === "string"
    ? address
    : address?.fullAddress || [address?.street, address?.ward, address?.district, address?.city]
      .filter(Boolean).join(", "));
  const orderId = details?.orderId ?? details?.id ?? details?.order_id;
  const orderDate = details?.createdAt ?? details?.created_at;
  const expectedDeliveryAt = details?.expectedDeliveryAt ?? location.state?.expectedDeliveryAt;
  const invoiceFields = [
    ["Tên đơn vị hoặc cá nhân", details?.invoiceName],
    ["Mã số thuế hoặc CCCD", details?.invoiceTaxCode],
    ["Địa chỉ xuất hóa đơn", details?.invoiceAddress],
    ["Email nhận hóa đơn", details?.invoiceEmail],
    ["Người mua hàng", details?.invoiceBuyerName],
  ].filter(([, value]) => value);
  const invoiceRef = useRef(null);

  const subtotal = Number(details?.subtotal ?? order?.subtotal ?? 0);
  const discountAmount = Number(details?.discountAmount ?? order?.discountAmount ?? 0);
  const totalAmount = Number(details?.totalAmount ?? order?.totalAmount ?? 0);

  const handleDownloadPDF = () => {
    const input = invoiceRef.current;
    if (!input) return;

    html2canvas(input, { scale: 2 }).then((canvas) => {
      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF("p", "mm", "a4");
      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();

      const imgWidth = pageWidth;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;

      let heightLeft = imgHeight;
      let position = 0;

      // Trang đầu
      pdf.addImage(imgData, "PNG", 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;

      // Nếu dài hơn 1 trang thì thêm trang
      while (heightLeft > 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(imgData, "PNG", 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;
      }

      pdf.save(`invoice-${orderId ?? "noid"}.pdf`);
    });
  };

  return (
    <div className="container my-4">
      <div className="card shadow">
        <div className="card-body" ref={invoiceRef}>
          {/* Header */}
          <h1 className="text-center mb-4 fw-bold">HÓA ĐƠN BÁN HÀNG</h1>

          {/* Action Buttons (nằm ngoài phần capture cũng được, nhưng để trong cho tiện) */}
          <div className="text-end mb-3">
            <button className="btn btn-primary" onClick={handleDownloadPDF}>
              <i className="bi bi-download me-1"></i> Tải hóa đơn PDF
            </button>
          </div>

          {/* Company Info */}
          <div className="mb-4">
            <h5 className="fw-bold">Thông tin công ty</h5>
            <p><strong>Công ty:</strong> CÔNG TY TNHH KIDO EDU</p>
            <p><strong>Mã số thuế:</strong> 0319127924</p>
            <p><strong>Địa chỉ thuế:</strong> Số 1 Đường Cộng Hòa 3, Phường Phú Thọ Hòa, TP Hồ Chí Minh</p>
            <p><strong>Địa chỉ:</strong> Số 1 Đường Cộng Hòa 3, Phường Phú Thọ Hòa, TP Hồ Chí Minh</p>
            <p><strong>Người đại diện:</strong> TRẦN THỊ NGỌC CẨM</p>
            <p><strong>Ngành nghề:</strong> Đào tạo kỹ năng sống, kỹ năng mềm; Đào tạo tiếng Anh, tin học</p>
          </div>

          {/* Order Info (dùng order nếu có, không có vẫn hiển thị được) */}
          <div className="mb-4">
            <h5 className="fw-bold">Thông tin đơn hàng</h5>
            <p><strong>Mã đơn hàng:</strong> HD{orderId ?? "—"}</p>
            <p><strong>Người nhận:</strong> {recipientName || details?.user?.username || order?.user?.username || "Khách vãng lai"}</p>
            {recipientPhone && <p><strong>Số điện thoại:</strong> {recipientPhone}</p>}
            {fullAddress && <p className="text-break"><strong>Địa chỉ nhận hàng:</strong> {fullAddress}</p>}
            <p>
              <strong>Ngày:</strong>{" "}
              {new Date(orderDate ?? Date.now()).toLocaleDateString("vi-VN")}
            </p>
            {expectedDeliveryAt && (
              <p><strong>Ngày giao dự kiến:</strong> {new Date(expectedDeliveryAt).toLocaleDateString("vi-VN")}</p>
            )}
            {details?.backorderDays > 0 && (
              <p className="text-muted">Có sản phẩm tạm hết hàng, cần thêm 2–3 ngày để chuẩn bị. Hàng có thể giao sớm hơn dự kiến.</p>
            )}
          </div>

          {invoiceFields.length > 0 && (
            <section className="mb-4 text-break">
              <h5 className="fw-bold">Thông tin xuất hóa đơn VAT</h5>
              {invoiceFields.map(([label, value]) => (
                <p key={label} className="mb-2"><strong>{label}:</strong> {value}</p>
              ))}
            </section>
          )}

          {/* Items Table */}
          {order ? (
            <>
              <div className="table-responsive mb-4">
                <table className="table table-bordered table-striped align-middle">
                  <thead className="table-light text-center">
                    <tr>
                      <th>#</th>
                      <th>Sản phẩm</th>
                      <th>Số lượng</th>
                      <th>Đơn giá</th>
                      <th>Thành tiền</th>
                    </tr>
                  </thead>
                  <tbody>
                    {items.map((item, index) => {
                      const price = Number(item.pricePerUnit);
                      const qty = Number(item.quantity);
                      const total = price * qty;

                      return (
                        <tr key={index}>
                          <td className="text-center">{index + 1}</td>
                          <td>
                            <div className="d-flex flex-column justify-content-between flex-grow-1">
                              <div
                                className="fw-semibold"
                                title={item.variant?.product?.productName}
                              >
                                {item.variant?.product?.productName || "Sản phẩm"}
                              </div>
                              {item.variant && (
                                <div className="text-muted small mt-1">
                                  {item.variant.variantName
                                    ? `Phiên bản: ${item.variant.variantName}`
                                    : ""}
                                </div>
                              )}
                              <div className="d-sm-none mt-2">
                                <span className="fw-bold text-danger small">
                                  {price.toLocaleString()} ₫
                                </span>
                              </div>
                            </div>
                          </td>
                          <td className="text-center">{qty}</td>
                          <td className="text-end">{price.toLocaleString()} ₫</td>
                          <td className="text-end">{total.toLocaleString()} ₫</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Total (tính từ items, không dùng order) */}
              <div className="text-end mb-3">
                <div className="text-end mb-3">
                  <p>
                    <strong>Tạm tính:</strong>{" "}
                    {subtotal.toLocaleString()} ₫
                  </p>

                  {discountAmount > 0 && (
                    <p className="text-success">
                      <strong>Giảm giá:</strong>{" "}
                      -{discountAmount.toLocaleString()} ₫
                    </p>
                  )}

                  <h5 className="fw-bold text-danger">
                    Tổng thanh toán: {totalAmount.toLocaleString()} ₫
                  </h5>
                </div>
              </div>
            </>
          ) : (
            <p className="text-danger">Không có sản phẩm trong hóa đơn.</p>
          )}
        </div>
      </div>
    </div>
  );
}
