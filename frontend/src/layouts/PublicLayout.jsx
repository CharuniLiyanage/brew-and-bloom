import {
  Outlet,
  useLocation,
} from "react-router-dom";

import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";

import useCartSession from "../hooks/useCartSession";

export default function PublicLayout() {
  const location = useLocation();

  // Initialize and synchronize the customer cart.

  useCartSession();

  const isHomePage = location.pathname === "/";

  return (
    <div className="flex min-h-screen flex-col bg-soft-white">

      <Navbar key={location.pathname} />

      <main
        className={`flex-1 ${
          isHomePage ? "" : "pt-24"
        }`}
      >
        <Outlet />
      </main>

      <Footer />

    </div>
  );
}