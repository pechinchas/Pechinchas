import { Outlet } from "react-router-dom";
import Navbar from "./Navbar";
import Footer from "./Footer";

function Layout() {
  return (
    <div className="app-layout">
      <Navbar />

      <div className="page-content">
        <Outlet />
      </div>

      <Footer />
    </div>
  );
}

export default Layout;