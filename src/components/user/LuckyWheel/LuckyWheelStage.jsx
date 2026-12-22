import { useEffect, useRef, useState } from "react";
import { Trophy } from "lucide-react";
import LuckyWheel from "./LuckyWheel";
import WinnerModal from "./WinnerModal";
import spinSound from "../../../assets/user/luckywheel.mp3";
import winnerSound from "../../../assets/user/winner.mp3";
import "./EventPage.css";

const spinDuration = 10000;
const winnerIndex = 75;

export default function LuckyWheelStage() {
    const [winner, setWinner] = useState(null);
    const [rolling, setRolling] = useState(false);
    const [items, setItems] = useState([]);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");
    const trackRef = useRef(null);
    const lifecycle = useRef(null);

    useEffect(() => {
        const controller = new AbortController();
        const spinAudio = new Audio(spinSound);
        spinAudio.loop = true;
        const winnerAudio = new Audio(winnerSound);
        const resources = { controller, spinAudio, winnerAudio };
        lifecycle.current = resources;
        return () => {
            controller.abort();
            cancelAnimationFrame(resources.frame);
            clearTimeout(resources.timer);
            spinAudio.pause();
            winnerAudio.pause();
        };
    }, []);

    const spin = async () => {
        if (rolling) return;
        const resources = lifecycle.current;
        const signal = resources.controller.signal;
        setRolling(true);
        setMessage("");
        setError("");
        resources.winnerAudio.pause();
        resources.winnerAudio.currentTime = 0;

        try {
            const response = await fetch(`${process.env.REACT_APP_API_URL}/participants`, { signal });
            if (!response.ok) throw new Error("Không thể tải danh sách khách.");
            const eligible = (await response.json()).filter(p => p.isCheckedIn && p.avatar && !p.isWinner);
            if (!eligible.length) {
                setMessage("Chưa có khách đủ điều kiện quay.");
                setRolling(false);
                return;
            }

            const pick = () => eligible[Math.floor(Math.random() * eligible.length)];
            const selected = pick();
            const reel = Array.from({ length: 150 }, pick);
            reel[winnerIndex] = selected;
            setItems(reel);
            const duration = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : spinDuration;
            const finish = async () => {
                resources.spinAudio.pause();
                resources.spinAudio.currentTime = 0;
                try {
                    const saved = await fetch(`${process.env.REACT_APP_API_URL}/participants/${selected.id}/winner`, {
                        method: "PATCH",
                        signal,
                    });
                    if (!saved.ok) throw new Error("Không thể lưu kết quả. Vui lòng thử lại.");
                    resources.winnerAudio.play().catch(() => {});
                    setWinner(selected);
                } catch (err) {
                    if (!signal.aborted) setError(err.message);
                } finally {
                    if (!signal.aborted) setRolling(false);
                }
            };

            resources.frame = requestAnimationFrame(() => {
                const track = trackRef.current;
                const target = track?.children[winnerIndex];
                if (!target) {
                    setError("Không thể hiển thị vòng quay. Vui lòng thử lại.");
                    setRolling(false);
                    return;
                }
                const offset = target.offsetLeft + target.offsetWidth / 2 - track.parentElement.clientWidth / 2;
                track.style.transition = "none";
                track.style.transform = "translateX(0)";
                void track.offsetHeight;
                track.style.transition = `transform ${duration}ms cubic-bezier(.08,.6,0,1)`;
                track.style.transform = `translateX(-${offset}px)`;
                if (duration) resources.spinAudio.play().catch(() => {});
                resources.timer = setTimeout(finish, duration);
            });
        } catch (err) {
            if (!signal.aborted) {
                setError(err.message);
                setRolling(false);
            }
        }
    };

    return (
        <main className="event-stage">
            <div className="event-stage-inner">
                <span className="event-stage-icon"><Trophy size={30} aria-hidden="true" /></span>
                <h1>Vòng quay may mắn</h1>
                <p>Chọn ngẫu nhiên từ khách đã hoàn tất check-in và chưa trúng thưởng.</p>
                <LuckyWheel trackRef={trackRef} rollItems={items} />
                <button className="event-button" onClick={spin} disabled={rolling || Boolean(winner)}>
                    {rolling ? "Đang quay…" : "Bắt đầu quay"}
                </button>
                {message && <p role="status">{message}</p>}
                {error && <p className="event-feedback" role="alert">{error}</p>}
            </div>
            <WinnerModal winner={winner} onClose={() => setWinner(null)} />
        </main>
    );
}
