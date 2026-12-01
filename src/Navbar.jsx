
import { useState } from "react";
import { NavLink, Link } from "react-router-dom";
import { ArrowUpRight, Menu, X } from "lucide-react";
import "./Navbar.css";

function Navbar() {
    const [menuOpen, setMenuOpen] = useState(false);

    const closeMenu = () => {
        setMenuOpen(false);
    };

    const navLinks = [
        { name: "Home", path: "/" },
        { name: "Fashion", path: "/fashion" },
        { name: "Accessories", path: "/accessories" },
        { name: "Prints", path: "/prints" },
        { name: "About", path: "/about" }
    ];

    return (
        <header className="menu-navbar">

            {/* BRAND LOGO */}
            <div className="menu-logo">
                <Link
                    to="/"
                    onClick={closeMenu}
                    className="logo-link"
                >
                    <img
                        src="/logo.svg"
                        alt="Dreamaz Ink Logo"
                        className="logo-image"
                    />
                </Link>
            </div>

            {/* NAVIGATION LINKS */}
            <nav
                id="mobile-navigation"
                className={`menu-navbar-links ${menuOpen ? "active" : ""}`}
            >
                <ul>
                    {navLinks.map((link) => (
                        <li key={link.path}>
                            <NavLink
                                to={link.path}
                                end={link.path === "/"}
                                onClick={closeMenu}
                                className={({ isActive }) =>
                                    isActive ? "nav-active" : ""
                                }
                            >
                                {link.name}
                            </NavLink>
                        </li>
                    ))}

                    {/* MOBILE LOGIN */}
                    <li className="mobile-login">
                        <NavLink
                            to="/login"
                            onClick={closeMenu}
                        >
                            Login
                            <ArrowUpRight size={17} />
                        </NavLink>
                    </li>
                </ul>
            </nav>

            {/* DESKTOP LOGIN */}
            <div className="navbar-actions">
                <Link
                    to="/login"
                    className="navbar-login"
                >
                    <span>Login</span>
                    <ArrowUpRight size={17} />
                </Link>
            </div>

            {/* MOBILE MENU BUTTON */}
            <button
                className={`menu-toggle ${menuOpen ? "open" : ""}`}
                onClick={() => setMenuOpen(!menuOpen)}
                aria-label={
                    menuOpen
                        ? "Close navigation menu"
                        : "Open navigation menu"
                }
                aria-expanded={menuOpen}
                aria-controls="mobile-navigation"
                type="button"
            >
                {menuOpen ? (
                    <X size={25} />
                ) : (
                    <Menu size={25} />
                )}
            </button>

        </header>
    );
}

export default Navbar;
