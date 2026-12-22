
import { useState } from "react";
import { Link } from "react-router-dom";
import emailjs from "@emailjs/browser";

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
import CustomCursor from "../components/CustomCursor";

import "../styles/Contact.css";

function Contact() {

    const [formData, setFormData] = useState({
        name: "",
        email: "",
        subject: "",
        projectType: "",
        message: ""
    });

    const [loading, setLoading] = useState(false);
    const [responseMessage, setResponseMessage] = useState("");
    const [responseType, setResponseType] = useState("");

    // Handle form inputs
    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((previousData) => ({
            ...previousData,
            [name]: value
        }));
    };

    // Submit contact form
    const handleSubmit = async (e) => {
        e.preventDefault();

        if (loading) return;

        setLoading(true);
        setResponseMessage("");

        try {

            await emailjs.send(
                "YOUR_SERVICE_ID",
                "YOUR_TEMPLATE_ID",
                {
                    name: formData.name,
                    email: formData.email,
                    subject: formData.subject,
                    projectType: formData.projectType,
                    message: formData.message,
                    to_email: "dreamazink@gmail.com"
                },
                {
                    publicKey: "YOUR_PUBLIC_KEY"
                }
            );

            setResponseType("success");

            setResponseMessage(
                "Thank you for contacting Dreamaz Ink! Your message has been sent successfully."
            );

            setFormData({
                name: "",
                email: "",
                subject: "",
                projectType: "",
                message: ""
            });

        } catch (error) {

            console.error("EmailJS Error:", error);

            setResponseType("error");

            setResponseMessage(
                "Sorry, we could not send your message. Please try again later."
            );

        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="contact-page">

            <Navbar />

            <main>

                {/* HERO SECTION */}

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

                    {/* CONTACT INFORMATION */}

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


                        {/* CONTACT DETAILS */}

                        <div className="contact-details">

                            <a href="mailto:dreamazink@gmail.com">

                                <FaEnvelope />

                                <span>
                                    <small>EMAIL US</small>
                                    dreamazink@gmail.com
                                </span>

                            </a>


                            <a href="tel:+250788757321">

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


                        {/* SOCIAL LINKS */}

                        <div className="contact-socials">

                            <span>FOLLOW OUR JOURNEY</span>

                            <div>

                                <a
                                    href="https://www.instagram.com/"
                                    target="_blank"
                                    rel="noreferrer"
                                    aria-label="Instagram"
                                >
                                    <FaInstagram />
                                </a>


                                <a
                                    href="https://www.linkedin.com/"
                                    target="_blank"
                                    rel="noreferrer"
                                    aria-label="LinkedIn"
                                >
                                    <FaLinkedin />
                                </a>

                            </div>

                        </div>

                    </div>


                    {/* CONTACT FORM */}

                    <form
                        className="contact-form"
                        onSubmit={handleSubmit}
                    >

                        <span className="contact-label">
                            SEND US A MESSAGE
                        </span>

                        <h3>Tell us about your idea.</h3>


                        {/* NAME AND EMAIL */}

                        <div className="contact-form-row">

                            <div className="contact-field">

                                <label htmlFor="name">
                                    Full name
                                </label>

                                <input
                                    id="name"
                                    type="text"
                                    name="name"
                                    value={formData.name}
                                    onChange={handleChange}
                                    placeholder="Your name"
                                    autoComplete="name"
                                    maxLength={100}
                                    required
                                />

                            </div>


                            <div className="contact-field">

                                <label htmlFor="email">
                                    Email address
                                </label>

                                <input
                                    id="email"
                                    type="email"
                                    name="email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    placeholder="you@example.com"
                                    autoComplete="email"
                                    maxLength={254}
                                    required
                                />

                            </div>

                        </div>


                        {/* SUBJECT */}

                        <div className="contact-field">

                            <label htmlFor="subject">
                                Subject
                            </label>

                            <input
                                id="subject"
                                type="text"
                                name="subject"
                                value={formData.subject}
                                onChange={handleChange}
                                placeholder="What would you like to discuss?"
                                maxLength={150}
                                required
                            />

                        </div>


                        {/* PROJECT TYPE */}

                        <div className="contact-field">

                            <label htmlFor="projectType">
                                What are you interested in?
                            </label>

                            <select
                                id="projectType"
                                name="projectType"
                                value={formData.projectType}
                                onChange={handleChange}
                                required
                            >

                                <option value="">
                                    Select an option
                                </option>

                                <option value="Artwork">
                                    Artwork
                                </option>

                                <option value="Custom Creation">
                                    Custom creation
                                </option>

                                <option value="Collaboration">
                                    Collaboration
                                </option>

                                <option value="Partnership">
                                    Partnership
                                </option>

                                <option value="General Inquiry">
                                    General inquiry
                                </option>

                            </select>

                        </div>


                        {/* MESSAGE */}

                        <div className="contact-field">

                            <label htmlFor="message">
                                Your message
                            </label>

                            <textarea
                                id="message"
                                name="message"
                                value={formData.message}
                                onChange={handleChange}
                                placeholder="Tell us more about your project..."
                                rows={6}
                                maxLength={5000}
                                required
                            />

                        </div>


                        {/* RESPONSE MESSAGE */}

                        {responseMessage && (

                            <div
                                className={`contact-response ${responseType}`}
                                role="status"
                                aria-live="polite"
                            >
                                {responseMessage}
                            </div>

                        )}


                        {/* SUBMIT BUTTON */}

                        <button
                            type="submit"
                            disabled={loading}
                        >

                            {loading ? "Sending Message..." : "Send Message"}

                            {!loading && <FaArrowRight />}

                        </button>


                        <small className="contact-form-note">
                            We'll get back to you as soon as possible.
                        </small>

                    </form>

                </section>


                {/* CLOSING SECTION */}

                <section className="contact-bottom">

                    <span>HAVE SOMETHING IN MIND?</span>

                    <h2>
                        Every story starts with a conversation.
                    </h2>

                    <Link to="/works">
                        Explore our works <FaArrowRight />
                    </Link>

                </section>

            </main>


            <Footer />

            <CustomCursor />

        </div>
    );
}

export default Contact;
