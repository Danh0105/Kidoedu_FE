import { Link, NavLink } from "react-router-dom";
import { Ticket } from "lucide-react";
import "./EventPage.css";

const links = [
    ["/CreateParticipantQr", "Tạo QR"],
    ["/ImportParticipants", "Nhập khách"],
    ["/ParticipantQrCard", "Thư mời"],
    ["/ScanQrPage", "Quét QR"],
    ["/RealtimeCheckinPage", "Màn hình chào"],
    ["/lucky-wheel", "Vòng quay"],
];

export default function EventPage({ title, description, guest = false, children }) {
    return (
        <div className="event-page">
            <header className="event-header">
                <div className="event-header-inner">
                    {guest ? (
                        <span className="event-brand"><Ticket size={20} aria-hidden="true" /> KidoEdu</span>
                    ) : (
                        <Link className="event-brand" to="/CreateParticipantQr"><Ticket size={20} aria-hidden="true" /> KidoEdu Events</Link>
                    )}
                    {!guest && (
                        <nav aria-label="Công cụ sự kiện">
                            {links.map(([to, label]) => <NavLink key={to} to={to}>{label}</NavLink>)}
                        </nav>
                    )}
                </div>
            </header>
            <main className={guest ? "event-main event-main-narrow" : "event-main"}>
                <div className="event-heading">
                    <h1>{title}</h1>
                    {description && <p>{description}</p>}
                </div>
                {children}
            </main>
        </div>
    );
}
