import { Routes, Route } from "react-router-dom";
import UserAppRoutes from "./routes/UserAppRoutes";
import AdminAppRoutes from "./routes/AdminAppRoutes";
import { CartProvider } from "./hooks/CartContext";
import LoadPage from "./hooks/LoadPage";

function App() {
  return (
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
  );
}

export default App;
