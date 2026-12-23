import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { Mail, Phone, UserRound } from 'lucide-react';
import AuthCard, { AuthField, PasswordField } from '../../components/user/AuthCard';
import { phoneAuth, phoneAuthError } from '../../services/phoneAuth';
import { setAccessToken } from '../../utils/getAuthInfo';

export default function Register() {
    const [form, setForm] = useState({ fullName: '', phone: '', password: '', confirm: '', email: '' });
    const [error, setError] = useState('');
    const [busy, setBusy] = useState(false);
    const navigate = useNavigate();

    const field = (name) => ({
        id: name,
        value: form[name],
        onValue: (value) => { setForm((current) => ({ ...current, [name]: value })); setError(''); },
    });

    const register = async (event) => {
        event.preventDefault();
        if (busy) return;
        if (form.password !== form.confirm) return setError("Mật khẩu nhập lại không khớp.");

        const email = form.email.trim();
        setBusy(true);
        setError('');
        try {
            const { access_token } = await phoneAuth.register({
                phone: form.phone.trim(),
                fullName: form.fullName.trim(),
                password: form.password,
                ...(email && { email }),
            });
            setAccessToken(access_token);
            navigate("/", { replace: true });
        } catch (failure) {
            setError(phoneAuthError(failure));
        } finally {
            setBusy(false);
        }
    };

    return (
        <AuthCard title="Đăng ký tài khoản" error={error} onSubmit={register}>
            <AuthField {...field("fullName")} label="Họ tên" icon={UserRound} type="text" autoComplete="name" maxLength={50} required />
            <AuthField {...field("phone")} label="Số điện thoại" icon={Phone} type="tel" autoComplete="tel" required />
            <PasswordField {...field("password")} label="Mật khẩu (ít nhất 6 ký tự)" autoComplete="new-password" minLength={6} required />
            <PasswordField {...field("confirm")} label="Nhập lại mật khẩu" autoComplete="new-password" required />
            <AuthField {...field("email")} label="Email (tuỳ chọn)" icon={Mail} type="email" autoComplete="email" maxLength={100} />

            <button className="ks-btn ks-btn-primary login-submit" type="submit" disabled={busy}>
                {busy ? "Đang đăng ký…" : "Đăng ký"}
            </button>

            <p className="login-register">
                Đã có tài khoản? <NavLink to="/login">Đăng nhập</NavLink>
            </p>
        </AuthCard>
    );
}
