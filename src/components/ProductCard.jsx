
import { useEffect, useRef, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
    faBox,
    faChevronLeft,
    faChevronRight,
    faShoppingCart
} from "@fortawesome/free-solid-svg-icons";

import api from "../api";
import "../styles/Merchs.css";

const PAGE_SIZE = 8;
const SLIDE_TIME = 4000;

function ProductCarousel({ product, inView }) {
    const files = Array.isArray(product.files) ? product.files : [];

    const [index, setIndex] = useState(0);
    const [paused, setPaused] = useState(false);
    const videoRefs = useRef([]);

    const total = files.length;
    const currentIndex = total ? index % total : 0;
    const currentFile = files[currentIndex];

    const nextSlide = () => {
        if (total > 1) {
            setIndex((prev) => (prev + 1) % total);
        }
    };

    const previousSlide = () => {
        if (total > 1) {
            setIndex((prev) => (prev - 1 + total) % total);
        }
    };

    useEffect(() => {
        if (total <= 1 || paused || !inView || currentFile?.type === "video") {
            return;
        }

        const timer = setTimeout(nextSlide, SLIDE_TIME);
        return () => clearTimeout(timer);
    }, [currentIndex, total, paused, inView, currentFile]);

    useEffect(() => {
        videoRefs.current.forEach((video, i) => {
            if (!video) return;

            if (i === currentIndex && inView) {
                video.play().catch(() => {});
            } else {
                video.pause();
            }
        });
    }, [currentIndex, inView]);

    if (!total) {
        return (
            <div className="product-carousel">
                <div className="product-no-image">
                    <FontAwesomeIcon icon={faBox} />
                    <span>No product image</span>
                </div>
            </div>
        );
    }

    return (
        <div
            className="product-carousel"
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
        >
            <div
                className="carousel-track"
                style={{
                    transform: `translateX(-${currentIndex * 100}%)`
                }}
            >
                {files.map((file, i) => (
                    <div
                        className="carousel-slide"
                        key={file._id || file.public_id || i}
                    >
                        {file.type === "video" ? (
                            <video
                                ref={(el) => {
                                    videoRefs.current[i] = el;
                                }}
                                src={file.url}
                                controls={i === currentIndex}
                                muted
                                playsInline
                                preload="metadata"
                                onEnded={nextSlide}
                            />
                        ) : (
                            <img
                                src={file.url}
                                alt={product.name}
                                loading="lazy"
                            />
                        )}
                    </div>
                ))}
            </div>

            {total > 1 && (
                <>
                    <button
                        type="button"
                        className="carousel-arrow carousel-prev"
                        onClick={previousSlide}
                        aria-label="Previous image"
                    >
                        <FontAwesomeIcon icon={faChevronLeft} />
                    </button>

                    <button
                        type="button"
                        className="carousel-arrow carousel-next"
                        onClick={nextSlide}
                        aria-label="Next image"
                    >
                        <FontAwesomeIcon icon={faChevronRight} />
                    </button>

                    <div className="carousel-indicators">
                        {files.map((file, i) => (
                            <button
                                key={file._id || file.public_id || i}
                                type="button"
                                className={currentIndex === i ? "active" : ""}
                                onClick={() => setIndex(i)}
                                aria-label={`Show image ${i + 1}`}
                            />
                        ))}
                    </div>

                    <span className="carousel-counter">
                        {currentIndex + 1} / {total}
                    </span>
                </>
            )}
        </div>
    );
}

function SingleProductCard({ product }) {
    const cardRef = useRef(null);
    const [inView, setInView] = useState(false);
    const [seen, setSeen] = useState(false);

    useEffect(() => {
        const element = cardRef.current;
        if (!element) return;

        const observer = new IntersectionObserver(
            ([entry]) => {
                setInView(entry.isIntersecting);

                if (entry.isIntersecting) {
                    setSeen(true);
                }
            },
            { threshold: 0.15 }
        );

        observer.observe(element);

        return () => observer.disconnect();
    }, []);

    const available =
        String(product.availability || "").toLowerCase() === "available";

    return (
        <article
            ref={cardRef}
            className={`product-card ${seen ? "is-visible" : ""}`}
        >
            <ProductCarousel product={product} inView={inView} />

            <div className="product-card-content">
                <div className="product-card-top">
                    <span className="product-category">
                        {product.category || "Uncategorized"}
                    </span>

                    <span
                        className={`product-status ${
                            available ? "available" : "unavailable"
                        }`}
                    >
                        {product.availability || "Unknown"}
                    </span>
                </div>

                <h3>{product.name}</h3>

                <p className="product-description">
                    {product.description || "No description available."}
                </p>

                <div className="product-price">
                    {Number(product.price || 0).toLocaleString()} RWF
                </div>

                <button
                    type="button"
                    className="add-to-cart-btn"
                    disabled={!available}
                    onClick={() => addProductToCart(product)}
                >
                    <FontAwesomeIcon icon={faShoppingCart} />
                    Add to Cart
                </button>
            </div>
        </article>
    );
}

async function addProductToCart(product) {
    try {
        const response = await api.post("/addToCart", {
            productId: product._id,
            quantity: 1
        });

        alert(
            response.data.message ||
            `${product.name} added to cart.`
        );
    } catch (error) {
        alert(
            error.response?.data?.message ||
            "Unable to add product to cart."
        );
    }
}

export default function ProductCard() {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [count, setCount] = useState(PAGE_SIZE);

    useEffect(() => {
        let mounted = true;

        const loadProducts = async () => {
            try {
                const response = await api.get("/getProducts", {
                    params: { category: "all" }
                });

                if (!mounted) return;

                if (response.data.success) {
                    setProducts(response.data.products || []);
                } else {
                    setError(
                        response.data.message || "Unable to load products."
                    );
                }
            } catch (err) {
                console.error("Loading Products Error:", err);

                if (mounted) {
                    setError("Failed to load products. Please try again.");
                }
            } finally {
                if (mounted) setLoading(false);
            }
        };

        loadProducts();

        return () => {
            mounted = false;
        };
    }, []);

    return (
        <section className="home-products">
            <div className="home-products-heading">
                <p>DISCOVER OUR COLLECTION</p>
                <h2>Featured Products</h2>
                <span>
                    Explore our latest artwork, fashion and creative products.
                </span>
            </div>

            {loading ? (
                <div className="product-grid">
                    {Array.from({ length: PAGE_SIZE }, (_, i) => (
                        <div className="skeleton-card" key={i}>
                            <div className="skeleton skeleton-media" />
                            <div className="skeleton skeleton-line short" />
                            <div className="skeleton skeleton-line" />
                        </div>
                    ))}
                </div>
            ) : error ? (
                <div className="products-empty">
                    <p>{error}</p>
                </div>
            ) : products.length > 0 ? (
                <>
                    <div className="product-grid">
                        {products.slice(0, count).map((product) => (
                            <SingleProductCard
                                key={product._id}
                                product={product}
                            />
                        ))}
                    </div>

                    {count < products.length && (
                        <div className="explore-wrap">
                            <button
                                type="button"
                                className="explore-btn"
                                onClick={() => setCount((prev) => prev + PAGE_SIZE)}
                            >
                                Explore More
                                <FontAwesomeIcon icon={faChevronRight} />
                            </button>
                        </div>
                    )}
                </>
            ) : (
                <div className="products-empty">
                    <FontAwesomeIcon icon={faBox} />
                    <h3>No Products Found</h3>
                    <p>There are currently no products available.</p>
                </div>
            )}
        </section>
    );
}
