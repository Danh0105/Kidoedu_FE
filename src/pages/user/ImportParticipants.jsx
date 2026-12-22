import { useState } from "react";
import { Upload } from "lucide-react";
import EventPage from "../../components/user/LuckyWheel/EventPage";

export default function ImportParticipants() {
    const [file, setFile] = useState(null);
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState(null);
    const [error, setError] = useState("");

    const handleUpload = async (event) => {
        event.preventDefault();
        if (!file) {
            setError("Vui lòng chọn file Excel");
            return;
        }

        setLoading(true);
        setError("");
        setResult(null);

        try {
            const formData = new FormData();
            formData.append("file", file);

            const res = await fetch(
                `${process.env.REACT_APP_API_URL}/participants/import-file`,
                {
                    method: "POST",
                    body: formData,
                }
            );

            if (!res.ok) {
                const err = await res.json();
                throw new Error(err.message || "Upload thất bại");
            }

            const data = await res.json();
            setResult(data);
        } catch (e) {
            setError(e.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <EventPage title="Nhập danh sách khách" description="Tải tệp Excel có các cột fullName và email để cấp mã check-in hàng loạt.">
            <form className="event-card event-form" onSubmit={handleUpload}>
                <label className="event-label">
                    Tệp Excel <span>Định dạng .xlsx hoặc .xls</span>
                    <input type="file" accept=".xlsx,.xls" onChange={e => setFile(e.target.files[0])} />
                </label>
                <button className="event-button" disabled={loading || !file}>
                    <Upload size={18} aria-hidden="true" /> {loading ? "Đang nhập…" : "Nhập danh sách"}
                </button>
                {error && <p className="event-feedback" role="alert">{error}</p>}
                {result && <p className="event-feedback-success" role="status">Đã nhập danh sách khách.</p>}
            </form>
        </EventPage>
    );
}
