import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
    FaArrowRight,
    FaArrowUpRightFromSquare
} from "react-icons/fa6";

import api from "../api";
import Footer from "../components/Footer";
import "../styles/About.css";
import CustomCursor from "../components/CustomCursor";

// ADD REAL DREAMAZ INK PEOPLE HERE. A team stays hidden until it has members.
// Example:
// { name: "Real Name", role: "Painter", image: "/team/real-name.jpg", description: "What they do." }
// Without a photo, the card shows the person's initials.
const teams = [
    { title: "Leadership", note: "Guiding the vision and direction.", members: [] },
    { title: "Creative Team", note: "Turning ideas into finished work.", members: [] },
    { title: "Contributors & Supporters", note: "Everyone else who helped make this possible.", compact: true, members: [] }
];

// Fades content in when it scrolls into view.
function Reveal({ children }) {
    const ref = useRef(null);
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    setVisible(true);
                    observer.disconnect();
                }
            },
            { threshold: 0.15 }
        );
        observer.observe(ref.current);
        return () => observer.disconnect();
    }, []);

    return (
        <div ref={ref} className={visible ? "reveal visible" : "reveal"}>
            {children}
        </div>
    );
}

const getInitials = (name) =>
    name.split(" ").filter(Boolean).slice(0, 2).map((word) => word[0]).join("").toUpperCase();

function Person({ name, role, image, description }) {
    const [failed, setFailed] = useState(false);

    return (
        <article className="contributor-card">
            <div className="contributor-image">
                {image && !failed ? (
                    <img src={image} alt={name} loading="lazy" onError={() => setFailed(true)} />
                ) : (
                    <span aria-hidden="true">{getInitials(name)}</span>
                )}
            </div>
            <div className="contributor-info">
                <h4>{name}</h4>
                <span>{role}</span>
                {description && <p>{description}</p>}
            </div>
        </article>
    );
}

// Big scroll showcase built from Dreamaz Ink's own product images.
function Showcase() {
    const ref = useRef(null);
    const [slides, setSlides] = useState([]);
    const [active, setActive] = useState(0);

    useEffect(() => {
        const fetchSlides = async () => {
            try {
                const response = await api.get("/getProducts");

                setSlides(
                    (response.data.products || [])
                        .filter((product) => product.files?.[0]?.type === "image")
                        .slice(0, 7)
                );
            } catch (error) {
                console.error("Showcase error:", error);
            }
        };

        fetchSlides();
    }, []);

    useEffect(() => {
        if (slides.length === 0) return;

        const onScroll = () => {
            const { top, height } = ref.current.getBoundingClientRect();
            const distance = Math.max(height - window.innerHeight, 1);
            const progress = Math.min(Math.max(-top / distance, 0), 1);
            setActive(Math.min(Math.floor(progress * slides.length), slides.length - 1));
        };

        onScroll();
        window.addEventListener("scroll", onScroll, { passive: true });
        window.addEventListener("resize", onScroll);
        return () => {
            window.removeEventListener("scroll", onScroll);
            window.removeEventListener("resize", onScroll);
        };
    }, [slides]);

    if (slides.length === 0) return null;

    return (
        <section className="showcase" ref={ref} style={{ height: `${slides.length * 100}vh` }}>
            <div className="showcase-stage">
                {slides.map((slide, index) => (
                    <figure key={slide._id} className={index === active ? "showcase-slide active" : "showcase-slide"}>
                        <img src={slide.files[0].url} alt={slide.name} />
                        <figcaption>
                            <span>
                                {String(index + 1).padStart(2, "0")} / {String(slides.length).padStart(2, "0")}
                            </span>
                            <h2>{slide.name}</h2>
                        </figcaption>
                    </figure>
                ))}
            </div>
        </section>
    );
}

function About() {
    const activeTeams = teams.filter((team) => team.members.length > 0);

    return (
        <div className="about-page">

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

                    <Reveal>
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
                    </Reveal>
                </section>

                {/* SHOWCASE */}
                <Showcase />

                {/* CONTRIBUTORS */}
                {activeTeams.length > 0 && (
                    <section className="about-contributors">
                        <div className="about-section-label">
                            <span>02 / THE PEOPLE BEHIND THE BRAND</span>
                            <span>OUR CONTRIBUTORS</span>
                        </div>

                        <Reveal>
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
                        </Reveal>

                        {activeTeams.map((team) => (
                            <div className="contributor-team" key={team.title}>
                                <div className="contributor-team-header">
                                    <h3>{team.title}</h3>
                                    <p>{team.note}</p>
                                </div>

                                <div className={team.compact ? "contributors-grid compact" : "contributors-grid"}>
                                    {team.members.map((person, index) => (
                                        <Reveal key={`${team.title}-${index}`}>
                                            <Person {...person} />
                                        </Reveal>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </section>
                )}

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
            <CustomCursor/>
        </div>
    );
}

export default About;