
import { useState } from "react";
import { Link } from "react-router-dom";
import {
    FaArrowRight,
    FaEnvelope,
    FaPhone,
    FaLocationDot,
    FaInstagram,
    FaLinkedin
} from "react-icons/fa6";

import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import "../styles/Contact.css";
import CustomCursor from "../components/CustomCursor";

function Contact() {
    const [formData, setFormData] = useState({
        name: "",
        email: "",
        subject: "",
        projectType: "",
        message: ""
    });

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        // Connect this form to your backend contact endpoint.
        console.log("Contact form:", formData);
    };

    return (
        <div className="contact-page">
            <Navbar />

            <main>
                {/* HERO */}
                <section className="contact-hero">
                    <span>LET'S CONNECT / DREAMAZ INK</span>

                    <h1>
                        Let's create
                        <br />
                        something <i>meaningful.</i>
                    </h1>

                    <p>
                        Have an idea, a project, or a story to share?
                        We'd love to hear from you.
                    </p>

                    <div className="contact-hero-bottom">
                        <span>ART THAT TELLS A STORY.</span>
                        <span>GET IN TOUCH ↓</span>
                    </div>
                </section>

                {/* CONTACT SECTION */}
                <section className="contact-main">
                    <div className="contact-info">
                        <span className="contact-label">
                            START A CONVERSATION
                        </span>

                        <h2>
                            We'd love to
                            <br />
                            hear from <i>you.</i>
                        </h2>

                        <p>
                            Whether you're interested in our artwork,
                            custom creations, partnerships, or simply
                            want to say hello, get in touch.
                        </p>

                        <div className="contact-details">
                            <a href="mailto:hello@dreamazink.com">
                                <FaEnvelope />
                                <span>
                                    <small>EMAIL US</small>
                                    dreamazink@gmail.com
                                </span>
                            </a>

                            <a href="tel:+250000000000">
                                <FaPhone />
                                <span>
                                    <small>CALL US</small>
                                    +250 788757321
                                </span>
                            </a>

                            <div>
                                <FaLocationDot />
                                <span>
                                    <small>LOCATION</small>
                                    Kigali, Rwanda
                                </span>
                            </div>
                        </div>

                        <div className="contact-socials">
                            <span>FOLLOW OUR JOURNEY</span>

                            <div>
                                <a href="https://www.instagram.com/"
                                   target="_blank"
                                   rel="noreferrer"
                                   aria-label="Instagram">
                                    <FaInstagram />
                                </a>

                                <a href="https://www.linkedin.com/"
                                   target="_blank"
                                   rel="noreferrer"
                                   aria-label="LinkedIn">
                                    <FaLinkedin />
                                </a>
                            </div>
                        </div>
                    </div>

                    {/* FORM */}
                    <form
                        className="contact-form"
                        onSubmit={handleSubmit}
                    >
                        <span className="contact-label">
                            SEND US A MESSAGE
                        </span>

                        <h3>Tell us about your idea.</h3>

                        <div className="contact-form-row">
                            <div className="contact-field">
                                <label htmlFor="name">Full name</label>
                                <input
                                    id="name"
                                    name="name"
                                    value={formData.name}
                                    onChange={handleChange}
                                    placeholder="Your name"
                                    required
                                />
                            </div>

                            <div className="contact-field">
                                <label htmlFor="email">Email address</label>
                                <input
                                    id="email"
                                    name="email"
                                    type="email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    placeholder="you@example.com"
                                    required
                                />
                            </div>
                        </div>

                        <div className="contact-field">
                            <label htmlFor="subject">Subject</label>
                            <input
                                id="subject"
                                name="subject"
                                value={formData.subject}
                                onChange={handleChange}
                                placeholder="What would you like to discuss?"
                                required
                            />
                        </div>

                        <div className="contact-field">
                            <label htmlFor="projectType">What are you interested in?</label>
                            <select
                                id="projectType"
                                name="projectType"
                                value={formData.projectType}
                                onChange={handleChange}
                                required
                            >
                                <option value="">Select an option</option>
                                <option value="Artwork">Artwork</option>
                                <option value="Custom Creation">Custom creation</option>
                                <option value="Collaboration">Collaboration</option>
                                <option value="Partnership">Partnership</option>
                                <option value="General Inquiry">General inquiry</option>
                            </select>
                        </div>

                        <div className="contact-field">
                            <label htmlFor="message">Your message</label>
                            <textarea
                                id="message"
                                name="message"
                                value={formData.message}
                                onChange={handleChange}
                                placeholder="Tell us more about your project..."
                                rows="6"
                                required
                            />
                        </div>

                        <button type="submit">
                            Send Message
                            <FaArrowRight />
                        </button>

                        <small className="contact-form-note">
                            We'll get back to you as soon as possible.
                        </small>
                    </form>
                </section>

                {/* CLOSING */}
                <section className="contact-bottom">
                    <span>HAVE SOMETHING IN MIND?</span>
                    <h2>Every story starts with a conversation.</h2>
                    <Link to="/works">
                        Explore our works <FaArrowRight />
                    </Link>
                </section>
            </main>

            <Footer />
            <CustomCursor/>
        </div>
    );
}

export default Contact;
