import { useState, useEffect, useRef } from "react";
import api from "../api";
import { useMessage } from "./ShowMessage";
import "../styles/Hero.css";

const SLIDE_TIME = 6000; // milliseconds per image slide
const EXPLORE_URL = "/products"; // change to your products page

function Hero() {
    const [trendings, setTrendings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [current, setCurrent] = useState(0);
    const [paused, setPaused] = useState(false);
    const touchStart = useRef(null);

    const { showError } = useMessage();

    useEffect(() => {
        const loadTrendings = async () => {
            try {
                const res = await api.get("/loadTrendings");

                if (res.data.success) {
                    setTrendings(res.data.trendings || []);
                } else {
                    showError(res.data.message);
                }
            } catch (error) {
                console.log(error);
                showError("Error loading trending products");
            } finally {
                setLoading(false);
            }
        };

        loadTrendings();
    }, []);

    // one slide for every image and video of every product
    const slides = trendings.flatMap((trending) => {
        const files = trending.files?.filter((f) => f.type === "image" || f.type === "video") || [];

        return (files.length ? files : [null]).map((file, i) => ({
            key: `${trending._id}-${i}`,
            trending,
            file,
        }));
    });

    const total = slides.length;
    const next = () => setCurrent((c) => (c + 1) % total);
    const prev = () => setCurrent((c) => (c - 1 + total) % total);

    const handleTouchEnd = (e) => {
        const distance = e.changedTouches[0].clientX - touchStart.current;
        if (total > 1 && Math.abs(distance) > 50) {
            distance < 0 ? next() : prev();
        }
    };

    if (loading) {
        return <div className="hero-slider hero-loading" role="status" aria-label="Loading trending products" />;
    }

    if (total === 0) {
        return <p className="hero-empty">No Trending Products Found</p>;
    }

    return (
        <section
            className="hero-slider"
            onTouchStart={(e) => (touchStart.current = e.touches[0].clientX)}
            onTouchEnd={handleTouchEnd}
        >
            {slides.map(({ key, trending, file }, index) => {
                const isActive = index === current;

                return (
                    <div
                        key={key}
                        className={`slide ${isActive ? "active" : ""}`}
                        aria-hidden={!isActive}
                    >
                        {file?.type === "image" && (
                            <img className="slide-media" src={file.url} alt={trending.name} />
                        )}

                        {file?.type === "video" && isActive && (
                            <video
                                className="slide-media"
                                src={file.url}
                                autoPlay
                                muted
                                playsInline
                                loop={total === 1}
                                onEnded={next}
                            />
                        )}

                        <div className="slide-shade" />

                        {isActive && (
                            <div
                                className="slide-content"
                                onMouseEnter={() => setPaused(true)}
                                onMouseLeave={() => setPaused(false)}
                            >
                                <span className="slide-category">{trending.category}</span>
                                <h1>{trending.name}</h1>
                                <p>{trending.description}</p>
                                <a className="explore-btn" href={EXPLORE_URL}>
                                    Explore more <span aria-hidden="true">→</span>
                                </a>
                            </div>
                        )}
                    </div>
                );
            })}

            {total > 1 && (
                <>
                    <button type="button" className="arrow left" onClick={prev} aria-label="Previous slide">
                        ‹
                    </button>
                    <button type="button" className="arrow right" onClick={next} aria-label="Next slide">
                        ›
                    </button>

                    <div className="progress">
                        {slides.map(({ key, file }, index) => {
                            const isVideo = file?.type === "video";

                            return (
                                <button
                                    type="button"
                                    key={key}
                                    className={index === current ? "active" : ""}
                                    onClick={() => setCurrent(index)}
                                    aria-label={`Go to slide ${index + 1}`}
                                >
                                    {index === current && (
                                        <span
                                            className={isVideo ? "full" : "fill"}
                                            style={{
                                                animationDuration: `${SLIDE_TIME}ms`,
                                                animationPlayState: paused ? "paused" : "running",
                                            }}
                                            // when the bar is full, go to the next slide
                                            onAnimationEnd={next}
                                        />
                                    )}
                                </button>
                            );
                        })}
                    </div>
                </>
            )}
        </section>
    );
}

export default Hero;