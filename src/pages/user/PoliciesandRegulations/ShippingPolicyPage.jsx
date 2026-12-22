import React from 'react';
import 'bootstrap/dist/css/bootstrap.min.css';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

// File: ShippingPolicyPage.jsx
// Hướng dẫn: Dán vào src/ShippingPolicyPage.jsx trong project React (ví dụ create-react-app)
// Import trong App.jsx: import ShippingPolicyPage from './ShippingPolicyPage';

export default function ShippingPolicyPage() {

    // Hàm xử lý tải PDF
    const handleDownloadPdf = () => {
        const input = document.getElementById('shipping-policy-content'); // ID của phần nội dung bạn muốn in ra PDF

        html2canvas(input, {
            scale: 2 // Tăng scale để chất lượng hình ảnh tốt hơn trong PDF
        })
            .then((canvas) => {
                const imgData = canvas.toDataURL('image/png');
                const pdf = new jsPDF('p', 'mm', 'a4');
                const imgWidth = 210; // Chiều rộng A4 trong mm
                const pageHeight = 297; // Chiều cao A4 trong mm
                const imgHeight = canvas.height * imgWidth / canvas.width;
                let heightLeft = imgHeight;
                let position = 0;

                pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
                heightLeft -= pageHeight;

                while (heightLeft >= 0) {
                    position = heightLeft - imgHeight;
                    pdf.addPage();
                    pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
                    heightLeft -= pageHeight;
                }
                pdf.save("chinh_sach_van_chuyen_kidoedu.pdf");
            });
    };

    return (
        <div className="min-vh-100 bg-light d-flex align-items-center">
            <div className="container py-4">
                <div className="row justify-content-center">
                    <div className="col-12 col-md-10 col-lg-8">

                        <div className="card shadow-sm border-0" id="shipping-policy-content"> {/* Thêm ID ở đây */}
                            <div className="card-body p-4">

                                <header className="d-flex align-items-center mb-3 gap-3">
                                    <div className="rounded-circle flex-shrink-0 bg-primary d-flex align-items-center justify-content-center" style={{ width: 64, height: 64 }}>
                                        <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" fill="white" className="bi bi-truck" viewBox="0 0 16 16" aria-hidden="true">
                                            <path d="M0 3.5A1.5 1.5 0 0 1 1.5 2h9A1.5 1.5 0 0 1 12 3.5V5h1.02a1.5 1.5 0 0 1 1.17.563l1.481 1.85a1.5 1.5 0 0 1 .329.938V10.5a1.5 1.5 0 0 1-1.5 1.5H14a2 2 0 1 1-4 0H5a2 2 0 1 1-3.998-.085A1.5 1.5 0 0 1 0 10.5zm1.294 7.456A2 2 0 0 1 4.732 11h5.536a2 2 0 0 1 .732-.732V3.5a.5.5 0 0 0-.5-.5h-9a.5.5 0 0 0-.5.5v7a.5.5 0 0 0 .294.456M12 10a2 2 0 0 1 1.732 1h.768a.5.5 0 0 0 .5-.5V8.35a.5.5 0 0 0-.11-.312l-1.48-1.85A.5.5 0 0 0 13.02 6H12zm-9 1a1 1 0 1 0 0 2 1 1 0 0 0 0-2m9 0a1 1 0 1 0 0 2 1 1 0 0 0 0-2" />
                                        </svg>
                                    </div>
                                    <div>
                                        <h1 className="h4 mb-0">Chính sách vận chuyển và giao nhận</h1>
                                        <p className="mb-0 text-muted small">Thông tin dễ đọc — phù hợp cho học sinh tiểu học</p>
                                    </div>
                                </header>

                                {/* Thời hạn và giới hạn vị trí giao hàng */}
                                <section className="mb-3">
                                    <h2 className="h6">1. Thời hạn và khu vực giao hàng</h2>
                                    <p className="mb-1">Kidoedu.edu.vn hỗ trợ giao hàng tận nơi trên toàn quốc.</p>

                                    <div className="bg-white border rounded-3 p-3">
                                        <p className="mb-1"><strong>Nội thành TP.HCM:</strong> giao trong <strong>2–3 ngày làm việc</strong> kể từ khi nhận đơn.</p>
                                        <p className="mb-0"><strong>Ngoại thành / các tỉnh:</strong> giao trong <strong>5–7 ngày làm việc</strong> kể từ khi nhận đơn.</p>
                                    </div>

                                    <div className="alert alert-info mt-3" role="alert">
                                        Trong một vài trường hợp bất khả kháng, giao hàng có thể chậm hơn vài ngày. Ví dụ:
                                        <ul className="mb-0 mt-2">
                                            <li>Không liên lạc được với khách hàng qua điện thoại.</li>
                                            <li>Địa chỉ giao hàng không chính xác hoặc khó tìm.</li>
                                            <li>Lượng đơn tăng đột biến khiến xử lý chậm.</li>
                                            <li>Đối tác cung ứng hoặc vận chuyển chậm hơn dự kiến.</li>
                                        </ul>
                                    </div>
                                </section>

                                {/* Phí vận chuyển */}
                                <section className="mb-3">
                                    <h2 className="h6">2. Phí vận chuyển</h2>
                                    <p>Phí vận chuyển do đơn vị vận chuyển tính và sẽ được thông báo khi nhân viên Kidoedu.edu.vn xác nhận đơn hàng với bạn.</p>

                                    <p className="mb-0">Với khách mua số lượng lớn hoặc khách sỉ, chúng tôi sẽ dùng dịch vụ vận chuyển theo biểu phí của bên vận chuyển hoặc theo thỏa thuận hợp đồng.</p>
                                </section>

                                {/* Chứng từ và đóng gói */}
                                <section className="mb-3">
                                    <h2 className="h6">3. Đóng gói &amp; chứng từ</h2>
                                    <p className="mb-1">Mọi đơn hàng đều được đóng gói và niêm phong cẩn thận trước khi vận chuyển.</p>

                                    <div className="border rounded-3 p-3 bg-white">
                                        <p className="mb-1"><strong>Thông tin trên bao bì:</strong></p>
                                        <ul>
                                            <li>Tên người nhận, số điện thoại, địa chỉ nhận hàng.</li>
                                            <li>Mã vận đơn của đơn hàng.</li>
                                        </ul>
                                        <p className="mb-0">Kidoedu.edu.vn cung cấp hóa đơn tài chính hoặc phiếu xuất kho hợp lệ (nếu có) trong bưu kiện.</p>
                                    </div>

                                    <p className="small text-muted mt-2">Đơn vị vận chuyển có trách nhiệm cung cấp chứng từ khi khách hàng hoặc cơ quan quản lý yêu cầu.</p>
                                </section>

                                {/* Hư hỏng hàng */}
                                <section className="mb-3">
                                    <h2 className="h6">4. Trường hợp hàng bị hư hỏng</h2>
                                    <p>Nếu hàng bị hư hỏng trong quá trình vận chuyển — dù do chúng tôi hay bên thứ ba — Kidoedu.edu.vn sẽ chịu trách nhiệm xử lý cho khách hàng.</p>

                                    <ul>
                                        <li>Bạn có quyền từ chối nhận hàng và yêu cầu đổi trả hoàn phí theo chính sách đổi trả.</li>
                                        <li>Chúng tôi sẽ làm việc với đối tác vận chuyển để giải quyết bồi thường theo thỏa thuận hợp tác.</li>
                                    </ul>
                                </section>

                                {/* Lưu ý về chậm trễ */}
                                <section className="mb-3">
                                    <h2 className="h6">Lưu ý</h2>
                                    <p>Nếu có chậm trễ, chúng tôi sẽ thông báo kịp thời. Khách hàng có thể chọn <strong>Hủy đơn</strong> hoặc <strong>tiếp tục chờ</strong> hàng.</p>
                                </section>

                                <hr />

                                <footer className="d-flex flex-column flex-sm-row justify-content-between align-items-center gap-2">
                                    <div>
                                        <small className="text-muted">Cần giúp đỡ? Liên hệ: <strong>support@kidoedu.edu.vn</strong></small>
                                    </div>
                                    {/* Nút Tải PDF ở đây */}
                                    <div>
                                        <button className="btn btn-primary btn-sm" onClick={handleDownloadPdf}>
                                            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" className="bi bi-file-earmark-arrow-down-fill me-2" viewBox="0 0 16 16">
                                                <path d="M9.293 0H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V4.707A1 1 0 0 0 13.707 4L10 .293A1 1 0 0 0 9.293 0zM9.5 3.5v-2l3 3h-2a1 1 0 0 1-1-1zm-1 4v3.793l1.146-1.147a.5.5 0 0 1 .708.708l-2 2a.5.5 0 0 1-.708 0l-2-2a.5.5 0 0 1 .708-.708L7.5 11.293V7.5a.5.5 0 0 1 1 0z" />
                                            </svg>
                                            Tải PDF
                                        </button>
                                    </div>
                                </footer>

                            </div>
                        </div>

                        <div className="text-center text-muted small mt-3">Giao diện thân thiện, chữ to, màu sắc nhẹ — phù hợp cho học sinh tiểu học.</div>

                    </div>
                </div>
            </div>

            <style>{`\n        .card-body h2 { font-weight:700; }\n        ul { margin-left: 1rem; }\n      `}</style>
        </div>
    );
}