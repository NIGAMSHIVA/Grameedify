import { Routes, Route, Navigate, Link } from "react-router-dom";
import TableMenuPage from "./pages/TableMenuPage";
import ManagerLoginPage from "./pages/ManagerLoginPage";
import ManagerDashboardPage from "./pages/ManagerDashboardPage";

export default function App() {
  return (
    <>
      <div className="topbar">
        <Link to="/" className="brand">
          Gramin
          <span className="brandSub">QR Order</span>
        </Link>
        <Link to="/manager/login" className="badge">Manager</Link>
      </div>

      <Routes>
        <Route path="/" element={<Navigate to="/t/1" replace />} />
        <Route path="/t/:tableNo" element={<TableMenuPage />} />

        <Route path="/manager/login" element={<ManagerLoginPage />} />
        <Route path="/manager" element={<ManagerDashboardPage />} />

        <Route path="*" element={<div className="container">Not found</div>} />
      </Routes>
    </>
  );
}