import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import api from "../api";
import "../styles/FeaturedArtwork.css";

function FeaturedCard({ product, index }) {
    const ref = useRef(null);
    const file = product.files?.[0];
    const price = Number(product.price);

    useEffect(() => {
        const card = ref.current;
        const video = card.querySelector("video");

        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    card.classList.add("is-visible");
                    video?.play().catch(() => {});
                } else {
                    video?.pause();
                }
            },
            { threshold: 0.2 }
        );

        observer.observe(card);
        return () => observer.disconnect();
    }, []);

    return (
        <Link
            ref={ref}
            to={`/product/${product._id}`}
            className="featured-card"
            style={{ "--i": index }}
        >
            <div className="featured-media">
                {file?.type === "image" ? (
                    <img src={file.url} alt={product.name} loading="lazy" />
                ) : file?.type === "video" ? (
                    <video
                        src={file.url}
                        aria-label={product.name}
                        muted
                        loop
                        playsInline
                        preload="metadata"
                    />
                ) : (
                    <span className="featured-placeholder">Dreamaz Ink</span>
                )}

                <span className="featured-view">View artwork</span>
            </div>

            <div className="featured-info">
                <span className="featured-category">{product.category}</span>
                <h3>{product.name}</h3>
                <p>
                    {price > 0
                        ? `${price.toLocaleString()} RWF`
                        : "Price on request"}
                </p>
            </div>
        </Link>
    );
}

function FeaturedArtwork() {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [failed, setFailed] = useState(false);

    useEffect(() => {
        const fetchProducts = async () => {
            try {
                const response = await api.get("/getProducts");
                const data = response.data.products || [];

                setProducts(
                    data
                        .filter((product) => product.availability === "available")
                        .slice(0, 4)
                );
            } catch (error) {
                console.error("Featured artwork error:", error);
                setFailed(true);
            } finally {
                setLoading(false);
            }
        };

        fetchProducts();
    }, []);

    return (
        <section className="home-section featured-artwork">
            <div className="home-section-heading">
                <div>
                    <span className="section-label">SELECTED FOR YOU</span>
                    <h2>Featured Artwork</h2>
                    <p>Discover unique creations that inspire and tell stories.</p>
                </div>

                <Link to="/works" className="section-link">
                    Explore All Artwork
                    <ArrowUpRight size={18} />
                </Link>
            </div>

            {loading ? (
                <div className="featured-grid" aria-label="Loading artwork">
                    {[0, 1, 2, 3].map((n) => (
                        <div className="featured-skeleton" key={n} />
                    ))}
                </div>
            ) : failed ? (
                <p className="section-empty">
                    Could not load artwork. Please try again later.
                </p>
            ) : products.length === 0 ? (
                <p className="section-empty">No featured artwork available yet.</p>
            ) : (
                <div className="featured-grid">
                    {products.map((product, index) => (
                        <FeaturedCard
                            key={product._id}
                            product={product}
                            index={index}
                        />
                    ))}
                </div>
            )}
        </section>
    );
}

export default FeaturedArtwork;