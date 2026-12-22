import { FaArrowUp } from "react-icons/fa";
import "../styles/Footer.css";

const partners = [
    { name: "Partner 1", logo: "/Trusted%20by/logo1.svg" },
    { name: "Partner 2", logo: "/Trusted%20by/logo2.svg" },
    { name: "Partner 3", logo: "/Trusted%20by/logo3.svg" },
    { name: "Partner 4", logo: "/Trusted%20by/logo4.svg" },
    { name: "Partner 5", logo: "/Trusted%20by/logo5.svg" },
    { name: "Partner 6", logo: "/Trusted%20by/logo6.svg" },
    { name: "Partner 7", logo: "/Trusted%20by/logo7.svg" }
];

function Footer() {
    return (
        <footer className="dreamaz-footer">
            <section className="footer-main-row">
                <div className="footer-brand-left">
                    <img
                        src="/logo.svg"
                        alt="Dreamaz Ink"
                        className="footer-logo-large"
                    />
                    <p className="footer-slogan">Art that tells a story.</p>
                </div>

                <div className="footer-partners">
                    <h2 className="footer-partners-title">Trusted by</h2>

                    <div className="partner-logos">
                        {partners.map((partner) => (
                            <div className="partner-logo" key={partner.name}>
                                <img
                                    src={partner.logo}
                                    alt={partner.name}
                                />
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            <section className="footer-bottom">
                <p>
                    © {new Date().getFullYear()} Dreamaz Ink. All rights reserved.
                </p>

                <button
                    type="button"
                    className="footer-back-top"
                    onClick={() =>
                        window.scrollTo({
                            top: 0,
                            behavior: "smooth"
                        })
                    }
                >
                    Back to top <FaArrowUp />
                </button>
            </section>
        </footer>
    );
}

export default Footer;