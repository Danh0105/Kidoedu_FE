import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import Header from './Header';
import Content from './Content';
import Footer from './Footer';
import axios from 'axios';
import '../../components/user/css/Layout.css';
export default function Layout() {
  const home = useLocation().pathname === '/';
  const [banner, setBanner] = useState(null);

  useEffect(() => {
    if (home) return;
    let active = true;
    axios.get(`${process.env.REACT_APP_API_URL}/banners/9`).then(({ data }) => {
      if (active) setBanner(data);
    }).catch(() => {});
    return () => { active = false; };
  }, [home]);
  return (
    <div
      className={home ? undefined : "banner-bg-move"}
      style={home || !banner?.imageUrl ? undefined : {
        backgroundImage: `url("${process.env.REACT_APP_API_URL}${banner.imageUrl}")`,
      }}
    >
      <Header home={home} />
      <Content />
      <Footer home={home} />
    </div>
  );
}
