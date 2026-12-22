import { useEffect, useRef, useState } from "react";
import { TicketCheck } from "lucide-react";
import { speak } from "../../../utils/tts";
import { startFireworks, stopFireworks } from "../../../utils/fireworks";
import "../../../components/user/LuckyWheel/EventPage.css";

export default function RealtimeCheckinPage() {
    const [guest, setGuest] = useState(null);
    const [status, setStatus] = useState("Đang kết nối…");
    const lastId = useRef(null);

    useEffect(() => {
        const controller = new AbortController();
        let pollTimer;
        let guestTimer;

        const poll = async () => {
            try {
                const response = await fetch(`${process.env.REACT_APP_API_URL}/participants/checked-in`, {
                    signal: controller.signal,
                });
                if (!response.ok) throw new Error();
                const guests = await response.json();
                if (controller.signal.aborted) return;
                const newest = guests.find(person => person.avatar);
                setStatus("Đang chờ khách check-in");
                if (!newest) {
                    lastId.current = null;
                    setGuest(null);
                    stopFireworks();
                } else if (newest.id !== lastId.current) {
                    clearTimeout(guestTimer);
                    lastId.current = newest.id;
                    setGuest(newest);
                    speak(`Chào mừng ${newest.fullName}${newest.position ? `, ${newest.position}` : ""} đã đến tham dự sự kiện`);
                    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) startFireworks();
                    guestTimer = setTimeout(() => {
                        setGuest(null);
                        stopFireworks();
                    }, 8000);
                }
            } catch {
                if (!controller.signal.aborted) setStatus("Mất kết nối. Đang thử lại…");
            } finally {
                if (!controller.signal.aborted) pollTimer = setTimeout(poll, 3000);
            }
        };

        poll();
        return () => {
            controller.abort();
            clearTimeout(pollTimer);
            clearTimeout(guestTimer);
            stopFireworks();
        };
    }, []);

    return (
        <main className="event-stage">
            <div className="event-stage-inner" aria-live="polite">
                {guest ? (
                    <img className="event-stage-avatar" src={`${process.env.REACT_APP_API_URL}${guest.avatar}`} alt="" />
                ) : (
                    <span className="event-stage-icon"><TicketCheck size={30} aria-hidden="true" /></span>
                )}
                <h1>{guest ? guest.fullName : "Chào mừng đến sự kiện"}</h1>
                <p>{guest ? guest.position || "Check-in thành công" : status}</p>
            </div>
        </main>
    );
}
