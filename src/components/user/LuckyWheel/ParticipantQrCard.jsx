import { QRCodeCanvas } from "qrcode.react";
import { useState } from "react";

export default function ParticipantQrCard({ participant }) {
    const [loading, setLoading] = useState(false);
    const [status, setStatus] = useState("");

    const sendEmail = async () => {
        setLoading(true);
        setStatus("");

        try {
            const res = await fetch(
                `${process.env.REACT_APP_API_URL}/participants/${participant.id}/send-invite`,
                { method: "POST" }
            );

            const data = await res.json();
            if (!res.ok) throw new Error(data.message);

            setStatus("Đã đưa thư vào hàng đợi.");
        } catch (err) {
            setStatus("Không thể gửi thư mời.");
        } finally {
            setLoading(false);
        }
    };

    const qrValue = `https://www.kidoedu.edu.vn/checkin?code=${encodeURIComponent(participant.qrCode)}`;

    return (
        <article className="event-card event-preview">
            <h2>{participant.fullName}</h2>
            <QRCodeCanvas title={`Mã QR của ${participant.fullName}`} value={qrValue} size={176} marginSize={4} />
            {participant.email && (
                <button className="event-button event-button-secondary" onClick={sendEmail} disabled={loading}>
                    {loading ? "Đang xử lý…" : "Gửi thư mời"}
                </button>
            )}
            {status && <p role="status" className="event-caption">{status}</p>}
        </article>
    );
}
