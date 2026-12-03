import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import axios from 'axios';
import Header from './Header';
import Content from './Content';
import Footer from './Footer';
import { PhoneAuthHost } from '../../components/user/PhoneAuthModal';
import OrderRealtimeNotice from '../../components/user/OrderRealtimeNotice';
import defaultBg from '../../assets/user/kido-bg.svg';
import { imgUrl } from '../../components/user/shop/shopUtils';
import '../../styles/user/shop.css';

/**
 * Ảnh nền trang: ưu tiên banner id 9 (đổi được trong admin),
 * ảnh đó lỗi hoặc chưa có thì dùng nền mặc định kido-bg.svg.
 */
function usePageBackground() {
  const [bg, setBg] = useState(defaultBg);
  useEffect(() => {
    let active = true;
    axios.get(`${process.env.REACT_APP_API_URL}/banners/9`).then(({ data }) => {
      const src = data?.isActive !== false && imgUrl(data?.imageUrl);
      if (!src) return;
      const probe = new Image();
      probe.onload = () => active && setBg(src);
      probe.src = src;
    }).catch(() => { });
    return () => { active = false; };
  }, []);
  return bg;
}

export default function Layout() {
  const { pathname } = useLocation();
  const bg = usePageBackground();

  // Mở trang mới thì cuộn lên đầu, như các site thương mại điện tử
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);

  return (
    <div className="ks-shell" style={{ '--ks-page-bg': `url("${bg}")` }}>
      <OrderRealtimeNotice />
      <Header />
      <Content />
      {/* Trang chủ dùng chung sticker trái/phải và nút liên hệ nổi như các trang khác */}
      <Footer />
      <PhoneAuthHost />
    </div>
  );
}
