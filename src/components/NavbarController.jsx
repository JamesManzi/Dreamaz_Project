import { useLocation } from "react-router-dom";
import Navbar from "./Navbar";
import AdminNavbar from "./AdminNavbar";

function NavbarController() {
    const location = useLocation();

    const isAdminPage = location.pathname.startsWith("/admin");

    if (isAdminPage) {
        return <AdminNavbar />;
    }

    return <Navbar />;
}

export default NavbarController;