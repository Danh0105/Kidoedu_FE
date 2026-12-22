import { useEffect, useRef } from "react";
import { Trophy } from "lucide-react";

export default function WinnerModal({ winner, onClose }) {
    const dialogRef = useRef(null);

    useEffect(() => {
        if (winner) dialogRef.current.showModal();
    }, [winner]);

    if (!winner) return null;

    return (
        <dialog ref={dialogRef} className="event-result-dialog" aria-labelledby="event-winner-name" onClose={onClose}>
            <span className="event-stage-icon"><Trophy size={28} aria-hidden="true" /></span>
            <p>Người trúng thưởng</p>
            <img className="event-stage-avatar" src={`${process.env.REACT_APP_API_URL}${winner.avatar}`} alt="" />
            <h2 id="event-winner-name">{winner.fullName}</h2>
            {winner.position && <p>{winner.position}</p>}
            <form method="dialog">
                <button className="event-button">Đóng kết quả</button>
            </form>
        </dialog>
    );
}
