import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
    FaArrowRight,
    FaArrowUpRightFromSquare
} from "react-icons/fa6";

import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import "../styles/About.css";
import CustomCursor from "../components/CustomCursor";

// ADD YOUR PEOPLE HERE.
// Copy one line to add a person. The photos below are SAMPLES from randomuser.me.
// Replace them with real photos before publishing.
// If a photo is missing, the card shows the person's initials.
const teams = [
    {
        title: "Leadership",
        note: "Guiding the vision and direction.",
        members: [
            { name: "Full Name", role: "Founder & Creative Director", image: "https://randomuser.me/api/portraits/women/21.jpg" },
            { name: "Full Name", role: "Co-Founder", image: "https://randomuser.me/api/portraits/men/22.jpg" },
            { name: "Full Name", role: "Operations Manager", image: "https://randomuser.me/api/portraits/women/23.jpg" }
        ]
    },
    {
        title: "Creative Team",
        note: "Turning ideas into finished work.",
        members: [
            { name: "Full Name", role: "Artist & Designer", image: "https://randomuser.me/api/portraits/men/24.jpg" },
            { name: "Full Name", role: "Painter", image: "https://randomuser.me/api/portraits/women/25.jpg" },
            { name: "Full Name", role: "Illustrator", image: "https://randomuser.me/api/portraits/men/26.jpg" },
            { name: "Full Name", role: "Fashion Designer", image: "https://randomuser.me/api/portraits/women/27.jpg" },
            { name: "Full Name", role: "Graphic Designer", image: "https://randomuser.me/api/portraits/men/28.jpg" },
            { name: "Full Name", role: "Photographer", image: "https://randomuser.me/api/portraits/women/29.jpg" },
            { name: "Full Name", role: "Content Creator", image: "https://randomuser.me/api/portraits/men/30.jpg" },
            { name: "Full Name", role: "Web Developer", image: "https://randomuser.me/api/portraits/women/31.jpg" }
        ]
    },
    {
        title: "Contributors & Supporters",
        note: "Everyone else who helped make this possible.",
        compact: true,
        members: [
            { name: "Full Name", role: "Contribution", image: "https://randomuser.me/api/portraits/men/32.jpg" },
            { name: "Full Name", role: "Contribution", image: "https://randomuser.me/api/portraits/women/33.jpg" },
            { name: "Full Name", role: "Contribution", image: "https://randomuser.me/api/portraits/men/34.jpg" },
            { name: "Full Name", role: "Contribution", image: "https://randomuser.me/api/portraits/women/35.jpg" },
            { name: "Full Name", role: "Contribution", image: "https://randomuser.me/api/portraits/men/36.jpg" },
            { name: "Full Name", role: "Contribution", image: "https://randomuser.me/api/portraits/women/37.jpg" },
            { name: "Full Name", role: "Contribution", image: "https://randomuser.me/api/portraits/men/38.jpg" },
            { name: "Full Name", role: "Contribution", image: "https://randomuser.me/api/portraits/women/39.jpg" },
            { name: "Full Name", role: "Contribution", image: "https://randomuser.me/api/portraits/men/40.jpg" },
            { name: "Full Name", role: "Contribution", image: "https://randomuser.me/api/portraits/women/41.jpg" },
            { name: "Full Name", role: "Contribution", image: "https://randomuser.me/api/portraits/men/42.jpg" },
            { name: "Full Name", role: "Contribution", image: "https://randomuser.me/api/portraits/women/43.jpg" }
        ]
    }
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

function Person({ name, role, image, description = "Write a short description of this person and what they contributed." }) {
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
                <p>{description}</p>
            </div>
        </article>
    );
}

// Seven big images. Replace each link with your own artwork.
const showcase = [
    "Paintings", "Portraits", "Fashion", "Accessories", "Art Prints", "Collections", "Studio"
].map((title, index) => ({ title, image: `https://picsum.photos/seed/dreamaz${index + 1}/1600/1000` }));

function Showcase() {
    const ref = useRef(null);
    const [active, setActive] = useState(0);

    useEffect(() => {
        const onScroll = () => {
            const { top, height } = ref.current.getBoundingClientRect();
            const progress = Math.min(Math.max(-top / (height - window.innerHeight), 0), 1);
            setActive(Math.min(Math.floor(progress * showcase.length), showcase.length - 1));
        };
        onScroll();
        window.addEventListener("scroll", onScroll, { passive: true });
        window.addEventListener("resize", onScroll);
        return () => {
            window.removeEventListener("scroll", onScroll);
            window.removeEventListener("resize", onScroll);
        };
    }, []);

    return (
        <section className="showcase" ref={ref} style={{ height: `${showcase.length * 100}vh` }}>
            <div className="showcase-stage">
                {showcase.map((slide, index) => (
                    <figure key={slide.title} className={index === active ? "showcase-slide active" : "showcase-slide"}>
                        <img src={slide.image} alt={slide.title} />
                        <figcaption>
                            <span>
                                {String(index + 1).padStart(2, "0")} / {String(showcase.length).padStart(2, "0")}
                            </span>
                            <h2>{slide.title}</h2>
                        </figcaption>
                    </figure>
                ))}
            </div>
        </section>
    );
}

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

                    {teams.map((team) => (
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