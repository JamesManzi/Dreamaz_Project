import { useEffect, useRef, useState } from "react";
import Navbar from "./Navbar";
import Footer from "./Footer";
import api from "./api";
import "./About.css";
import CustomCursor from "./CustomCursor";

/* =========================================================
   IMAGES
   All files live in: public/DreamazImages
   If a file name differs on your disk, change it here only.
========================================================= */

const IMG = (file) => `/DreamazImages/${file}`;

const IMAGES = {
    home: IMG("tee-home.jpg"),
    aceFront: IMG("tee-ace-front.jpg"),
    acesBack: IMG("tee-aces-back.jpg"),
    horns: IMG("tee-horns-1.jpg"),
    hornsAlt: IMG("tee-horns-2.jpg"),
    cultureFlow: IMG("tee-culture-flow.jpg"),
    cultureFlowClose: IMG("tee-culture-flow-close.jpg"),
    cardsBox: IMG("cards-box.jpg"),
    cardsJoker: IMG("cards-joker.jpg"),
    cardsFall: IMG("cards-fall.jpg")
};

/* =========================================================
   CONTENT
========================================================= */

const HERO_SLIDES = [
    IMAGES.cultureFlow,
    IMAGES.horns,
    IMAGES.aceFront,
    IMAGES.home
];

const MARQUEE_WORDS = [
    "CULTURE",
    "HERITAGE",
    "STORYTELLING",
    "WEARABLE ART",
    "RWANDA",
    "DREAMAZ INK"
];

const PILLARS = [
    {
        number: "01",
        title: "Rooted in Rwanda",
        text: "Our motifs are drawn from Rwandan patterns, landscapes, cattle symbolism and everyday heritage, then redrawn in a clean, modern line."
    },
    {
        number: "02",
        title: "Art You Can Wear",
        text: "Every design starts as an original illustration and is printed on premium heavyweight tees cut in a relaxed, oversized fit."
    },
    {
        number: "03",
        title: "Made to Last",
        text: "Soft cotton, careful printing and limited runs mean each piece feels personal, lasts longer and never looks mass produced."
    }
];

const STATS = [
    { value: 6, suffix: "+", label: "Signature Designs" },
    { value: 54, suffix: "", label: "Cards in Our Deck" },
    { value: 3, suffix: "", label: "Core Colourways" },
    { value: 100, suffix: "%", label: "Original Artwork" }
];

const ARTWORKS = [
    {
        title: "No Place Like Home",
        category: "Graphic Tee / White",
        image: IMAGES.home,
        description:
            "A north-pointing arrow rises above a layered mountain-and-acacia landscape, while a compass-like road curves beneath it. The design reads as a map of belonging: wherever you travel, home is the direction you keep returning to. The handwritten line at the hem completes the story.",
        details: ["Front print", "Landscape + compass", "Charcoal on white"]
    },
    {
        title: "The Ace Lineage",
        category: "Graphic Tee / Cream",
        image: IMAGES.aceFront,
        description:
            "A quiet vertical column of symbols: the letter A, a spade filled with traditional woven patterns, a horned cattle head, and a single fine line that falls like a thread. It is minimal on purpose, a chest print that rewards a closer look.",
        details: ["Chest print", "Heritage symbols", "Ink on cream"]
    },
    {
        title: "Four Aces",
        category: "Back Print / Cream",
        image: IMAGES.acesBack,
        description:
            "Four aces fanned across the upper back with a soft paint-drip finish below. Each card carries a different suit, a nod to luck, skill and the hand you are dealt. A small Culture Flow mark sits at the collar as a finishing signature.",
        details: ["Back print", "Illustrated cards", "Colour accents"]
    },
    {
        title: "Horn Circle",
        category: "Graphic Tee / Stone Grey",
        image: IMAGES.horns,
        description:
            "A geometric medallion inspired by traditional Rwandan weaving sits at the centre, surrounded by a ring of cattle horn motifs. The pattern radiates outward like a sun, symbolising community, strength and continuity.",
        details: ["Centre print", "Radial pattern", "Tone on tone"]
    },
    {
        title: "Culture Flow King",
        category: "Signature Tee / White",
        image: IMAGES.cultureFlow,
        description:
            "Bold script lettering meets a fine-line King of Clubs drawn from our Rwandan playing card collection. It is the clearest statement of what Dreamaz Ink stands for: culture that moves, evolves and is worn with pride.",
        details: ["Front print", "Script + illustration", "Dark grey on white"]
    },
    {
        title: "Horn Circle, Wide Fit",
        category: "Graphic Tee / Stone Grey",
        image: IMAGES.hornsAlt,
        description:
            "The same medallion shown on our relaxed oversized cut. The wide shoulders and drop sleeve give the radial artwork room to breathe, making it an easy everyday piece that still starts conversations.",
        details: ["Oversized fit", "Heavyweight cotton", "Unisex"]
    }
];

/* =========================================================
   COUNTER
   Counts up every time it scrolls into view.
========================================================= */

const Counter = ({ value, suffix = "" }) => {
    const ref = useRef(null);
    const [display, setDisplay] = useState(0);

    useEffect(() => {
        const node = ref.current;
        if (!node) return undefined;

        let frame;

        const run = () => {
            const duration = 1600;
            const start = performance.now();

            const tick = (now) => {
                const t = Math.min(1, (now - start) / duration);
                const eased = 1 - Math.pow(1 - t, 3);
                setDisplay(Math.round(value * eased));
                if (t < 1) frame = requestAnimationFrame(tick);
            };

            cancelAnimationFrame(frame);
            frame = requestAnimationFrame(tick);
        };

        if (!("IntersectionObserver" in window)) {
            setDisplay(value);
            return undefined;
        }

        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    run();
                } else {
                    cancelAnimationFrame(frame);
                    setDisplay(0);
                }
            },
            { threshold: 0.4 }
        );

        observer.observe(node);

        return () => {
            cancelAnimationFrame(frame);
            observer.disconnect();
        };
    }, [value]);

    return (
        <span ref={ref}>
            {display}
            {suffix}
        </span>
    );
};

/* =========================================================
   ABOUT PAGE
========================================================= */

const About = () => {
    const [sending, setSending] = useState(false);
    const [slide, setSlide] = useState(0);
    const [scrollProgress, setScrollProgress] = useState(0);
    const [showTopButton, setShowTopButton] = useState(false);

    const [formData, setFormData] = useState({
        name: "",
        email: "",
        phone: "",
        subject: "",
        message: ""
    });

    const [formMessage, setFormMessage] = useState({
        type: "",
        text: ""
    });

    const pageRef = useRef(null);

    /* HERO SLIDESHOW */

    useEffect(() => {
        const timer = setInterval(() => {
            setSlide((current) => (current + 1) % HERO_SLIDES.length);
        }, 4500);

        return () => clearInterval(timer);
    }, []);

    /* SCROLL PROGRESS, BACK TO TOP AND PARALLAX */

    useEffect(() => {
        let ticking = false;

        const handleScroll = () => {
            if (ticking) return;
            ticking = true;

            window.requestAnimationFrame(() => {
                const scrollable =
                    document.documentElement.scrollHeight -
                    window.innerHeight;

                const progress =
                    scrollable > 0
                        ? (window.scrollY / scrollable) * 100
                        : 0;

                setScrollProgress(Math.min(100, Math.max(0, progress)));
                setShowTopButton(window.scrollY > 450);

                if (pageRef.current) {
                    pageRef.current.style.setProperty(
                        "--parallax",
                        `${Math.min(window.scrollY, 900) * 0.18}px`
                    );
                }

                ticking = false;
            });
        };

        window.addEventListener("scroll", handleScroll, { passive: true });
        handleScroll();

        return () => window.removeEventListener("scroll", handleScroll);
    }, []);

    /* SCROLL REVEAL
       Elements animate in every time they enter the screen
       and reset when they leave, so the page feels alive
       each time the visitor scrolls through it. */

    useEffect(() => {
        const elements = document.querySelectorAll(
            ".dreamaz-about [data-reveal]"
        );

        if (!("IntersectionObserver" in window)) {
            elements.forEach((el) => el.classList.add("is-visible"));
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
            {
                threshold: 0.12,
                rootMargin: "0px 0px -40px 0px"
            }
        );

        elements.forEach((el) => observer.observe(el));

        return () => observer.disconnect();
    }, []);

    /* CONTACT FORM */

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((previous) => ({ ...previous, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (sending) return;

        setSending(true);
        setFormMessage({ type: "", text: "" });

        try {
            const res = await api.post("/sendContactMessage", formData);

            if (res.data?.success) {
                setFormMessage({
                    type: "success",
                    text:
                        res.data.message ||
                        "Your message has been sent successfully. Thank you for contacting us!"
                });

                setFormData({
                    name: "",
                    email: "",
                    phone: "",
                    subject: "",
                    message: ""
                });
            } else {
                setFormMessage({
                    type: "error",
                    text:
                        res.data?.message ||
                        "We could not send your message. Please try again."
                });
            }
        } catch (error) {
            console.error(
                "Sending Contact Message Error:",
                error.response?.data || error.message
            );

            setFormMessage({
                type: "error",
                text:
                    error.response?.data?.message ||
                    "Something went wrong. Please try again later."
            });
        } finally {
            setSending(false);
        }
    };

    /* SCROLL ACTIONS */

    const scrollToSection = (id) => {
        document
            .getElementById(id)
            ?.scrollIntoView({ behavior: "smooth", block: "start" });
    };

    const scrollToTop = () => {
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    /* RENDER */

    return (
        <div className="dreamaz-about" ref={pageRef}>
            <Navbar />
            <CustomCursor/>

            <div
                className="dreamaz-scroll-progress"
                style={{ width: `${scrollProgress}%` }}
                aria-hidden="true"
            />

            {/* ================= HERO ================= */}

            <section className="dreamaz-hero">
                <div className="dreamaz-hero-glow" aria-hidden="true" />

                <div className="dreamaz-hero-layout">
                    <div className="dreamaz-hero-content">
                        <span className="dreamaz-hero-eyebrow">
                            ABOUT DREAMAZ INK
                        </span>

                        <h1>
                            <span className="dreamaz-line">
                                <em>Culture,</em>
                            </span>
                            <span className="dreamaz-line">
                                <em>Drawn &amp; Worn.</em>
                            </span>
                        </h1>

                        <p>
                            Dreamaz Ink is a Rwandan art and apparel brand
                            turning heritage, landscape and storytelling
                            into original illustrations, printed on tees
                            and playing cards made to be kept.
                        </p>

                        <div className="dreamaz-hero-actions">
                            <button
                                type="button"
                                className="dreamaz-btn dreamaz-btn-primary"
                                onClick={() => scrollToSection("artwork")}
                            >
                                View Our Artwork
                                <span aria-hidden="true">↗</span>
                            </button>

                            <button
                                type="button"
                                className="dreamaz-btn dreamaz-btn-ghost"
                                onClick={() => scrollToSection("contact")}
                            >
                                Get in Touch
                            </button>
                        </div>
                    </div>

                    <div className="dreamaz-hero-visual">
                        <div className="dreamaz-hero-frame">
                            {HERO_SLIDES.map((src, index) => (
                                <img
                                    key={src}
                                    src={src}
                                    alt="Dreamaz Ink apparel"
                                    className={
                                        index === slide ? "active" : ""
                                    }
                                    fetchPriority={
                                        index === 0 ? "high" : "auto"
                                    }
                                />
                            ))}

                            <div className="dreamaz-hero-dots">
                                {HERO_SLIDES.map((_, index) => (
                                    <button
                                        type="button"
                                        key={index}
                                        className={
                                            index === slide ? "active" : ""
                                        }
                                        onClick={() => setSlide(index)}
                                        aria-label={`Show image ${index + 1}`}
                                    />
                                ))}
                            </div>
                        </div>

                        <div className="dreamaz-hero-badge">
                            <strong>Est.</strong>
                            <span>Kigali, Rwanda</span>
                        </div>

                        <div className="dreamaz-hero-chip">
                            <img src={IMAGES.cardsJoker} alt="" />
                            <span>Rwandan Playing Cards</span>
                        </div>
                    </div>
                </div>

                <div className="dreamaz-hero-bottom">
                    <span>CREATIVITY. CULTURE. ART.</span>
                    <span>SCROLL TO EXPLORE ↓</span>
                </div>
            </section>

            {/* ================= MARQUEE ================= */}

            <div className="dreamaz-marquee" aria-hidden="true">
                <div className="dreamaz-marquee-track">
                    {[...MARQUEE_WORDS, ...MARQUEE_WORDS, ...MARQUEE_WORDS].map(
                        (word, index) => (
                            <span key={index}>
                                {word} <i>✦</i>
                            </span>
                        )
                    )}
                </div>
            </div>

            {/* ================= OUR STORY ================= */}

            <section className="dreamaz-story-section" id="story">
                <div className="dreamaz-story-grid">
                    <div className="dreamaz-story-images" data-reveal="left">
                        <div className="dreamaz-story-img dreamaz-story-img-main">
                            <img
                                src={IMAGES.cultureFlowClose}
                                alt="Culture Flow King of Clubs tee"
                                loading="lazy"
                            />
                        </div>

                        <div className="dreamaz-story-img dreamaz-story-img-small">
                            <img
                                src={IMAGES.acesBack}
                                alt="Four aces back print"
                                loading="lazy"
                            />
                        </div>
                    </div>

                    <div className="dreamaz-story-text" data-reveal="right">
                        <span className="dreamaz-section-eyebrow">
                            OUR STORY
                        </span>

                        <h2>
                            Where Heritage Meets
                            <span> Modern Design.</span>
                        </h2>

                        <p>
                            Dreamaz Ink began with a simple idea: Rwandan
                            culture deserves to be seen in everyday life,
                            not only in museums or on special occasions.
                            We transform traditional patterns, cattle
                            symbolism, landscapes and card-game folklore
                            into refined illustrations.
                        </p>

                        <p>
                            Each design is drawn by hand, simplified into
                            clean fine lines and printed with care on soft,
                            heavyweight cotton. The result is clothing that
                            carries a story, whether you wear it to class,
                            to work or out with friends.
                        </p>

                        <div className="dreamaz-signature">
                            <span>Culture Flow</span>
                            <small>The Dreamaz Ink philosophy</small>
                        </div>
                    </div>
                </div>

                <div className="dreamaz-pillars">
                    {PILLARS.map((pillar, index) => (
                        <article
                            className="dreamaz-pillar"
                            key={pillar.number}
                            data-reveal
                            style={{ "--d": `${index * 120}ms` }}
                        >
                            <span className="dreamaz-pillar-number">
                                {pillar.number}
                            </span>
                            <h3>{pillar.title}</h3>
                            <p>{pillar.text}</p>
                        </article>
                    ))}
                </div>
            </section>

            {/* ================= STATS ================= */}

            <section className="dreamaz-stats">
                {STATS.map((stat, index) => (
                    <div
                        className="dreamaz-stat"
                        key={stat.label}
                        data-reveal
                        style={{ "--d": `${index * 100}ms` }}
                    >
                        <strong>
                            <Counter
                                value={stat.value}
                                suffix={stat.suffix}
                            />
                        </strong>
                        <span>{stat.label}</span>
                    </div>
                ))}
            </section>

            {/* ================= ARTWORK ================= */}

            <section className="dreamaz-artwork-section" id="artwork">
                <div className="dreamaz-section-intro" data-reveal>
                    <span className="dreamaz-section-eyebrow">
                        THE COLLECTION
                    </span>

                    <h2>
                        Our Signature <span>Artwork</span>
                    </h2>

                    <p>
                        A closer look at the designs that define Dreamaz
                        Ink, and the stories behind each one.
                    </p>
                </div>

                <div className="dreamaz-artwork-list">
                    {ARTWORKS.map((art, index) => (
                        <article
                            className={`dreamaz-artwork ${
                                index % 2 !== 0 ? "reverse" : ""
                            }`}
                            key={art.title}
                        >
                            <div
                                className="dreamaz-artwork-media"
                                data-reveal={
                                    index % 2 === 0 ? "left" : "right"
                                }
                            >
                                <div className="dreamaz-artwork-frame">
                                    <img
                                        src={art.image}
                                        alt={art.title}
                                        loading="lazy"
                                    />

                                    <span className="dreamaz-artwork-number">
                                        {String(index + 1).padStart(2, "0")}
                                    </span>
                                </div>
                            </div>

                            <div
                                className="dreamaz-artwork-content"
                                data-reveal={
                                    index % 2 === 0 ? "right" : "left"
                                }
                            >
                                <span className="dreamaz-artwork-label">
                                    ARTWORK /{" "}
                                    {String(index + 1).padStart(2, "0")}
                                </span>

                                <h3>{art.title}</h3>

                                <span className="dreamaz-artwork-category">
                                    {art.category}
                                </span>

                                <p>{art.description}</p>

                                <ul className="dreamaz-artwork-tags">
                                    {art.details.map((detail) => (
                                        <li key={detail}>{detail}</li>
                                    ))}
                                </ul>
                            </div>
                        </article>
                    ))}
                </div>
            </section>

            {/* ================= PLAYING CARDS ================= */}

            <section className="dreamaz-cards-section" id="cards">
                <div className="dreamaz-cards-intro" data-reveal>
                    <span className="dreamaz-section-eyebrow">
                        SPECIAL PROJECT
                    </span>

                    <h2>
                        Rwandan <span>Playing Cards</span>
                    </h2>

                    <p>
                        A full deck redesigned with Rwandan identity. Kings
                        wear traditional headwear, the joker carries a
                        spear and a horn, suits are rebuilt from woven
                        patterns, and the card back radiates cattle horn
                        motifs around a central medallion. The deck is the
                        source of the card illustrations you see across our
                        tees.
                    </p>
                </div>

                <div className="dreamaz-cards-gallery">
                    <figure
                        className="dreamaz-cards-wide"
                        data-reveal
                    >
                        <img
                            src={IMAGES.cardsBox}
                            alt="Rwandan playing cards box and King of Clubs"
                            loading="lazy"
                        />
                        <figcaption>
                            The box and King of Clubs
                        </figcaption>
                    </figure>

                    <figure
                        className="dreamaz-cards-tall"
                        data-reveal
                        style={{ "--d": "120ms" }}
                    >
                        <img
                            src={IMAGES.cardsJoker}
                            alt="Rwandan playing cards joker"
                            loading="lazy"
                        />
                        <figcaption>The Joker</figcaption>
                    </figure>

                    <figure
                        className="dreamaz-cards-tall"
                        data-reveal
                        style={{ "--d": "240ms" }}
                    >
                        <img
                            src={IMAGES.cardsFall}
                            alt="Rwandan playing cards falling from the box"
                            loading="lazy"
                        />
                        <figcaption>Card backs and number cards</figcaption>
                    </figure>
                </div>
            </section>

            {/* ================= CONTACT ================= */}

            <section className="dreamaz-contact-section" id="contact">
                <div className="dreamaz-contact-container">
                    <div
                        className="dreamaz-contact-info"
                        data-reveal="left"
                    >
                        <span className="dreamaz-section-eyebrow">
                            LET'S CONNECT
                        </span>

                        <h2>
                            Have Something
                            <span> In Mind?</span>
                        </h2>

                        <p className="dreamaz-contact-description">
                            Questions about an order, a custom design or a
                            collaboration? We would love to hear from you.
                            Send us a message and we will respond quickly.
                        </p>

                        <div className="dreamaz-contact-details">
                            <div className="dreamaz-contact-detail">
                                <div className="dreamaz-contact-icon">✉</div>
                                <div>
                                    <span>Email Us</span>
                                    <a href="mailto:your-email@example.com">
                                        DreamazInk@example.com
                                    </a>
                                </div>
                            </div>

                            <div className="dreamaz-contact-detail">
                                <div className="dreamaz-contact-icon">☎</div>
                                <div>
                                    <span>Call Us</span>
                                    <a href="tel:+250788845123">
                                        +250788845123
                                    </a>
                                </div>
                            </div>
                        </div>

                        <div className="dreamaz-contact-note">
                            <span>✦</span>
                            <p>
                                Every great collaboration starts with a
                                conversation.
                            </p>
                        </div>
                    </div>

                    <div
                        className="dreamaz-contact-form-wrapper"
                        data-reveal="right"
                    >
                        <div className="dreamaz-contact-form-heading">
                            <span>GET IN TOUCH</span>
                            <h3>Send Us A Message</h3>
                            <p>
                                Fill in the form below and we will get back
                                to you.
                            </p>
                        </div>

                        {formMessage.text && (
                            <div
                                className={`dreamaz-form-message ${formMessage.type}`}
                                role="status"
                            >
                                {formMessage.text}
                            </div>
                        )}

                        <form
                            className="dreamaz-contact-form"
                            onSubmit={handleSubmit}
                        >
                            <div className="dreamaz-form-row">
                                <div className="dreamaz-form-group">
                                    <label htmlFor="contact-name">
                                        Full Name
                                    </label>
                                    <input
                                        id="contact-name"
                                        type="text"
                                        name="name"
                                        placeholder="Enter your name"
                                        value={formData.name}
                                        onChange={handleChange}
                                        autoComplete="name"
                                        required
                                    />
                                </div>

                                <div className="dreamaz-form-group">
                                    <label htmlFor="contact-email">
                                        Email Address
                                    </label>
                                    <input
                                        id="contact-email"
                                        type="email"
                                        name="email"
                                        placeholder="Enter your email"
                                        value={formData.email}
                                        onChange={handleChange}
                                        autoComplete="email"
                                        required
                                    />
                                </div>
                            </div>

                            <div className="dreamaz-form-row">
                                <div className="dreamaz-form-group">
                                    <label htmlFor="contact-phone">
                                        Phone Number
                                    </label>
                                    <input
                                        id="contact-phone"
                                        type="tel"
                                        name="phone"
                                        placeholder="Enter your phone number"
                                        value={formData.phone}
                                        onChange={handleChange}
                                        autoComplete="tel"
                                    />
                                </div>

                                <div className="dreamaz-form-group">
                                    <label htmlFor="contact-subject">
                                        Subject
                                    </label>
                                    <input
                                        id="contact-subject"
                                        type="text"
                                        name="subject"
                                        placeholder="What is this about?"
                                        value={formData.subject}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>
                            </div>

                            <div className="dreamaz-form-group">
                                <label htmlFor="contact-message">
                                    Your Message
                                </label>
                                <textarea
                                    id="contact-message"
                                    name="message"
                                    placeholder="Write your message here..."
                                    rows="6"
                                    value={formData.message}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <button
                                type="submit"
                                className="dreamaz-contact-submit"
                                disabled={sending}
                            >
                                {sending ? (
                                    <>
                                        <span className="dreamaz-button-spinner" />
                                        Sending...
                                    </>
                                ) : (
                                    <>
                                        Send Message
                                        <span aria-hidden="true">↗</span>
                                    </>
                                )}
                            </button>
                        </form>
                    </div>
                </div>
            </section>

            {showTopButton && (
                <button
                    type="button"
                    className="dreamaz-back-to-top"
                    onClick={scrollToTop}
                    aria-label="Back to top"
                >
                    ↑
                </button>
            )}

            <Footer />
        </div>
    );
};

export default About;