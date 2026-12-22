import { useEffect, useRef, useState } from "react";
import { Camera, CircleCheck, RotateCcw } from "lucide-react";
import EventPage from "../../components/user/LuckyWheel/EventPage";

export default function CheckinPage() {
    const [status, setStatus] = useState("loading");
    const [message, setMessage] = useState("");
    const [participant, setParticipant] = useState(null);
    const [cameraReady, setCameraReady] = useState(false);
    const [preview, setPreview] = useState(null); // ảnh preview (blob URL)
    const [imageBlob, setImageBlob] = useState(null);
    const [uploading, setUploading] = useState(false);

    const videoRef = useRef(null);
    const canvasRef = useRef(null);
    const code = new URLSearchParams(window.location.search).get("code");

    /* =========================
       1. CHECK-IN BẰNG QR
    ========================== */
    useEffect(() => {
        if (!code) {
            setStatus("error");
            setMessage("QR không hợp lệ");
            return;
        }

        fetch(`${process.env.REACT_APP_API_URL}/participants/checkin`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ qrCode: code }),
        })
            .then(async (res) => {
                const data = await res.json();
                if (!res.ok) throw new Error(data.message);
                setParticipant(data);
                setStatus("photo");
            })
            .catch((err) => {
                setStatus("error");
                setMessage(err.message);
            });
    }, [code]);

    /* =========================
       2. MỞ CAMERA
    ========================== */
    useEffect(() => {
        if (status !== "photo") return;

        let stream;
        let cancelled = false;
        const openCamera = async () => {
            try {
                stream = await navigator.mediaDevices.getUserMedia({
                    video: { facingMode: "environment" },
                    audio: false,
                });
                if (cancelled) {
                    stream.getTracks().forEach(track => track.stop());
                    return;
                }
                videoRef.current.srcObject = stream;
            } catch {
                if (!cancelled) setMessage("Không thể mở camera. Hãy cấp quyền camera rồi tải lại trang.");
            }
        };

        openCamera();
        return () => {
            cancelled = true;
            stream?.getTracks().forEach(track => track.stop());
        };
    }, [status]);

    useEffect(() => {
        if (preview) return () => URL.revokeObjectURL(preview);
    }, [preview]);

    /* =========================
       3. CHỤP ẢNH (CHỈ PREVIEW)
    ========================== */
    const capture = () => {
        const video = videoRef.current;
        const canvas = canvasRef.current;

        if (!video || !cameraReady) {
            alert("Camera chưa sẵn sàng");
            return;
        }

        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;

        if (canvas.width === 0 || canvas.height === 0) {
            alert("Không chụp được ảnh, thử lại");
            return;
        }

        const ctx = canvas.getContext("2d");
        ctx.drawImage(video, 0, 0);

        canvas.toBlob((blob) => {
            if (!blob) {
                alert("Không tạo được ảnh, vui lòng chụp lại");
                return;
            }

            const url = URL.createObjectURL(blob);
            setPreview(url);
            setImageBlob(blob);
        }, "image/jpeg", 0.9);
    };

    const retake = () => {
        setPreview(null);
        setImageBlob(null);
    };

    /* =========================
       4. UPLOAD SAU KHI XÁC NHẬN
    ========================== */
    const uploadImage = async () => {
        if (!imageBlob || uploading) return;

        setUploading(true);
        setMessage("");
        try {
            const form = new FormData();
            form.append("file", imageBlob, "checkin.jpg");
            form.append("qrCode", code);

            const res = await fetch(
                `${process.env.REACT_APP_API_URL}/participants/checkin/avatar/${participant.id}`,
                {
                    method: "POST",
                    body: form,
                }
            );

            const data = await res.json();
            if (!res.ok) throw new Error(data.message);

            if (!data.isCheckedIn) throw new Error("Chưa ghi nhận check-in");
            setStatus("success");
            setPreview(null);
            setImageBlob(null);
        } catch (err) {
            setMessage(err.message || "Không thể lưu ảnh. Vui lòng thử lại.");
        } finally {
            setUploading(false);
        }
    };

    const title = {
        loading: "Đang kiểm tra mã QR",
        error: "Không thể check-in",
        photo: "Xác nhận check-in",
        success: "Check-in thành công",
    }[status];

    return (
        <EventPage title={title} guest>
            <section className="event-card" aria-busy={status === "loading" || uploading}>
                {status === "loading" && <p role="status">Vui lòng đợi trong giây lát.</p>}
                {message && <p className="event-feedback" role="alert">{message}</p>}
                {participant && <h2>{participant.fullName}</h2>}
                {status === "success" && (
                    <p className="event-feedback-success" role="status">
                        <CircleCheck size={20} aria-hidden="true" /> Ảnh đã được lưu và lượt check-in đã được ghi nhận.
                    </p>
                )}
                {status === "photo" && (
                    <>
                        <p className="event-caption">Chụp và xác nhận ảnh để hoàn tất check-in.</p>
                        <div hidden={Boolean(preview)}>
                            <video ref={videoRef} autoPlay playsInline muted
                                onLoadedMetadata={() => setCameraReady(true)} className="event-camera" />
                            <canvas ref={canvasRef} hidden />
                            <div className="event-actions event-camera-actions">
                                <button type="button" className="event-button" onClick={capture} disabled={!cameraReady}>
                                    <Camera size={18} aria-hidden="true" /> Chụp ảnh
                                </button>
                            </div>
                        </div>
                        {preview && (
                            <>
                                <img className="event-camera" src={preview} alt="Ảnh check-in vừa chụp" />
                                <div className="event-actions event-camera-actions">
                                    <button type="button" className="event-button" onClick={uploadImage} disabled={uploading}>
                                        <CircleCheck size={18} aria-hidden="true" />
                                        {uploading ? "Đang lưu ảnh…" : "Xác nhận check-in"}
                                    </button>
                                    <button type="button" className="event-button event-button-secondary" onClick={retake} disabled={uploading}>
                                        <RotateCcw size={18} aria-hidden="true" /> Chụp lại
                                    </button>
                                </div>
                            </>
                        )}
                    </>
                )}
            </section>
        </EventPage>
    );
}
