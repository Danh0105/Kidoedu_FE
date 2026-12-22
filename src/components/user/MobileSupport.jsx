import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Bot, Headset, Phone, X } from "lucide-react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faFacebookMessenger } from "@fortawesome/free-brands-svg-icons";
import Zalo from "../../assets/user/zalo.png";
import ChatbotWidget from "./ChatbotWidget";
import { HOTLINE, HOTLINE_TEL } from "./shop/shopUtils";

const messengerUrl = import.meta.env.REACT_APP_MESSENGER_URL;

export default function MobileSupport({ productDetail }) {
    const [panel, setPanel] = useState(null);
    const root = useRef(null);
    const trigger = useRef(null);

    useLayoutEffect(() => {
        if (!productDetail) return;
        const anchor = root.current;
        const shell = anchor.closest(".ks-shell");
        // Đo vị trí gốc, chỉ dịch nút bên trong để tránh dao động khi cuộn.
        const position = () => {
            const actions = shell.querySelector(".ks-buy-actions")?.getBoundingClientRect();
            const box = anchor.getBoundingClientRect();
            const overlaps = actions && actions.bottom > box.top - 8 && actions.top < box.bottom + 8;
            const lift = overlaps ? box.bottom - actions.top + 8 : 0;
            anchor.style.setProperty("--ks-lift", lift + "px");
        };
        const observer = new ResizeObserver(position);
        observer.observe(shell);
        position();
        window.addEventListener("scroll", position, { passive: true });
        window.addEventListener("resize", position);
        return () => {
            observer.disconnect();
            window.removeEventListener("scroll", position);
            window.removeEventListener("resize", position);
        };
    }, [productDetail]);

    useEffect(() => {
        if (!panel) return;
        const outside = event => {
            if (!root.current.contains(event.target)) setPanel(null);
        };
        const escape = event => {
            if (event.key === "Escape") {
                setPanel(null);
                trigger.current.focus();
            }
        };
        document.addEventListener("pointerdown", outside);
        document.addEventListener("keydown", escape);
        return () => {
            document.removeEventListener("pointerdown", outside);
            document.removeEventListener("keydown", escape);
        };
    }, [panel]);

    return (
        <div className="ks-mobile-support" ref={root}>
            <button type="button" ref={trigger} className="ks-support-fab"
                aria-label={panel ? "Đóng hỗ trợ" : "Cần hỗ trợ?"} aria-expanded={!!panel}
                onClick={() => setPanel(panel ? null : "menu")}>
                {panel ? <X /> : <Headset />}
            </button>
            {panel === "menu" && (
                <nav className="ks-support-menu" aria-label="Kênh hỗ trợ">
                    <a href={HOTLINE_TEL}><Phone size={20} /> Hotline {HOTLINE}</a>
                    <a href="https://zalo.me/0789636979" target="_blank" rel="noopener noreferrer">
                        <img src={Zalo} width="20" height="20" alt="" /> Zalo
                    </a>
                    <a href={messengerUrl || "https://www.messenger.com/"} target="_blank" rel="noopener noreferrer">
                        <FontAwesomeIcon icon={faFacebookMessenger} /> Messenger
                    </a>
                    <button type="button" onClick={() => { setPanel("chat"); trigger.current.focus(); }}>
                        <Bot size={20} /> Chat với KidoBot
                    </button>
                </nav>
            )}
            <ChatbotWidget mobileOpen={panel === "chat"} />
        </div>
    );
}
