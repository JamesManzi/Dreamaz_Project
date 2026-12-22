
import { Link } from "react-router-dom";
import {
    FaArrowRight,
    FaArrowUpRightFromSquare,
    FaPalette,
    FaLightbulb,
    FaHeart
} from "react-icons/fa6";

import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import "../styles/About.css";

const contributors = [
    {
        id: 1,
        name: "Contributor Name",
        role: "Founder & Creative Director",
        image: "/DreamazImages/contributor1.jpg"
    },
    {
        id: 2,
        name: "Contributor Name",
        role: "Artist & Designer",
        image: "/DreamazImages/contributor2.jpg"
    },
    {
        id: 3,
        name: "Contributor Name",
        role: "Creative Contributor",
        image: "/DreamazImages/contributor3.jpg"
    }
];

function About() {
    return (
        <div className="about-page">
            <Navbar />

            <main>
                {/* HERO */}
                <section className="about-hero">
                    <div className="about-hero-content">
                        <span className="about-eyebrow">
                            ABOUT DREAMAZ INK / OUR STORY
                        </span>

                        <h1>
                            More than art.
                            <br />
                            <i>A story in every creation.</i>
                        </h1>

                        <p>
                            We believe art is more than something you see.
                            It is something you feel, experience, and remember.
                        </p>

                        <Link to="/works" className="about-hero-link">
                            Explore our works <FaArrowRight />
                        </Link>
                    </div>

                    <div className="about-hero-bottom">
                        <span>ART THAT TELLS A STORY.</span>
                        <span>OUR CREATIVE JOURNEY</span>
                    </div>
                </section>

                {/* OUR STORY */}
                <section className="about-story">
                    <div className="about-section-label">
                        <span>01 / OUR STORY</span>
                        <span>WHO WE ARE</span>
                    </div>

                    <div className="about-story-content">
                        <h2>
                            Every creation begins
                            <br />
                            with <i>an idea.</i>
                        </h2>

                        <div className="about-story-text">
                            <p>
                                Dreamaz Ink is a creative art brand built around
                                the power of imagination, originality, and
                                storytelling.
                            </p>

                            <p>
                                We bring ideas to life through creative works
                                that express identity, emotion, culture, and
                                individual perspectives.
                            </p>

                            <p>
                                Our goal is to create work that goes beyond
                                appearance — work that connects with people
                                and leaves a lasting impression.
                            </p>
                        </div>
                    </div>
                </section>

                {/* CONTRIBUTORS */}
                <section className="about-contributors">
                    <div className="about-section-label">
                        <span>02 / THE PEOPLE BEHIND THE BRAND</span>
                        <span>OUR CONTRIBUTORS</span>
                    </div>

                    <div className="contributors-heading">
                        <h2>
                            The people behind
                            <br />
                            <i>the creativity.</i>
                        </h2>

                        <p>
                            Every great creative journey is powered by people.
                            Meet the individuals whose ideas, skills, and
                            passion contribute to the Dreamaz Ink story.
                        </p>
                    </div>

                    <div className="contributors-grid">
                        {contributors.map((person) => (
                            <article
                                className="contributor-card"
                                key={person.id}
                            >
                                <div className="contributor-image">
                                    <img
                                        src="./images/paint1.jpg"
                                        alt={person.name}
                                        loading="lazy"
                                    />
                                </div>

                                <div className="contributor-info">
                                    <div>
                                        <h3>{person.name}</h3>
                                        <span>{person.role}</span>
                                    </div>

                                    <span className="contributor-number">
                                        {String(person.id).padStart(2, "0")}
                                    </span>
                                </div>
                            </article>
                        ))}
                    </div>
                </section>

                {/* PHILOSOPHY */}
                <section className="about-philosophy">
                    <div className="about-philosophy-heading">
                        <span>03 / WHAT WE BELIEVE</span>

                        <h2>
                            Creativity has
                            <br />
                            <i>no boundaries.</i>
                        </h2>
                    </div>

                    <div className="about-values">
                        <article className="about-value">
                            <FaPalette />
                            <span>01</span>
                            <h3>Originality</h3>
                            <p>
                                Every idea deserves its own identity.
                                We value creativity and unique expression.
                            </p>
                        </article>

                        <article className="about-value">
                            <FaLightbulb />
                            <span>02</span>
                            <h3>Innovation</h3>
                            <p>
                                We explore new perspectives and creative
                                possibilities to bring ideas to life.
                            </p>
                        </article>

                        <article className="about-value">
                            <FaHeart />
                            <span>03</span>
                            <h3>Meaning</h3>
                            <p>
                                We believe the best creations communicate
                                something and connect with people.
                            </p>
                        </article>
                    </div>
                </section>

                {/* WHAT WE DO */}
                <section className="about-services">
                    <div className="about-section-label">
                        <span>04 / OUR CREATIVE WORLD</span>
                        <span>WHAT WE DO</span>
                    </div>

                    <div className="about-services-content">
                        <h2>
                            Different forms.
                            <br />
                            <i>One creative vision.</i>
                        </h2>

                        <p>
                            Explore our creative collections and discover
                            different expressions of art and design.
                        </p>

                        <div className="about-services-list">
                            <div>
                                <span>01</span>
                                <h3>Paintings & Artwork</h3>
                                <FaArrowUpRightFromSquare />
                            </div>

                            <div>
                                <span>02</span>
                                <h3>Fashion & Accessories</h3>
                                <FaArrowUpRightFromSquare />
                            </div>

                            <div>
                                <span>03</span>
                                <h3>Art Prints</h3>
                                <FaArrowUpRightFromSquare />
                            </div>

                            <div>
                                <span>04</span>
                                <h3>Creative Collections</h3>
                                <FaArrowUpRightFromSquare />
                            </div>
                        </div>
                    </div>
                </section>

                {/* MISSION AND VISION */}
                <section className="about-purpose">
                    <div>
                        <span>05 / OUR MISSION</span>

                        <h2>To make creativity meaningful.</h2>

                        <p>
                            To create and share original artistic expressions
                            that inspire people, communicate ideas, and
                            celebrate creativity.
                        </p>
                    </div>

                    <div>
                        <span>06 / OUR VISION</span>

                        <h2>To inspire through art.</h2>

                        <p>
                            To grow into a recognized creative brand known
                            for meaningful artistic expression, originality,
                            and creative storytelling.
                        </p>
                    </div>
                </section>

                {/* CTA */}
                <section className="about-cta">
                    <span>HAVE AN IDEA? LET'S CREATE.</span>

                    <h2>
                        Every great story
                        <br />
                        starts with <i>an idea.</i>
                    </h2>

                    <div className="about-cta-links">
                        <Link to="/contact">
                            Get in touch <FaArrowRight />
                        </Link>

                        <Link to="/works">
                            Discover our work <FaArrowUpRightFromSquare />
                        </Link>
                    </div>
                </section>
            </main>

            <Footer />
        </div>
    );
}

export default About;
