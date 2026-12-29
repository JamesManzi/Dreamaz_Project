
import { useEffect, useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import "../styles/Navbar.css";

const publicLinks = [
    { name: "Home", path: "/" },
    { name: "Merchs", path: "/merchs" },
    { name: "Works", path: "/works" },
    { name: "About", path: "/about" },
    { name: "Contact", path: "/contact" }
];

function Navbar() {
    const navigate = useNavigate();

    const [isLoggedIn, setIsLoggedIn] = useState(
        Boolean(localStorage.getItem("token"))
    );

    const [userRole, setUserRole] = useState("");

    useEffect(() => {
        const checkAuth = () => {
            const token = localStorage.getItem("token");
            const savedUser = localStorage.getItem("user");

            setIsLoggedIn(Boolean(token));

            try {
                const user = savedUser ? JSON.parse(savedUser) : null;
                setUserRole(user?.role || "");
            } catch {
                setUserRole("");
            }
        };

        checkAuth();

        window.addEventListener("authChange", checkAuth);
        window.addEventListener("storage", checkAuth);

        return () => {
            window.removeEventListener("authChange", checkAuth);
            window.removeEventListener("storage", checkAuth);
        };
    }, []);

    const dashboardPath =
        userRole === "admin"
            ? "/admin-dashboard"
            : "/dashboard";

    const logout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("userId");
        localStorage.removeItem("user");

        setIsLoggedIn(false);
        setUserRole("");

        window.dispatchEvent(new Event("authChange"));

        navigate("/login");
    };

    return (
        <header className="navbar-page">
            <div
                className="nav-logo"
                onClick={() => navigate("/")}
            >
                <img src="/logo.svg" alt="Dreamaz Ink Logo" />
            </div>

            <nav className="navbar-links">
                {publicLinks.map((item) => (
                    <NavLink
                        key={item.path}
                        to={item.path}
                        end={item.path === "/"}
                        className={({ isActive }) =>
                            isActive ? "nav-link-active" : "nav-link"
                        }
                    >
                        {item.name}
                    </NavLink>
                ))}

                {isLoggedIn && (
                    <NavLink
                        to={dashboardPath}
                        className={({ isActive }) =>
                            isActive ? "nav-link-active" : "nav-link"
                        }
                    >
                        Dashboard
                    </NavLink>
                )}
            </nav>

            <div className="nav-button">
                {isLoggedIn ? (
                    <button type="button" onClick={logout} className="logout-btn">
                        Logout
                    </button>
                ) : (
                    <NavLink to="/login">
                        Login
                    </NavLink>
                )}
            </div>
        </header>
    );
}

export default Navbar;
