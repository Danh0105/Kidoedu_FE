import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import ParticipantQrCard from "../../../components/user/LuckyWheel/ParticipantQrCard";
import EventPage from "../../../components/user/LuckyWheel/EventPage";

export default function ParticipantsQrPage() {
    const [participants, setParticipants] = useState(null);
    const [sendingAll, setSendingAll] = useState(false);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    useEffect(() => {
        const controller = new AbortController();
        fetch(`${process.env.REACT_APP_API_URL}/participants`, { signal: controller.signal })
            .then(async (response) => {
                if (!response.ok) throw new Error("Không thể tải danh sách khách.");
                setParticipants(await response.json());
            })
            .catch(err => {
                if (!controller.signal.aborted) setError(err.message);
            });
        return () => controller.abort();
    }, []);

    const sendAllEmails = async () => {
        if (!window.confirm("Đưa thư mời của nhóm cộng tác viên vào hàng đợi gửi?")) return;
        setSendingAll(true);
        setMessage("");
        setError("");
        try {
            const response = await fetch(`${process.env.REACT_APP_API_URL}/participants/send-invite-all-gate`, { method: "POST" });
            if (!response.ok) throw new Error("Không thể đưa thư mời vào hàng đợi.");
            const { sent } = await response.json();
            setMessage(`Đã đưa ${sent} thư mời vào hàng đợi.`);
        } catch (err) {
            setError(err.message);
        } finally {
            setSendingAll(false);
        }
    };

    return (
        <EventPage title="Thư mời sự kiện" description="Xem mã QR và gửi thư mời cho khách trong danh sách.">
            <div className="event-actions">
                <Link className="event-button event-button-secondary" to="/ImportParticipants">Nhập danh sách</Link>
                <button className="event-button" onClick={sendAllEmails} disabled={sendingAll || !participants?.length}>
                    {sendingAll ? "Đang xử lý…" : "Gửi thư nhóm cộng tác viên"}
                </button>
            </div>
            {message && <p className="event-feedback-success" role="status">{message}</p>}
            {error && <p className="event-feedback" role="alert">{error}</p>}
            <div className="event-grid">
                {participants?.map(p => <ParticipantQrCard key={p.id} participant={p} />)}
            </div>
            {!error && !participants && <p role="status">Đang tải danh sách…</p>}
            {participants?.length === 0 && <p className="event-card">Chưa có khách trong danh sách thư mời.</p>}
        </EventPage>
    );
}
