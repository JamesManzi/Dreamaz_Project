import CustomCursor from "../components/CustomCursor";
import Footer from "../components/Footer";
import Hero from "../components/Hero";
import Navbar from "../components/Navbar";
import ProductCard from "../components/ProductCard";
import "../styles/Home.css";

function Home() {
    return (
        <div className="home-page">
            <Navbar />
            <main>
                <Hero />
                <ProductCard />
            </main>
            <Footer />
            <CustomCursor/>
        </div>
    );
}

export default Home;