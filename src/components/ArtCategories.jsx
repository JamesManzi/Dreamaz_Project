import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api";
import "../styles/ArtCategories.css";

const categories = ["Fashion", "Accessories", "Prints"];

// One artwork tile: reveals on scroll, plays video only while visible
function ArtTile({ item, index }) {
    const ref = useRef(null);
    const file = item.files?.[0];

    useEffect(() => {
        const tile = ref.current;
        const video = tile.querySelector("video");

        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    tile.classList.add("is-visible");
                    video?.play().catch(() => {});
                } else {
                    video?.pause();
                }
            },
            { threshold: 0.2 }
        );

        observer.observe(tile);
        return () => observer.disconnect();
    }, []);

    return (
        <div className="art-tile" ref={ref} style={{ "--i": index % 3 }}>
            {file.type === "video" ? (
                <video
                    src={file.url}
                    aria-label={item.name}
                    muted
                    loop
                    playsInline
                    preload="metadata"
                />
            ) : (
                <img src={file.url} alt={item.name} loading="lazy" />
            )}
        </div>
    );
}

function ArtCategories() {
    const [active, setActive] = useState("all");
    const [result, setResult] = useState({
        category: null,
        items: [],
        failed: false
    });

    useEffect(() => {
        let ignore = false; // prevents an older, slower request from winning

        const fetchArtworks = async () => {
            try {
                const response = await api.get("/getTrending", {
                    params: { category: active }
                });

                if (ignore) return;

                const items = (response.data.trending || []).filter((item) =>
                    categories.includes(item.category) &&
                    ["image", "video"].includes(item.files?.[0]?.type)
                );

                setResult({ category: active, items, failed: false });
            } catch (error) {
                console.error("Category artwork error:", error);

                if (!ignore) {
                    setResult({ category: active, items: [], failed: true });
                }
            }
        };

        fetchArtworks();

        return () => {
            ignore = true;
        };
    }, [active]);

    const loading = result.category !== active;

    return (
        <section className="home-section art-categories">
            <div className="home-section-heading">
                <div>
                    <span className="section-label">EXPLORE CREATIVITY</span>
                    <h2>Discover Art Categories</h2>
                    <p>Find something that speaks to your imagination.</p>
                </div>
            </div>

            <div className="category-tabs">
                {["all", ...categories].map((name) => (
                    <button
                        type="button"
                        key={name}
                        className={active === name ? "is-active" : ""}
                        aria-pressed={active === name}
                        onClick={() => setActive(name)}
                    >
                        {name === "all" ? "All" : name}
                    </button>
                ))}
            </div>

            {loading ? (
                <p className="category-message">Loading artwork...</p>
            ) : result.failed ? (
                <p className="category-message">
                    Could not load artwork. Please try again later.
                </p>
            ) : result.items.length === 0 ? (
                <p className="category-message">
                    No artwork in this category yet.
                </p>
            ) : (
                <div className="art-grid">
                    {result.items.map((item, index) => (
                        <ArtTile key={item._id} item={item} index={index} />
                    ))}
                </div>
            )}

            <Link
                className="category-more"
                to={
                    active === "all"
                        ? "/works"
                        : `/works?category=${encodeURIComponent(active)}`
                }
            >
                Explore {active === "all" ? "all works" : active} →
            </Link>
        </section>
    );
}

export default ArtCategories;