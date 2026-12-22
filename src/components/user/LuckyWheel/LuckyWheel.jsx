export default function LuckyWheel({ trackRef, rollItems }) {
    return (
        <div className="event-reel" aria-hidden="true">
            <div className="event-reel-track" ref={trackRef}>
                {rollItems.map((participant, index) => (
                    <div className="event-reel-item" key={index}>{participant.fullName}</div>
                ))}
            </div>
        </div>
    );
}
