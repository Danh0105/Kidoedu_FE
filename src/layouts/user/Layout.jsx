import React, { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import Header from './Header';
import Content from './Content';
import Footer from './Footer';
import '../../styles/user/shop.css';

export default function Layout() {
  const { pathname } = useLocation();
  const home = pathname === '/';

  // Mở trang mới thì cuộn lên đầu, như các site thương mại điện tử
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);

  return (
    <div className="ks-shell">
      <Header />
      <Content />
      <Footer home={home} />
    </div>
  );
}
