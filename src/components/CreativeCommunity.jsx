
import { Link } from "react-router-dom";

function CreativeCommunity() {
    return (
        <section className="creative-community">
            <span className="section-label">BE PART OF THE STORY</span>

            <h2>Creativity Deserves to Be Seen.</h2>

            <p>
                Discover inspiring artwork, support creative minds
                and explore a world where every creation matters.
            </p>

            <div className="community-actions">
                <Link to="/works" className="community-primary">
                    Explore Artwork
                </Link>

                <Link to="/contact" className="community-secondary">
                    Get In Touch
                </Link>
            </div>
        </section>
    );
}

export default CreativeCommunity;
