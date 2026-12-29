
import CustomCursor from "../components/CustomCursor";
import Footer from "../components/Footer";
import Hero from "../components/Hero";
import Navbar from "../components/Navbar";

import FeaturedArtwork from "../components/FeaturedArtwork";
import TrendingArtwork from "../components/TrendingArtwork";
import ArtCategories from "../components/ArtCategories";
import AboutPreview from "../components/AboutPreview";
import CreativeCommunity from "../components/CreativeCommunity";

import "../styles/Home.css";
import "../styles/HomeSections.css";

function Home() {
    return (
        <div className="home-page">
            <main>
                <Hero />
                <FeaturedArtwork />
                <ArtCategories />
                <TrendingArtwork />
                <AboutPreview />
                <CreativeCommunity />
            </main>

            <Footer />

            <CustomCursor />
        </div>
    );
}

export default Home;
