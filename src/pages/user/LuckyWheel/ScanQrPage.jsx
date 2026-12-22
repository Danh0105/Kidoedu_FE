import { useState } from "react";
import QrScanner from "../../../components/user/LuckyWheel/QrScanner";
import EventPage from "../../../components/user/LuckyWheel/EventPage";

export default function ScanQrPage() {
    const [result, setResult] = useState("");
    const [error, setError] = useState("");

    return (
        <EventPage title="Quét mã QR" description="Đưa mã QR của khách vào khung camera.">
            <section className="event-card event-preview">
                {result ? (
                    <>
                        <p className="event-scan-result" role="status">{result}</p>
                        <button className="event-button" onClick={() => setResult("")}>Quét mã khác</button>
                    </>
                ) : <QrScanner onResult={setResult} onError={setError} />}
                {error && <p className="event-feedback" role="alert">{error}</p>}
            </section>
        </EventPage>
    );
}
