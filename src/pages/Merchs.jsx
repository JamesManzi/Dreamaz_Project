import { useState, useEffect, useRef } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
    faArrowRight,
    faBox,
    faChevronLeft,
    faChevronRight,
    faShoppingCart
} from "@fortawesome/free-solid-svg-icons";

import Navbar from "../components/Navbar";
import api from "../api";
import "../styles/Merchs.css";
import Footer from "../components/Footer";
import CustomCursor from "../components/CustomCursor";

const PAGE_SIZE = 8;
const SLIDE_TIME = 4000;
const CATEGORIES = ["All Merch", "Fashion", "Accessories", "Prints"];

// "Print", "prints " and "Prints" all count as the same category
const normalize = (text) =>
    String(text || "").trim().toLowerCase().replace(/ies$/, "y").replace(/s$/, "");

// Tells whether an element is currently on screen
function useInView() {
    const ref = useRef(null);
    const [inView, setInView] = useState(false);
    const [seen, setSeen] = useState(false);

    useEffect(() => {
        const observer = new IntersectionObserver(
            ([entry]) => {
                setInView(entry.isIntersecting);
                if (entry.isIntersecting) setSeen(true);
            },
            { threshold: 0.15 }
        );

        observer.observe(ref.current);
        return () => observer.disconnect();
    }, []);

    return [ref, inView, seen];
}

// Sliding images and videos of one product
function ProductCarousel({ product, inView }) {
    const files = product.files || [];
    const total = files.length;

    const [currentIndex, setCurrentIndex] = useState(0);
    const [paused, setPaused] = useState(false);
    const videoRefs = useRef([]);
    const touchStart = useRef(0);

    const index = currentIndex < total ? currentIndex : 0;
    const isVideo = files[index]?.type === "video";

    const nextSlide = () => setCurrentIndex((index + 1) % total);
    const previousSlide = () => setCurrentIndex((index - 1 + total) % total);

    // Images change automatically; videos change when they finish
    useEffect(() => {
        if (total <= 1 || paused || !inView || isVideo) return;

        const timer = setTimeout(
            () => setCurrentIndex((index + 1) % total),
            SLIDE_TIME
        );

        return () => clearTimeout(timer);
    }, [index, total, paused, inView, isVideo]);

    // Play only the video that is showing
    useEffect(() => {
        videoRefs.current.forEach((video, i) => {
            if (!video) return;

            if (i === index && inView) {
                video.play().catch(() => {});
            } else {
                video.pause();
            }
        });
    }, [index, inView]);

    const handleTouchEnd = (e) => {
        const distance = e.changedTouches[0].clientX - touchStart.current;
        if (total > 1 && Math.abs(distance) > 40) {
            distance < 0 ? nextSlide() : previousSlide();
        }
    };

    if (total === 0) {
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
            onPointerEnter={(e) => e.pointerType === "mouse" && setPaused(true)}
            onPointerLeave={() => setPaused(false)}
            onTouchStart={(e) => (touchStart.current = e.touches[0].clientX)}
            onTouchEnd={handleTouchEnd}
        >
            <div
                className="carousel-track"
                style={{ transform: `translateX(-${index * 100}%)` }}
            >
                {files.map((file, i) => (
                    <div className="carousel-slide" key={file.public_id || i}>
                        {file.type === "video" ? (
                            <video
                                ref={(el) => (videoRefs.current[i] = el)}
                                src={file.url}
                                controls={i === index}
                                muted
                                playsInline
                                preload="metadata"
                                loop={total === 1}
                                onEnded={nextSlide}
                            />
                        ) : (
                            <img src={file.url} alt={product.name} loading="lazy" />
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
                        aria-label="Previous file"
                    >
                        <FontAwesomeIcon icon={faChevronLeft} />
                    </button>

                    <button
                        type="button"
                        className="carousel-arrow carousel-next"
                        onClick={nextSlide}
                        aria-label="Next file"
                    >
                        <FontAwesomeIcon icon={faChevronRight} />
                    </button>

                    <div className="carousel-indicators">
                        {files.map((file, i) => (
                            <button
                                key={file.public_id || i}
                                type="button"
                                className={index === i ? "active" : ""}
                                onClick={() => setCurrentIndex(i)}
                                aria-label={`Show file ${i + 1}`}
                            />
                        ))}
                    </div>

                    <span className="carousel-counter">
                        {index + 1} / {total}
                    </span>
                </>
            )}
        </div>
    );
}

function ProductCard({ product, delay, isAdding, onAdd }) {
    const [ref, inView, seen] = useInView();
    const isAvailable = product.availability?.toLowerCase() === "available";

    return (
        <article
            ref={ref}
            className={`product-card ${seen ? "is-visible" : ""}`}
            style={{ animationDelay: `${delay}ms` }}
        >
            <ProductCarousel product={product} inView={inView} />

            <div className="product-card-content">
                <div className="product-card-top">
                    <span className="product-category">
                        {product.category || "Uncategorized"}
                    </span>

                    <span
                        className={`product-status ${isAvailable ? "available" : "unavailable"}`}
                    >
                        {product.availability || "Unknown"}
                    </span>
                </div>

                <h3>{product.name}</h3>

                <p className="product-description">
                    {product.description || "No product description available."}
                </p>

                <div className="product-price">
                    {Number(product.price || 0).toLocaleString()} RWF
                </div>

                <button
                    type="button"
                    className="add-to-cart-btn"
                    disabled={!isAvailable || isAdding}
                    onClick={() => onAdd(product)}
                >
                    <FontAwesomeIcon icon={faShoppingCart} />

                    {isAdding
                        ? "Adding..."
                        : isAvailable
                            ? "Add to Cart"
                            : "Currently Unavailable"}
                </button>
            </div>
        </article>
    );
}

function Merchs() {
    const [activeCategory, setActiveCategory] = useState("All Merch");
    const [allProducts, setAllProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [count, setCount] = useState(PAGE_SIZE);
    const [addingProduct, setAddingProduct] = useState(null);
    const [toast, setToast] = useState(null);

    // Load all products once
    useEffect(() => {
        let mounted = true;

        const loadProducts = async () => {
            try {
                const res = await api.get("/getProducts", {
                    params: { category: "all" }
                });

                if (!mounted) return;

                if (res.data.success) {
                    setAllProducts(res.data.products || []);
                } else {
                    setError(res.data.message || "Unable to load products.");
                }
            } catch (err) {
                console.error("Loading Products Error:", err);
                if (mounted) setError("Failed to load products. Please try again.");
            } finally {
                if (mounted) setLoading(false);
            }
        };

        loadProducts();

        return () => {
            mounted = false;
        };
    }, []);

    // Filter by the selected tab
    const products =
        activeCategory === "All Merch"
            ? allProducts
            : allProducts.filter(
                (product) => normalize(product.category) === normalize(activeCategory)
            );

    // Hide the message after a few seconds
    useEffect(() => {
        if (!toast) return;

        const timer = setTimeout(() => setToast(null), 3500);
        return () => clearTimeout(timer);
    }, [toast]);

    const changeCategory = (category) => {
        if (category === activeCategory) return;

        setCount(PAGE_SIZE);
        setToast(null);
        setActiveCategory(category);
    };

    // Add product to cart
    const handleAddToCart = async (product) => {
        setAddingProduct(product._id);
        setToast(null);

        try {
            const res = await api.post("/addToCart", {
                productId: product._id,
                quantity: 1
            });

            if (res.data.success) {
                setToast({
                    type: "success",
                    text: `${product.name} added to your cart.`
                });
            } else {
                setToast({
                    type: "failure",
                    text: res.data.message || "Unable to add product to cart."
                });
            }
        } catch (err) {
            console.error("Add to Cart Error:", err);

            setToast({
                type: "failure",
                text:
                    err.response?.data?.message ||
                    "Failed to add product to cart. Please try again."
            });
        } finally {
            setAddingProduct(null);
        }
    };

    return (
        <div className="merchs-page">
            <Navbar />

            <header className="merchs-hero">
                <p className="merchs-subtitle">DREAMAZ INK COLLECTION</p>
                <h1>Our Merchandise</h1>
                <p>Discover artwork, fashion and creative products.</p>
            </header>

            <main className="merchs-container">
                <nav className="merchs-tabs" aria-label="Product categories">
                    {CATEGORIES.map((category) => (
                        <button
                            type="button"
                            key={category}
                            className={activeCategory === category ? "active" : ""}
                            onClick={() => changeCategory(category)}
                        >
                            {category}
                        </button>
                    ))}
                </nav>

                <div className="merchs-section-heading">
                    <h2>{activeCategory}</h2>
                    {!loading && !error && (
                        <span className="merchs-count">
                            {products.length} {products.length === 1 ? "Product" : "Products"}
                        </span>
                    )}
                </div>

                {loading ? (
                    <div className="product-grid" role="status" aria-label="Loading products">
                        {Array.from({ length: PAGE_SIZE }, (_, i) => (
                            <div className="skeleton-card" key={i}>
                                <div className="skeleton skeleton-media" />
                                <div className="skeleton skeleton-line short" />
                                <div className="skeleton skeleton-line" />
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
                            {products.slice(0, count).map((product, i) => (
                                <ProductCard
                                    key={product._id}
                                    product={product}
                                    delay={(i % 4) * 120}
                                    isAdding={addingProduct === product._id}
                                    onAdd={handleAddToCart}
                                />
                            ))}
                        </div>

                        {count < products.length && (
                            <div className="explore-wrap">
                                <button
                                    type="button"
                                    className="explore-btn"
                                    onClick={() => setCount((c) => c + PAGE_SIZE)}
                                >
                                    Explore more
                                    <FontAwesomeIcon icon={faArrowRight} />
                                </button>
                            </div>
                        )}
                    </>
                ) : (
                    <div className="products-empty">
                        <div className="empty-product-icon">
                            <FontAwesomeIcon icon={faBox} />
                        </div>
                        <h3>No Products Found</h3>
                        <p>There are currently no products in this collection.</p>
                    </div>
                )}
            </main>
            <Footer/>
            <CustomCursor/>

            {toast && (
                <div className={`cart-toast ${toast.type}`} role="alert">
                    {toast.text}
                </div>
            )}
        </div>
    );
}

export default Merchs;