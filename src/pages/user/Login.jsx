import React, { useState, useEffect } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import "../../assets/user/sign-in.css";
import "../../components/user/css/Login.css";
import { jwtDecode } from 'jwt-decode';
import { UserRound } from 'lucide-react';
import AuthCard, { AuthField, PasswordField } from '../../components/user/AuthCard';
import { setAccessToken } from '../../utils/getAuthInfo';
import { openStaffPortal } from '../../utils/staffPortal';

export default function Login() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [busy, setBusy] = useState(false);
    const navigate = useNavigate();
    const BASENAME = '';

    useEffect(() => {
        const token = localStorage.getItem("access_token");
        if (!token) return;

        try {
            const decoded = jwtDecode(token);

            if (decoded.exp * 1000 < Date.now()) {
                localStorage.removeItem("access_token");
                return;
            }

            if (openStaffPortal(token, decoded.role?.name)) return;

            navigate("/", { replace: true });
        } catch {
            localStorage.removeItem("access_token");
        }
    }, [navigate]);

    const login = async (event) => {
        event.preventDefault();
        if (busy) return;

        setBusy(true);
        setError('');
        try {
            const res = await fetch(`${process.env.REACT_APP_API_URL}/auth/login`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, password }),
                credentials: "include",
            });

            const data = await res.json();

            if (!res.ok) {
                setError("Sai tài khoản hoặc mật khẩu.");
                return;
            }

            const decoded = jwtDecode(data.access_token);

            try {
                if (openStaffPortal(data.access_token, decoded.role?.name)) return;
            } catch (err) {
                setError(err.message);
                return;
            }

            setAccessToken(data.access_token);
            navigate("/", { replace: true });

        } catch {
            setError("Không kết nối được máy chủ.");
        } finally {
            setBusy(false);
        }
    };

    return (
        <AuthCard title="Đăng nhập" error={error} onSubmit={login}>
            <AuthField
                id="email"
                label="Email, tên đăng nhập hoặc số điện thoại"
                icon={UserRound}
                type="text"
                autoComplete="username"
                autoCapitalize="none"
                value={email}
                onValue={(value) => { setEmail(value); setError(''); }}
                required
            />
            <PasswordField
                id="password"
                label="Mật khẩu"
                autoComplete="current-password"
                value={password}
                onValue={(value) => { setPassword(value); setError(''); }}
                required
            />

            <button className="ks-btn ks-btn-primary login-submit" type="submit" disabled={busy}>
                {busy ? "Đang đăng nhập…" : "Đăng nhập"}
            </button>

            <p className="login-register">
                Chưa có tài khoản? <NavLink to="/register">Đăng ký</NavLink>
            </p>
        </AuthCard>
    );
}
