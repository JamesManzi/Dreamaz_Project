
import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

import {
    faInstagram,
    faLinkedin
} from "@fortawesome/free-brands-svg-icons";

import { faArrowUpRightFromSquare } from "@fortawesome/free-solid-svg-icons";
import "../styles/Footer.css";

const logo = (file) => encodeURI(`/Trusted by/${file}`);

const TRUSTED_BY = [
    { name: "Isonga Market", src: logo("Website stuff-15.svg") },
    { name: "KaziEasy", src: logo("Website stuff-16.svg") },
    { name: "Some Flow", src: logo("Website stuff-17.svg") },
    { name: "Rwanda Cultural Museum", src: logo("Website stuff-19.svg") },
    { name: "African Fresh Market", src: logo("Website stuff-20.svg") },
    { name: "ApplyingA", src: logo("Website stuff-21.svg") }
];

function Footer() {
    const footerRef = useRef(null);

    useEffect(() => {
        const root = footerRef.current;
        if (!root) return;

        const items = root.querySelectorAll("[data-footer-reveal]");

        if (!("IntersectionObserver" in window)) {
            items.forEach((item) => item.classList.add("is-visible"));
            return;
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
            { threshold: 0.1 }
        );

        items.forEach((item) => observer.observe(item));

        return () => observer.disconnect();
    }, []);

    const scrollToTop = () => {
        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    };

    return (
        <footer className="dreamaz-footer" ref={footerRef}>

            {/* TRUSTED BY */}
            <section className="dreamaz-trusted">
                <div className="dreamaz-trusted-inner">

                    <div className="trusted-heading" data-footer-reveal>
                        <span className="trusted-line"></span>
                        <p className="trusted-label">TRUSTED BY</p>
                        <span className="trusted-line"></span>
                    </div>

                    <ul className="dreamaz-trusted-grid">
                        {TRUSTED_BY.map((item, index) => (
                            <li
                                key={item.name}
                                data-footer-reveal
                                style={{ "--d": `${index * 70}ms` }}
                            >
                                <img
                                    src={item.src}
                                    alt={item.name}
                                    title={item.name}
                                    loading="lazy"
                                />
                            </li>
                        ))}
                    </ul>

                </div>
            </section>

            {/* MAIN FOOTER */}
            <div className="dreamaz-footer-main">

                {/* BRAND */}
                <div className="dreamaz-footer-intro" data-footer-reveal>
                    <h2>
                        DREAMAZ<span> INK.</span>
                    </h2>

                    <p className="dreamaz-footer-slogan">
                        Art that tells a story.
                    </p>

                    <p className="dreamaz-footer-description">
                        Discover unique artwork, creative collections,
                        and original designs inspired by stories worth sharing.
                    </p>

                    <Link to="/about" className="dreamaz-footer-contact">
                        Discover our story
                        <span>↗</span>
                    </Link>
                </div>

                {/* INFORMATION */}
                <div className="dreamaz-footer-group" data-footer-reveal>
                    <h3>INFORMATION</h3>

                    <Link to="/login">My account</Link>
                    <Link to="/privacy">Privacy policy</Link>
                    <Link to="/about">About us</Link>
                </div>

                {/* SOCIAL LINKS */}
                <div className="dreamaz-footer-group" data-footer-reveal>
                    <h3>FOLLOW US</h3>

                    <a
                        href="https://www.instagram.com/"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="dreamaz-social-link"
                    >
                        <FontAwesomeIcon icon={faInstagram} />
                        Instagram
                        <FontAwesomeIcon
                            icon={faArrowUpRightFromSquare}
                            className="social-arrow"
                        />
                    </a>

                    <a
                        href="https://www.linkedin.com/company/"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="dreamaz-social-link"
                    >
                        <FontAwesomeIcon icon={faLinkedin} />
                        LinkedIn
                        <FontAwesomeIcon
                            icon={faArrowUpRightFromSquare}
                            className="social-arrow"
                        />
                    </a>
                </div>

            </div>

            {/* BOTTOM BAR */}
            <div className="dreamaz-footer-bottom">
                <p>
                    © {new Date().getFullYear()} Dreamaz Ink.
                    All rights reserved.
                </p>

                <p>ART THAT TELLS A STORY.</p>

                <button type="button" onClick={scrollToTop}>
                    BACK TO TOP ↑
                </button>
            </div>

        </footer>
    );
}

export default Footer;
