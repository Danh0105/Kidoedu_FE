import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { phoneAuth, phoneAuthError } from "../../services/phoneAuth";
import { setAccessToken } from "../../utils/getAuthInfo";
import "./css/PhoneAuthModal.css";

const openEvent = "kido:open-phone-auth";

export function openPhoneAuth() {
  window.dispatchEvent(new Event(openEvent));
}

function compactPhone(value) {
  return value.replace(/[\s.-]/g, "").replace(/^\+?84(?=\d{9}$)/, "0");
}

function formatPhone(value) {
  const compact = compactPhone(value);
  return /^\d{10}$/.test(compact) ? compact.replace(/^(\d{4})(\d{3})(\d{3})$/, "$1 $2 $3") : value;
}

export default function PhoneAuthModal({ onClose, onSuccess }) {
  const dialog = useRef(null);
  const firstInput = useRef(null);
  const request = useRef(null);
  const [phone, setPhone] = useState("");
  const [account, setAccount] = useState(null);
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const checking = account === null;
  const registering = account?.exists === false;
  const number = compactPhone(phone);
  const canCheck = number.replace(/\D/g, "").length >= 10;

  useLayoutEffect(() => {
    const element = dialog.current;
    element.showModal();
    return () => {
      request.current?.abort();
      element.close();
    };
  }, []);

  useLayoutEffect(() => {
    firstInput.current?.focus();
  }, [account]);

  function changePhone() {
    setAccount(null);
    setPasswordVisible(false);
    setError("");
  }

  async function submit(event) {
    event.preventDefault();
    if (request.current || (checking && !canCheck)) return;

    const form = event.currentTarget;
    const fields = new FormData(form);
    const password = fields.get("password");
    const fullName = fields.get("fullName")?.trim();
    const email = fields.get("email")?.trim();

    if (registering) {
      if (!fullName) return setError("Vui lòng nhập họ tên.");
      if (password.length < 6) return setError("Mật khẩu phải có ít nhất 6 ký tự.");
      if (password !== fields.get("confirmPassword")) return setError("Mật khẩu nhập lại không khớp.");
      if (email && form.elements.email.validity.typeMismatch) return setError("Email không hợp lệ.");
    } else if (!checking && !password) {
      return setError("Vui lòng nhập mật khẩu.");
    }

    const controller = new AbortController();
    const { signal } = controller;
    request.current = controller;
    setBusy(true);
    setError("");

    try {
      if (checking) {
        const result = await phoneAuth.check(number, signal);
        if (!signal.aborted) {
          if (typeof result?.exists !== "boolean") throw new Error();
          setAccount(result);
        }
        return;
      }

      const result = registering
        ? await phoneAuth.register({ phone: number, fullName, password, ...(email && { email }) }, signal)
        : await phoneAuth.login(number, password, signal);
      if (signal.aborted) return;
      if (typeof result?.access_token !== "string" || !result.access_token) throw new Error();

      setAccessToken(result.access_token);
      onSuccess();
    } catch (failure) {
      if (!signal.aborted) setError(phoneAuthError(failure));
    } finally {
      request.current = null;
      if (!signal.aborted) setBusy(false);
    }
  }

  const title = checking ? "Xin chào, vui lòng nhập số điện thoại" : registering
    ? "Số điện thoại chưa có tài khoản, đăng ký ngay"
    : ["Xin chào", account.displayName].filter(Boolean).join(" ");

  return (
    <dialog ref={dialog} className="phone-auth-dialog" aria-labelledby="phone-auth-title"
      aria-describedby="phone-auth-intro"
      onCancel={(event) => { event.preventDefault(); onClose(); }}>
      <header className="phone-auth-header">
        <h2 id="phone-auth-title">Đăng nhập / Đăng ký</h2>
        <button type="button" className="btn-close" aria-label="Đóng" onClick={onClose} />
      </header>
      <p id="phone-auth-intro" className="phone-auth-intro">{title}</p>
      {!checking && (
        <div className="phone-auth-number">
          <strong>{formatPhone(phone)}</strong>
          <button type="button" className="btn btn-link p-0" onClick={changePhone} disabled={busy}>Đổi số</button>
        </div>
      )}
      <form key={checking ? "check" : "credentials"} onSubmit={submit} noValidate
        onInput={() => error && setError("")}>
        <fieldset disabled={busy} aria-busy={busy} className="phone-auth-fields">
          {checking ? (
            <label>
              Số điện thoại
              <input ref={firstInput} type="tel" name="phone" className="form-control form-control-lg"
                inputMode="tel" autoComplete="tel" placeholder="0901 234 567" value={phone}
                onChange={(event) => setPhone(event.target.value)}
                onBlur={(event) => setPhone(formatPhone(event.target.value))} required />
            </label>
          ) : (
            <>
              {registering && (
                <label>
                  Họ tên
                  <input ref={firstInput} name="fullName" className="form-control" autoComplete="name" required />
                </label>
              )}
              <div>
                <label htmlFor="phone-auth-password">Mật khẩu</label>
                <div className="input-group">
                  <input ref={registering ? null : firstInput} id="phone-auth-password" name="password"
                    className="form-control" type={passwordVisible ? "text" : "password"}
                    autoComplete={registering ? "new-password" : "current-password"}
                    minLength={registering ? 6 : undefined} required />
                  <button type="button" className="btn btn-outline-secondary"
                    aria-controls="phone-auth-password" onClick={() => setPasswordVisible((visible) => !visible)}>
                    {passwordVisible ? "Ẩn" : "Hiện"} mật khẩu
                  </button>
                </div>
              </div>
              {registering && (
                <>
                  <label>
                    Nhập lại mật khẩu
                    <input type="password" name="confirmPassword" className="form-control"
                      autoComplete="new-password" required />
                  </label>
                  <label>
                    Email (tuỳ chọn)
                    <input type="email" name="email" className="form-control" autoComplete="email" />
                  </label>
                </>
              )}
            </>
          )}
          <button type="submit" className="ks-btn ks-btn-primary phone-auth-submit" disabled={checking && !canCheck}>
            {busy ? "Đang xử lý…" : checking ? "Tiếp tục" : registering ? "Đăng ký" : "Đăng nhập"}
          </button>
        </fieldset>
      </form>
      {error && <p className="phone-auth-error" role="alert">{error}</p>}
      <Link className="phone-auth-email" to="/login" onClick={onClose}>Đăng nhập bằng email</Link>
    </dialog>
  );
}

export function PhoneAuthHost() {
  const [open, setOpen] = useState(false);
  const [success, setSuccess] = useState(false);

  useLayoutEffect(() => {
    const show = () => setOpen(true);
    window.addEventListener(openEvent, show);
    return () => window.removeEventListener(openEvent, show);
  }, []);

  useEffect(() => {
    if (!success) return;
    const timeout = window.setTimeout(() => setSuccess(false), 4000);
    return () => window.clearTimeout(timeout);
  }, [success]);

  return (
    <>
      {open && <PhoneAuthModal onClose={() => setOpen(false)} onSuccess={() => {
        setOpen(false);
        setSuccess(true);
      }} />}
      {success && <div className="alert alert-success phone-auth-toast" role="status">Đăng nhập thành công</div>}
    </>
  );
}
