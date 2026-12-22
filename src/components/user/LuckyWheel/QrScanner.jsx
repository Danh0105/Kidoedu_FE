import { Html5Qrcode } from "html5-qrcode";
import { useEffect } from "react";

export default function QrScanner({ onResult, onError }) {
    useEffect(() => {
        const scanner = new Html5Qrcode("qr-reader");
        let closed = false;
        scanner.start(
            { facingMode: "environment" },
            { fps: 10, qrbox: (width, height) => {
                const size = Math.floor(Math.min(260, width * .75, height * .75));
                return { width: size, height: size };
            } },
            text => {
                if (!closed) onResult(text);
            },
        ).then(() => {
            if (closed && scanner.isScanning) return scanner.stop();
        }).catch(() => {
            if (!closed) onError("Không thể mở camera. Hãy cấp quyền truy cập rồi tải lại trang.");
        });
        return () => {
            closed = true;
            if (scanner.isScanning) scanner.stop().catch(() => {});
        };
    }, [onError, onResult]);

    return <div id="qr-reader" style={{ width: "100%", maxWidth: 480 }} />;
}
