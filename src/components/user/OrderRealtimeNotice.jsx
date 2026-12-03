import React, { useEffect, useState } from 'react';
import Snackbar from '@mui/material/Snackbar';
import { onRealtime } from '../../services/realtime';

const STATUS = { Pending: 'đang chờ xác nhận', Confirmed: 'đã được xác nhận', Shipping: 'đang được giao', Completed: 'đã hoàn tất', Cancelled: 'đã bị huỷ' };

/** Khách đã đăng nhập: báo ngay khi đơn của mình đổi trạng thái / thanh toán thành công (realtime-services). */
export default function OrderRealtimeNotice() {
    const [notice, setNotice] = useState(null);
    useEffect(() => {
        const show = (message, data) => setNotice({ key: `${data.orderId}:${data.at}`, message });
        const offStatus = onRealtime('order.status_changed', (data) =>
            show(`Đơn ${data.code} ${STATUS[data.status] ?? data.status}.`, data));
        const offPaid = onRealtime('order.paid', (data) => show(`Đơn ${data.code} đã thanh toán thành công.`, data));
        return () => { offStatus(); offPaid(); };
    }, []);
    return <Snackbar key={notice?.key} open={!!notice} autoHideDuration={6000} onClose={() => setNotice(null)}
        message={notice?.message} anchorOrigin={{ vertical: 'top', horizontal: 'right' }} />;
}
