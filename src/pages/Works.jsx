import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
    FaArrowRight,
    FaArrowUpRightFromSquare,
    FaChevronLeft,
    FaChevronRight,
    FaExpand,
    FaPause,
    FaPlay,
    FaXmark
} from "react-icons/fa6";

import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import Hero from "../components/Hero";
import { useMessage } from "../components/ShowMessage";
import api from "../api";
import "../styles/Works.css";
import CustomCursor from "../components/CustomCursor";

function isVideoFile(file) {
    const type = String(file?.type || "").toLowerCase();
    const url = String(file?.url || file?.secure_url || file?.fileUrl || "");

    return (
        type === "video" ||
        type.startsWith("video/") ||
        /\.(mp4|webm|mov|m4v|ogg)(\?|#|$)/i.test(url)
    );
}

function getTrendingMedia(item) {
    const files = Array.isArray(item?.files) ? item.files : [];

    const uploadedMedia = files
        .map((file, index) => {
            const url =
                typeof file === "string"
                    ? file
                    : file?.url || file?.secure_url || file?.fileUrl;

            if (!url) return null;

            return {
                id: file?._id || file?.id || `${item._id || "work"}-${index}`,
                url,
                kind:
                    typeof file === "string"
                        ? "image"
                        : isVideoFile(file)
                            ? "video"
                            : "image",
                name:
                    typeof file === "object"
                        ? file.name || `Media ${index + 1}`
                        : `Media ${index + 1}`
            };
        })
        .filter(Boolean);

    if (uploadedMedia.length > 0) {
        return uploadedMedia;
    }

    const fallbackImages = [
        ...(Array.isArray(item?.images) ? item.images : []),
        item?.image,
        item?.thumbnail,
        item?.img
    ];

    return fallbackImages
        .map((image, index) => {
            const url =
                typeof image === "string"
                    ? image
                    : image?.url || image?.secure_url;

            if (!url) return null;

            return {
                id: `${item._id || "trending"}-fallback-${index}`,
                url,
                kind: "image",
                name: `Artwork ${index + 1}`
            };
        })
        .filter(Boolean);
}

function formatNumber(number) {
    return String(number).padStart(2, "0");
}

function Works() {
    const [trendings, setTrendings] = useState([]);
    const [loading, setLoading] = useState(true);

    const [slideIndexes, setSlideIndexes] = useState({});
    const [pausedSliders, setPausedSliders] = useState(() => new Set());
    const [expandedDescriptions, setExpandedDescriptions] = useState(
        () => new Set()
    );
    const [activeProjectIndex, setActiveProjectIndex] = useState(0);
    const [scrollProgress, setScrollProgress] = useState(0);
    const [lightbox, setLightbox] = useState(null); // { projectTitle, media, index }

    const { showError } = useMessage();
    const collectionRef = useRef(null);
    const touchStartRef = useRef({});
    const videoRefs = useRef({});

    // Load all published trendings.
    useEffect(() => {
    let isMounted = true;

    const loadTrendings = async () => {
        try {
            const res = await api.get("/loadTrendings");

            if (!isMounted) return;

            if (res.data?.success) {
                const projects = Array.isArray(res.data.trendings)
                    ? res.data.trendings
                    : [];

                setTrendings(projects);
            } else {
                showError(
                    res.data?.message || "Unable to load creative works"
                );
            }
        } catch (error) {
            if (!isMounted) return;

            console.error(
                "Works loading error:",
                error.response?.data || error.message
            );

            showError(
                error.response?.data?.message ||
                "Failed to load creative works"
            );
        } finally {
            if (isMounted) {
                setLoading(false);
            }
        }
    };

    loadTrendings();

    return () => {
        isMounted = false;
    };
}, []);

    // Scroll progress bar across the portfolio section.
    useEffect(() => {
        const updateProgress = () => {
            const el = collectionRef.current;
            if (!el) return;

            const rect = el.getBoundingClientRect();
            const viewportH = window.innerHeight || 1;
            const total = rect.height - viewportH;
            if (total <= 0) {
                setScrollProgress(0);
                return;
            }
            const current = Math.min(Math.max(-rect.top, 0), total);
            setScrollProgress(current / total);
        };

        updateProgress();
        window.addEventListener("scroll", updateProgress, { passive: true });
        window.addEventListener("resize", updateProgress);

        return () => {
            window.removeEventListener("scroll", updateProgress);
            window.removeEventListener("resize", updateProgress);
        };
    }, [trendings.length, loading]);

    // Reveal each project and track active index as visitors scroll.
    useEffect(() => {
        if (loading || !collectionRef.current) return;

        const elements = Array.from(
            collectionRef.current.querySelectorAll(".work-project")
        );

        if (!("IntersectionObserver" in window)) {
            elements.forEach((element) => (element.dataset.visible = "true"));
            return;
        }

        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        // A data attribute survives re-renders; an added class does not.
                        entry.target.dataset.visible = "true";
                        const idx = Number(entry.target.dataset.projectIndex);
                        if (!Number.isNaN(idx) && entry.intersectionRatio >= 0.35) {
                            setActiveProjectIndex(idx);
                        }
                    }
                });
            },
            {
                threshold: [0.12, 0.35, 0.6],
                rootMargin: "0px 0px -30px 0px"
            }
        );

        elements.forEach((element) => observer.observe(element));

        return () => observer.disconnect();
    }, [trendings, loading]);

    const changeSlide = useCallback((projectId, direction, totalFiles) => {
        if (totalFiles <= 1) return;

        setSlideIndexes((previous) => {
            const currentIndex = previous[projectId] || 0;
            const nextIndex =
                (currentIndex + direction + totalFiles) % totalFiles;

            return {
                ...previous,
                [projectId]: nextIndex
            };
        });
    }, []);

    // Subtle auto-slide for multi-file projects when not paused/hovered/in-lightbox.
    useEffect(() => {
        if (lightbox || loading || trendings.length === 0) return;

        const interval = window.setInterval(() => {
            setSlideIndexes((prev) => {
                const next = { ...prev };
                let changed = false;

                trendings.forEach((item, index) => {
                    const id = item._id || item.id || `work-${index}`;
                    if (index !== activeProjectIndex) return;
                    if (pausedSliders.has(id)) return;

                    const media = getTrendingMedia(item);
                    if (media.length <= 1) return;

                    const current = prev[id] || 0;
                    const currentFile = media[current];
                    const videoEl = videoRefs.current[currentFile?.id];
                    if (videoEl && !videoEl.paused) return;

                    next[id] = (current + 1) % media.length;
                    changed = true;
                });

                return changed ? next : prev;
            });
        }, 5500);

        return () => window.clearInterval(interval);
    }, [activeProjectIndex, lightbox, loading, pausedSliders, trendings]);

    // Keyboard navigation when lightbox is open.
    useEffect(() => {
        if (!lightbox) return;

        const onKeyDown = (e) => {
            if (e.key === "Escape") setLightbox(null);
            if (e.key === "ArrowRight") {
                setLightbox((prev) => ({
                    ...prev,
                    index: (prev.index + 1) % prev.media.length
                }));
            }
            if (e.key === "ArrowLeft") {
                setLightbox((prev) => ({
                    ...prev,
                    index:
                        (prev.index - 1 + prev.media.length) % prev.media.length
                }));
            }
        };

        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [lightbox]);

    const togglePause = (id) => {
        setPausedSliders((prev) => {
            const next = new Set(prev);
            if (next.has(id)) next.delete(id);
            else next.add(id);
            return next;
        });
    };

    const toggleDescription = (id) => {
        setExpandedDescriptions((previous) => {
            const updated = new Set(previous);

            if (updated.has(id)) {
                updated.delete(id);
            } else {
                updated.add(id);
            }

            return updated;
        });
    };

    const handleTouchStart = (id, e) => {
        touchStartRef.current[id] = e.touches[0].clientX;
    };

    const handleTouchEnd = (id, totalFiles, e) => {
        const startX = touchStartRef.current[id];
        if (startX === undefined) return;
        const deltaX = e.changedTouches[0].clientX - startX;
        delete touchStartRef.current[id];

        if (Math.abs(deltaX) > 45) {
            changeSlide(id, deltaX < 0 ? 1 : -1, totalFiles);
        }
    };

    const scrollToProject = (index) => {
        const el = collectionRef.current?.querySelector(
            `[data-project-index="${index}"]`
        );
        el?.scrollIntoView({ behavior: "smooth", block: "center" });
    };

    return (
        <div className="works-page">
            <Navbar />

            {/* Top Scroll Progress Rail */}
            <div className="works-progress-rail" aria-hidden="true">
                <div
                    className="works-progress-fill"
                    style={{ transform: `scaleX(${scrollProgress})` }}
                />
            </div>

            {/* HERO */}
            <Hero />

            {/* INTRODUCTION */}
            <section className="works-intro">
                <div className="works-intro-label">
                    <span>01 / OUR CREATIVE WORLD</span>
                    <span className="works-intro-line" />
                </div>

                <div className="works-intro-content">
                    <span className="works-overline">
                        BEYOND ORDINARY CREATION
                    </span>

                    <h2>
                        Ideas become art.
                        <br />
                        Art becomes <span>stories.</span>
                    </h2>

                    <p>
                        Every creation has a story. Every detail has a
                        purpose. Discover a collection of creative works
                        where imagination, artistic expression and
                        distinctive design come together.
                    </p>

                    <Link to="/about" className="works-text-link">
                        Discover our story
                        <FaArrowUpRightFromSquare />
                    </Link>
                </div>
            </section>

            {/* COLLECTION */}
            <section className="works-collection" ref={collectionRef}>
                <div className="works-collection-heading">
                    <div>
                        <span className="works-section-label">
                            02 / THE PORTFOLIO
                        </span>

                        <h2>
                            Selected <span>works.</span>
                        </h2>

                        <p>
                            Swipe, click, or use arrow keys to slide through
                            each project's media stack.
                        </p>
                    </div>

                    <div className="works-total">
                        <strong>{formatNumber(trendings.length)}</strong>
                        <span>CREATIVE PROJECTS</span>
                    </div>
                </div>

                {!loading && trendings.length > 1 && (
                    <nav
                        className="works-index-strip"
                        aria-label="Jump to project"
                    >
                        {trendings.map((item, idx) => (
                            <button
                                type="button"
                                key={item._id || item.id || `nav-${idx}`}
                                className={`works-index-pill ${
                                    activeProjectIndex === idx ? "is-active" : ""
                                }`}
                                onClick={() => scrollToProject(idx)}
                            >
                                <span>{formatNumber(idx + 1)}</span>
                                {item.name || "Untitled"}
                            </button>
                        ))}
                    </nav>
                )}

                {loading && (
                    <div className="works-loading">
                        <div className="works-loader" />
                        <p>Curating our creative collection...</p>
                    </div>
                )}

                {!loading && trendings.length === 0 && (
                    <div className="works-empty">
                        <span>DI.</span>
                        <h3>Something creative is coming.</h3>
                        <p>
                            Our portfolio is being prepared.
                            Please check back soon.
                        </p>
                    </div>
                )}

                {!loading && trendings.length > 0 && (
                    <div className="works-projects">
                        {trendings.map((item, index) => {
                            const id = item._id || item.id || `work-${index}`;
                            const media = getTrendingMedia(item);
                            const currentIndex = slideIndexes[id] || 0;
                            const isPaused = pausedSliders.has(id);
                            const isDescriptionExpanded =
                                expandedDescriptions.has(id);

                            return (
                                <article
                                    data-project-index={index}
                                    className={`work-project ${
                                        index % 2 !== 0
                                            ? "work-project-reverse"
                                            : ""
                                    } ${
                                        activeProjectIndex === index
                                            ? "is-current"
                                            : ""
                                    }`}
                                    key={id}
                                    tabIndex={0}
                                    onKeyDown={(e) => {
                                        if (e.key === "ArrowRight") {
                                            e.preventDefault();
                                            changeSlide(id, 1, media.length);
                                        } else if (e.key === "ArrowLeft") {
                                            e.preventDefault();
                                            changeSlide(id, -1, media.length);
                                        }
                                    }}
                                    onMouseEnter={() =>
                                        setPausedSliders((prev) => {
                                            const next = new Set(prev);
                                            next.add(id);
                                            return next;
                                        })
                                    }
                                    onMouseLeave={() =>
                                        setPausedSliders((prev) => {
                                            const next = new Set(prev);
                                            next.delete(id);
                                            return next;
                                        })
                                    }
                                >
                                    {/* MEDIA SLIDER */}
                                    <div
                                        className="work-project-slider"
                                        onTouchStart={(e) =>
                                            handleTouchStart(id, e)
                                        }
                                        onTouchEnd={(e) =>
                                            handleTouchEnd(id, media.length, e)
                                        }
                                    >
                                        {media.length > 0 ? (
                                            <>
                                                <div
                                                    className="work-slider-track"
                                                    style={{
                                                        transform: `translate3d(-${
                                                            currentIndex * 100
                                                        }%, 0, 0)`
                                                    }}
                                                >
                                                    {media.map((file) => (
                                                        <div
                                                            className={`work-slide ${
                                                                file.kind ===
                                                                "video"
                                                                    ? "is-video"
                                                                    : ""
                                                            }`}
                                                            key={file.id}
                                                        >
                                                            {file.kind ===
                                                            "video" ? (
                                                                <video
                                                                    ref={(el) => {
                                                                        videoRefs.current[
                                                                            file.id
                                                                        ] = el;
                                                                    }}
                                                                    src={file.url}
                                                                    controls
                                                                    playsInline
                                                                    preload="metadata"
                                                                    aria-label={
                                                                        file.name
                                                                    }
                                                                />
                                                            ) : (
                                                                <img
                                                                    src={file.url}
                                                                    alt={`${
                                                                        item.name ||
                                                                        "Artwork"
                                                                    } - ${
                                                                        file.name
                                                                    }`}
                                                                    loading="lazy"
                                                                />
                                                            )}

                                                            {file.kind ===
                                                                "video" && (
                                                                <span className="work-video-label">
                                                                    <FaPlay />
                                                                    VIDEO
                                                                </span>
                                                            )}
                                                        </div>
                                                    ))}
                                                </div>

                                                {/* Top-right utility controls */}
                                                <div className="work-slider-toolbar">
                                                    {media.length > 1 && (
                                                        <button
                                                            type="button"
                                                            className="work-tool-btn"
                                                            onClick={() =>
                                                                togglePause(id)
                                                            }
                                                            aria-label={
                                                                isPaused
                                                                    ? "Resume auto-slide"
                                                                    : "Pause auto-slide"
                                                            }
                                                            title={
                                                                isPaused
                                                                    ? "Auto-slide paused"
                                                                    : "Auto-slide active"
                                                            }
                                                        >
                                                            {isPaused ? (
                                                                <FaPlay />
                                                            ) : (
                                                                <FaPause />
                                                            )}
                                                        </button>
                                                    )}

                                                    {media[currentIndex]?.kind ===
                                                        "image" && (
                                                        <button
                                                            type="button"
                                                            className="work-tool-btn"
                                                            onClick={() =>
                                                                setLightbox({
                                                                    projectTitle:
                                                                        item.name ||
                                                                        "Untitled Project",
                                                                    media,
                                                                    index: currentIndex
                                                                })
                                                            }
                                                            aria-label="Inspect full image"
                                                        >
                                                            <FaExpand />
                                                        </button>
                                                    )}
                                                </div>

                                                {media.length > 1 && (
                                                    <>
                                                        <button
                                                            type="button"
                                                            className="work-slider-arrow work-slider-prev"
                                                            onClick={() =>
                                                                changeSlide(
                                                                    id,
                                                                    -1,
                                                                    media.length
                                                                )
                                                            }
                                                            aria-label="Previous file"
                                                        >
                                                            <FaChevronLeft />
                                                        </button>

                                                        <button
                                                            type="button"
                                                            className="work-slider-arrow work-slider-next"
                                                            onClick={() =>
                                                                changeSlide(
                                                                    id,
                                                                    1,
                                                                    media.length
                                                                )
                                                            }
                                                            aria-label="Next file"
                                                        >
                                                            <FaChevronRight />
                                                        </button>

                                                        <div className="work-slider-counter">
                                                            <span>
                                                                {formatNumber(
                                                                    currentIndex +
                                                                        1
                                                                )}
                                                            </span>
                                                            <span className="work-counter-divider">
                                                                /
                                                            </span>
                                                            <span>
                                                                {formatNumber(
                                                                    media.length
                                                                )}
                                                            </span>
                                                        </div>

                                                        <div className="work-slider-dots">
                                                            {media.map(
                                                                (
                                                                    file,
                                                                    fileIndex
                                                                ) => (
                                                                    <button
                                                                        type="button"
                                                                        key={
                                                                            file.id
                                                                        }
                                                                        className={
                                                                            currentIndex ===
                                                                            fileIndex
                                                                                ? "active"
                                                                                : ""
                                                                        }
                                                                        onClick={() =>
                                                                            setSlideIndexes(
                                                                                (
                                                                                    previous
                                                                                ) => ({
                                                                                    ...previous,
                                                                                    [id]: fileIndex
                                                                                })
                                                                            )
                                                                        }
                                                                        aria-label={`Go to slide ${
                                                                            fileIndex +
                                                                            1
                                                                        }`}
                                                                    />
                                                                )
                                                            )}
                                                        </div>
                                                    </>
                                                )}
                                            </>
                                        ) : (
                                            <div className="work-no-media">
                                                <span>DI.</span>
                                                <p>
                                                    No images or videos uploaded
                                                    for this project.
                                                </p>
                                            </div>
                                        )}
                                    </div>

                                    {/* PROJECT DESCRIPTION */}
                                    <div className="work-project-info">
                                        <div className="work-project-meta">
                                            <span className="work-project-number">
                                                PROJECT{" "}
                                                {formatNumber(index + 1)}
                                            </span>

                                            <span className="work-project-file-count">
                                                {formatNumber(media.length)}{" "}
                                                FILES
                                            </span>
                                        </div>

                                        <span className="work-small-label">
                                            {item.category ||
                                                "CREATIVE PROJECT"}
                                        </span>

                                        <h3>
                                            {item.name || "Untitled Project"}
                                        </h3>

                                        <div
                                            className={`work-project-description ${
                                                isDescriptionExpanded
                                                    ? "description-expanded"
                                                    : ""
                                            }`}
                                        >
                                            {item.description ||
                                                "Discover the creativity behind this project and explore the artistic details of this collection."}
                                        </div>

                                        {item.description &&
                                            item.description.length > 140 && (
                                                <button
                                                    type="button"
                                                    className="work-view-more"
                                                    onClick={() =>
                                                        toggleDescription(id)
                                                    }
                                                    aria-expanded={
                                                        isDescriptionExpanded
                                                    }
                                                >
                                                    {isDescriptionExpanded
                                                        ? "View Less"
                                                        : "View More"}

                                                    <FaArrowUpRightFromSquare />
                                                </button>
                                            )}

                                        <div className="work-project-info-footer">
                                            <span>
                                                ART THAT TELLS A STORY.
                                            </span>
                                            <span>
                                                {formatNumber(index + 1)} /{" "}
                                                {formatNumber(trendings.length)}
                                            </span>
                                        </div>
                                    </div>
                                </article>
                            );
                        })}
                    </div>
                )}
            </section>

            {/* LIGHTBOX */}
            {lightbox && (
                <div
                    className="works-lightbox"
                    role="dialog"
                    aria-modal="true"
                    aria-label={lightbox.projectTitle}
                    onClick={() => setLightbox(null)}
                >
                    <div
                        className="works-lightbox-inner"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <button
                            type="button"
                            className="works-lightbox-close"
                            onClick={() => setLightbox(null)}
                            aria-label="Close viewer"
                        >
                            <FaXmark />
                        </button>

                        <div className="works-lightbox-stage">
                            <img
                                src={lightbox.media[lightbox.index]?.url}
                                alt={`${lightbox.projectTitle} - slide ${
                                    lightbox.index + 1
                                }`}
                            />
                        </div>

                        <div className="works-lightbox-bar">
                            <span>{lightbox.projectTitle}</span>
                            <div className="works-lightbox-nav">
                                <button
                                    type="button"
                                    onClick={() =>
                                        setLightbox((prev) => ({
                                            ...prev,
                                            index:
                                                (prev.index -
                                                    1 +
                                                    prev.media.length) %
                                                prev.media.length
                                        }))
                                    }
                                    aria-label="Previous slide"
                                >
                                    <FaChevronLeft />
                                </button>
                                <span>
                                    {formatNumber(lightbox.index + 1)} /{" "}
                                    {formatNumber(lightbox.media.length)}
                                </span>
                                <button
                                    type="button"
                                    onClick={() =>
                                        setLightbox((prev) => ({
                                            ...prev,
                                            index:
                                                (prev.index + 1) %
                                                prev.media.length
                                        }))
                                    }
                                    aria-label="Next slide"
                                >
                                    <FaChevronRight />
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* CLOSING SECTION */}
            <section className="works-cta">
                <span className="works-section-label">
                    03 / CREATE WITH US
                </span>

                <h2>
                    Every great idea
                    <br />
                    deserves to be <span>seen.</span>
                </h2>

                <p>
                    Have a creative project in mind? Let's bring your
                    ideas to life through art, design and imagination.
                </p>

                <Link to="/contact" className="works-cta-button">
                    Let's talk about your project
                    <FaArrowRight />
                </Link>
            </section>

            <Footer />
            <CustomCursor/>
        </div>
    );
}

export default Works;