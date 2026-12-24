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

const INTRO_TEXT =
    "Every creation has a story. Every detail has a purpose. Discover a collection of creative works where imagination, artistic expression and distinctive design come together.";

const prefersReducedMotion = () =>
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;

const clamp = (value, min = 0, max = 1) => Math.min(Math.max(value, min), max);

// Counts up once the number scrolls into view.
function CountUp({ value }) {
    const [shown, setShown] = useState(0);
    const ref = useRef(null);

    useEffect(() => {
        const el = ref.current;
        if (!el || !value) {
            setShown(value);
            return;
        }
        if (prefersReducedMotion() || !("IntersectionObserver" in window)) {
            setShown(value);
            return;
        }

        let frame = 0;
        const observer = new IntersectionObserver(([entry]) => {
            if (!entry.isIntersecting) return;
            observer.disconnect();

            const start = performance.now();
            const tick = (now) => {
                const t = clamp((now - start) / 1200);
                setShown(Math.round(value * (1 - Math.pow(1 - t, 3))));
                if (t < 1) frame = requestAnimationFrame(tick);
            };
            frame = requestAnimationFrame(tick);
        });
        observer.observe(el);

        return () => {
            observer.disconnect();
            cancelAnimationFrame(frame);
        };
    }, [value]);

    return <strong ref={ref}>{formatNumber(shown)}</strong>;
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
    const [hoveredProject, setHoveredProject] = useState(null);
    const [lightbox, setLightbox] = useState(null); // { projectTitle, media, index }

    const { showError } = useMessage();
    const pageRef = useRef(null);
    const collectionRef = useRef(null);
    const progressRef = useRef(null);
    const introTextRef = useRef(null);
    const indexStripRef = useRef(null);
    const closeButtonRef = useRef(null);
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

    // One animation frame loop for everything that follows the scroll position.
    // It writes straight to the DOM, so scrolling does not re-render the page.
    useEffect(() => {
        let frame = 0;
        const reduced = prefersReducedMotion();

        const update = () => {
            frame = 0;
            const viewportH = window.innerHeight || 1;
            const collection = collectionRef.current;

            if (collection && progressRef.current) {
                const rect = collection.getBoundingClientRect();
                const total = rect.height - viewportH;
                const progress = total > 0 ? clamp(-rect.top / total) : 0;
                progressRef.current.style.transform = `scaleX(${progress})`;
            }

            // Intro paragraph lights up word by word.
            const intro = introTextRef.current;
            if (intro && !reduced) {
                const top = intro.getBoundingClientRect().top;
                const progress = clamp(
                    (viewportH * 0.9 - top) / (viewportH * 0.45)
                );
                intro.style.setProperty("--p", progress.toFixed(3));
            }

            // Image parallax, and the project closest to the screen centre.
            let closest = -1;
            let closestDistance = Infinity;

            collection
                ?.querySelectorAll(".work-project")
                .forEach((project, index) => {
                    const rect = project.getBoundingClientRect();
                    const offset = rect.top + rect.height / 2 - viewportH / 2;

                    if (Math.abs(offset) < closestDistance) {
                        closest = index;
                        closestDistance = Math.abs(offset);
                    }

                    if (!reduced) {
                        const ratio = clamp(offset / viewportH, -1, 1);
                        project.style.setProperty(
                            "--shift",
                            `${(ratio * -3).toFixed(2)}%`
                        );
                    }
                });

            if (closest >= 0) setActiveProjectIndex(closest);
        };

        const requestUpdate = () => {
            if (!frame) frame = requestAnimationFrame(update);
        };

        update();
        window.addEventListener("scroll", requestUpdate, { passive: true });
        window.addEventListener("resize", requestUpdate);

        return () => {
            cancelAnimationFrame(frame);
            window.removeEventListener("scroll", requestUpdate);
            window.removeEventListener("resize", requestUpdate);
        };
    }, [trendings, loading]);

    // Reveal elements marked with data-reveal (and each project) on scroll.
    useEffect(() => {
        if (!pageRef.current) return;

        const elements = Array.from(
            pageRef.current.querySelectorAll("[data-reveal], .work-project")
        );

        if (!("IntersectionObserver" in window)) {
            elements.forEach((element) => (element.dataset.visible = "true"));
            return;
        }

        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (!entry.isIntersecting) return;
                    // A data attribute survives re-renders; an added class does not.
                    entry.target.dataset.visible = "true";
                    observer.unobserve(entry.target);
                });
            },
            { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
        );

        elements.forEach((element) => observer.observe(element));

        return () => observer.disconnect();
    }, [trendings, loading]);

    // Keep the active pill visible inside the jump strip.
    useEffect(() => {
        const strip = indexStripRef.current;
        const pill = strip?.children[activeProjectIndex];
        if (!pill) return;

        strip.scrollTo({
            left:
                pill.offsetLeft -
                (strip.clientWidth - pill.offsetWidth) / 2,
            behavior: prefersReducedMotion() ? "auto" : "smooth"
        });
    }, [activeProjectIndex]);

    // A video must not keep playing after its slide moves out of view.
    useEffect(() => {
        trendings.forEach((item, index) => {
            const id = item._id || item.id || `work-${index}`;
            const current = slideIndexes[id] || 0;

            getTrendingMedia(item).forEach((file, fileIndex) => {
                if (fileIndex !== current || lightbox) {
                    videoRefs.current[file.id]?.pause();
                }
            });
        });
    }, [slideIndexes, trendings, lightbox]);

    // Lock page scrolling and move focus into the viewer while it is open.
    const isLightboxOpen = Boolean(lightbox);

    useEffect(() => {
        if (!isLightboxOpen) return;

        const previousOverflow = document.body.style.overflow;
        const previousFocus = document.activeElement;
        document.body.style.overflow = "hidden";
        closeButtonRef.current?.focus();

        return () => {
            document.body.style.overflow = previousOverflow;
            previousFocus?.focus?.({ preventScroll: true });
        };
    }, [isLightboxOpen]);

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
                    if (pausedSliders.has(id) || hoveredProject === id) return;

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
    }, [activeProjectIndex, hoveredProject, lightbox, loading, pausedSliders, trendings]);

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
        el?.scrollIntoView({
            behavior: prefersReducedMotion() ? "auto" : "smooth",
            block: "center"
        });
    };

    return (
        <div className="works-page" ref={pageRef}>
            <Navbar />

            {/* Top Scroll Progress Rail */}
            <div className="works-progress-rail" aria-hidden="true">
                <div
                    className="works-progress-fill"
                    ref={progressRef}
                />
            </div>

            {/* HERO */}
            <Hero />

            {/* INTRODUCTION */}
            <section className="works-intro">
                <div className="works-intro-label" data-reveal>
                    <span>01 / OUR CREATIVE WORLD</span>
                    <span className="works-intro-line" />
                </div>

                <div className="works-intro-content">
                    <span className="works-overline" data-reveal>
                        BEYOND ORDINARY CREATION
                    </span>

                    <h2 className="works-lines" data-reveal>
                        <span className="works-line">
                            <span>Ideas become art.</span>
                        </span>
                        <span className="works-line">
                            <span>
                                Art becomes <em>stories.</em>
                            </span>
                        </span>
                    </h2>

                    <p
                        className="works-scrub"
                        ref={introTextRef}
                        style={{ "--n": INTRO_TEXT.split(" ").length }}
                    >
                        {INTRO_TEXT.split(" ").map((word, i) => (
                            <span key={i} style={{ "--i": i }}>
                                {word}{" "}
                            </span>
                        ))}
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
                    <div data-reveal>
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

                    <div className="works-total" data-reveal>
                        <CountUp value={trendings.length} />
                        <span>CREATIVE PROJECTS</span>
                    </div>
                </div>

                {!loading && trendings.length > 1 && (
                    <nav
                        className="works-index-strip"
                        ref={indexStripRef}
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
                                    onMouseEnter={() => setHoveredProject(id)}
                                    onMouseLeave={() => setHoveredProject(null)}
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
                            ref={closeButtonRef}
                            className="works-lightbox-close"
                            onClick={() => setLightbox(null)}
                            aria-label="Close viewer"
                        >
                            <FaXmark />
                        </button>

                        <div className="works-lightbox-stage">
                            {lightbox.media[lightbox.index]?.kind ===
                            "video" ? (
                                <video
                                    key={lightbox.media[lightbox.index].id}
                                    src={lightbox.media[lightbox.index].url}
                                    controls
                                    autoPlay
                                    playsInline
                                />
                            ) : (
                                <img
                                    key={lightbox.media[lightbox.index]?.id}
                                    src={lightbox.media[lightbox.index]?.url}
                                    alt={`${lightbox.projectTitle} - slide ${
                                        lightbox.index + 1
                                    }`}
                                />
                            )}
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
                <span className="works-section-label" data-reveal>
                    03 / CREATE WITH US
                </span>

                <h2 className="works-lines" data-reveal>
                    <span className="works-line">
                        <span>Every great idea</span>
                    </span>
                    <span className="works-line">
                        <span>
                            deserves to be <em>seen.</em>
                        </span>
                    </span>
                </h2>

                <p data-reveal>
                    Have a creative project in mind? Let's bring your
                    ideas to life through art, design and imagination.
                </p>

                <div data-reveal>
                    <Link to="/contact" className="works-cta-button">
                    Let's talk about your project
                    <FaArrowRight />
                </Link>
                </div>
            </section>

            <Footer />
            <CustomCursor/>
        </div>
    );
}

export default Works;