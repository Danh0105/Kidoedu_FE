import { useEffect } from "react";
import { Routes, Route, useLocation } from "react-router-dom";
import UserAppRoutes from "./routes/UserAppRoutes";
import AdminAppRoutes from "./routes/AdminAppRoutes";
import { CartProvider } from "./hooks/CartContext";
import LoadPage from "./hooks/LoadPage";
import ChristmasTheme from "./components/christmas/ChristmasTheme";
import { captureReferral } from "./utils/referral";

function App() {
  const location = useLocation();
  useEffect(() => {
    captureReferral();
  }, [location]);

  return (
    <>
      <ChristmasTheme variant={/^\/admin(?:\/|$)/i.test(location.pathname) ? "light" : "full"} />
    <LoadPage>
      <CartProvider>
        <Routes>
          {/* USER */}
          <Route path="/*" element={<UserAppRoutes />} />

          {/* ADMIN */}
          <Route path="/admin/*" element={<AdminAppRoutes />} />
        </Routes>
      </CartProvider>
    </LoadPage>
    </>
  );
}

export default App;
