import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import api from "../api";
import "../styles/TrendingArtwork.css";

function TrendingArtwork() {
    const [trendings, setTrendings] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchTrendings = async () => {
            try {
                const response = await api.get("/loadTrendings");

                // only keep items that have an image or a video
                setTrendings(
                    (response.data.trendings || [])
                        .filter((item) =>
                            ["image", "video"].includes(item.files?.[0]?.type)
                        )
                        .slice(0, 3)
                );
            } catch (error) {
                console.error("Trending artwork error:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchTrendings();
    }, []);

    useEffect(() => {
        if (loading || trendings.length === 0) return;

        const cards = document.querySelectorAll(".trending-item");

        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    const card = entry.target;
                    const video = card.querySelector("video");

                    if (entry.isIntersecting) {
                        card.classList.add("is-visible");

                        if (video) {
                            video.play().catch(() => {});
                        }
                    } else if (video) {
                        video.pause();
                    }
                });
            },
            {
                threshold: 0.25,
                rootMargin: "0px 0px -40px 0px"
            }
        );

        cards.forEach((card) => observer.observe(card));

        return () => observer.disconnect();
    }, [loading, trendings]);

    return (
        <section className="home-section trending-artwork">

            <div className="home-section-heading">
                <div>
                    <span className="section-label">
                        CREATIVE SPOTLIGHT
                    </span>

                    <h2>Trending Stories</h2>

                    <p>
                        Discover exceptional creative works,
                        original ideas, and stories brought to
                        life through art.
                    </p>
                </div>

                <Link to="/works" className="trending-view-all">
                    Explore All Works
                    <ArrowUpRight size={18} />
                </Link>
            </div>

            {loading ? (
                <p className="section-loading">
                    Loading creative works...
                </p>
            ) : trendings.length === 0 ? (
                <p className="section-empty">
                    New creative stories are coming soon.
                </p>
            ) : (
                <div className="trending-grid">

                    {trendings.map((item, index) => {
                        const file = item.files[0];

                        return (
                            <div
                                className="trending-item"
                                key={item._id}
                                style={{ "--card-index": index }}
                            >
                                {file.type === "image" ? (
                                    <img
                                        src={file.url}
                                        alt={item.name}
                                        loading="lazy"
                                    />
                                ) : (
                                    <video
                                        src={file.url}
                                        aria-label={item.name}
                                        muted
                                        loop
                                        playsInline
                                        preload="metadata"
                                    />
                                )}
                            </div>
                        );
                    })}

                </div>
            )}

        </section>
    );
}

export default TrendingArtwork;