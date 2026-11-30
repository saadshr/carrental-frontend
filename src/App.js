import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
// Bootstrap removed — using Tailwind for styling
import authService from "./services/authService";
import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import Catalog from "./pages/Catalog";
import { Footer } from "./components/UI";
import { useLocation } from "react-router-dom";
import Login from "./pages/Login";
import Register from "./pages/Register";
import CarDetail from "./pages/CarDetail";
import MyReservations from "./pages/MyReservations";
import AdminDashboard from "./pages/AdminDashboard";
import UserDashboard from "./pages/UserDashboard";

// Guard pour routes privées
const PrivateRoute = ({ children }) => {
  const location = useLocation();
  return authService.isLoggedIn() ? (
    children
  ) : (
    <Navigate to="/login" state={{ from: location.pathname }} replace />
  );
};

// Guard pour routes admin
const AdminRoute = ({ children }) => {
  return authService.isAdmin() ? children : <Navigate to="/" />;
};

function App() {
  return (
    <BrowserRouter>
      <Navbar />
      <ScrollReset />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/cars" element={<Catalog />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/cars/:id" element={<CarDetail />} />
        <Route
          path="/dashboard"
          element={
            <PrivateRoute>
              <UserDashboard />
            </PrivateRoute>
          }
        />
        <Route
          path="/reservations"
          element={
            <PrivateRoute>
              <MyReservations />
            </PrivateRoute>
          }
        />
        <Route
          path="/admin"
          element={
            <AdminRoute>
              <AdminDashboard />
            </AdminRoute>
          }
        />
        <Route
          path="*"
          element={
            <main className="container error-page">
              <h1>Cette route n’existe pas.</h1>
              <a href="/" className="sr-btn-primary">
                Retour à l’accueil
              </a>
            </main>
          }
        />
      </Routes>
      <Footer />
    </BrowserRouter>
  );
}

function ScrollReset() {
  const { pathname } = useLocation();
  React.useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

export default App;
