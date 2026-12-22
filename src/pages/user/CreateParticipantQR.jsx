import { useRef, useState } from "react";
import { Download, QrCode } from "lucide-react";
import { QRCodeCanvas } from "qrcode.react";
import EventPage from "../../components/user/LuckyWheel/EventPage";
import Logo from "../../assets/user/Logo.png";

export default function CreateParticipantQR() {
    const [fullName, setFullName] = useState("");
    const [position, setPosition] = useState("");
    const [participant, setParticipant] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const qrRef = useRef(null);

    const create = async (event) => {
        event.preventDefault();
        if (!fullName.trim() || loading) return;
        setLoading(true);
        setError("");
        setParticipant(null);

        try {
            const response = await fetch(`${process.env.REACT_APP_API_URL}/participants`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ fullName: fullName.trim(), position: position.trim() }),
            });
            const data = await response.json();
            if (!response.ok) throw new Error(data.message || "Không thể tạo mã QR.");
            setParticipant(data);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const download = () => {
        const canvas = qrRef.current;
        if (!canvas) return;
        const link = document.createElement("a");
        link.href = canvas.toDataURL("image/png");
        link.download = `qr-${participant.fullName.trim().replace(/[^\p{L}\p{N}]+/gu, "-")}.png`;
        link.click();
    };

    return (
        <EventPage title="Tạo mã QR khách mời" description="Cấp mã check-in riêng cho từng khách tham dự.">
            <div className="event-columns">
                <form className="event-card event-form" onSubmit={create}>
                    <h2>Thông tin khách mời</h2>
                    <label className="event-label">
                        Họ và tên
                        <input value={fullName} required maxLength={100} onChange={e => setFullName(e.target.value)} placeholder="Nguyễn Minh Anh" />
                    </label>
                    <label className="event-label">
                        Chức vụ <span>Không bắt buộc</span>
                        <input value={position} maxLength={200} onChange={e => setPosition(e.target.value)} placeholder="Ví dụ: Trưởng phòng" />
                    </label>
                    <button className="event-button" disabled={loading || !fullName.trim()}>
                        <QrCode size={18} aria-hidden="true" /> {loading ? "Đang tạo…" : "Tạo mã QR"}
                    </button>
                    {error && <p className="event-feedback" role="alert">{error}</p>}
                </form>
                <section className="event-card event-preview" aria-label="Mã QR check-in" aria-live="polite">
                    {participant ? (
                        <>
                            <h2>{participant.fullName}</h2>
                            <QRCodeCanvas
                                ref={qrRef}
                                title={`Mã QR check-in của ${participant.fullName}`}
                                value={`https://www.kidoedu.edu.vn/checkin?code=${encodeURIComponent(participant.qrCode)}`}
                                size={240}
                                level="H"
                                marginSize={4}
                                imageSettings={{ src: Logo, width: 42, height: 42, excavate: true }}
                            />
                            <button type="button" className="event-button event-button-secondary" onClick={download}>
                                <Download size={18} aria-hidden="true" /> Tải mã QR
                            </button>
                        </>
                    ) : (
                        <>
                            <div className="event-qr-placeholder"><QrCode size={62} aria-hidden="true" /></div>
                            <p className="event-caption">Mã QR sẽ hiển thị tại đây sau khi tạo.</p>
                        </>
                    )}
                </section>
            </div>
        </EventPage>
    );
}
