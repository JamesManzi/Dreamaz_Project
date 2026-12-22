import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import "../styles/Footer.css";

/* =========================================================
   TRUSTED BY LOGOS
   Files live in: public/Trusted by
   (the space in the folder name is encoded for the URL)
========================================================= */

const logo = (file) => encodeURI(`/Trusted by/${file}`);

const TRUSTED_BY = [
    {
        name: "Isonga Market",
        src: logo("Website stuff-15.svg"),
        zoom: 1.1
    },
    {
        name: "KaziEasy",
        src: logo("Website stuff-16.svg"),
        zoom: 1.1
    },
    {
        name: "Some Flow",
        src: logo("Website stuff-17.svg"),
        zoom: 1.15
    },
    {
        name: "Rwanda Cultural Museum",
        src: logo("Website stuff-19.svg"),
        zoom: 1.05
    },
    {
        name: "African Fresh Market",
        src: logo("Website stuff-20.svg"),
        zoom: 0.97
    },
    {
        name: "ApplyingA",
        src: logo("Website stuff-21.svg"),
        zoom: 1.1
    }
];

function Footer() {
    const footerRef = useRef(null);

    /* Re-plays the entrance animation every time the footer
       scrolls into view. */
    useEffect(() => {
        const root = footerRef.current;
        if (!root) return undefined;

        const items = root.querySelectorAll("[data-footer-reveal]");

        if (!("IntersectionObserver" in window)) {
            items.forEach((el) => el.classList.add("is-visible"));
            return undefined;
        }

        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    entry.target.classList.toggle(
                        "is-visible",
                        entry.isIntersecting
                    );
                });
            },
            { threshold: 0.15 }
        );

        items.forEach((el) => observer.observe(el));

        return () => observer.disconnect();
    }, []);

    const scrollToTop = () => {
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    return (
        <footer className="isonga-footer" ref={footerRef}>

            {/* TRUSTED BY */}
            <section
                className="dreamaz-trusted"
                aria-labelledby="trusted-by-heading"
            >
                <div className="dreamaz-trusted-inner">
                    <div
                        className="dreamaz-trusted-heading"
                        data-footer-reveal
                    >
                        <span>OUR PARTNERS</span>
                        <h2 id="trusted-by-heading">Trusted by</h2>
                    </div>

                    <ul className="dreamaz-trusted-grid">
                        {TRUSTED_BY.map((item, index) => (
                            <li
                                key={item.name}
                                className="dreamaz-trusted-item"
                                data-footer-reveal
                                style={{ "--d": `${index * 90}ms` }}
                            >
                                <img
                                    src={item.src}
                                    alt={item.name}
                                    title={item.name}
                                    loading="lazy"
                                    style={{ "--zoom": item.zoom }}
                                />
                            </li>
                        ))}
                    </ul>
                </div>
            </section>

            {/* MAIN FOOTER */}
            <div className="isonga-footer-container">

                {/* BRAND */}
                <div
                    className="isonga-footer-brand"
                    data-footer-reveal
                >
                    <h2>
                        Dreamaz<span>Ink</span>
                    </h2>

                    <p>
                        Original Rwandan-inspired artwork, printed on
                        premium apparel and made to be worn with pride.
                        Discover art that tells a story.
                    </p>

                    <Link to="/about" className="isonga-footer-cta">
                        Our Story
                        <span aria-hidden="true">↗</span>
                    </Link>
                </div>

                {/* QUICK LINKS */}
                <div
                    className="isonga-footer-links"
                    data-footer-reveal
                    style={{ "--d": "100ms" }}
                >
                    <h3>Explore</h3>
                    <Link to="/">Home</Link>
                    <Link to="/fashion">Fashion</Link>
                    <Link to="/accessories">Accessories</Link>
                    <Link to="/prints">Prints</Link>
                </div>

                {/* MARKETPLACE */}
                <div
                    className="isonga-footer-links"
                    data-footer-reveal
                    style={{ "--d": "200ms" }}
                >
                    <h3>Marketplace</h3>
                    <Link to="/login">Buyer Account</Link>
                </div>

                {/* INFORMATION */}
                <div
                    className="isonga-footer-links"
                    data-footer-reveal
                    style={{ "--d": "300ms" }}
                >
                    <h3>Information</h3>
                    <Link to="/about">About Us</Link>
                    <Link to="/privacy">Privacy Policy</Link>
                </div>

            </div>

            {/* BOTTOM BAR */}
            <div className="isonga-footer-bottom">
                <p>
                    © {new Date().getFullYear()} Dreamaz Ink.
                    All rights reserved.
                </p>

                <p>
                    Discover Art That Tells a Story.
                </p>

                <button
                    type="button"
                    className="isonga-footer-top"
                    onClick={scrollToTop}
                    aria-label="Back to top"
                >
                    Back to top ↑
                </button>
            </div>

        </footer>
    );
}

export default Footer;