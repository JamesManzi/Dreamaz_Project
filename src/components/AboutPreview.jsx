
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";

function AboutPreview() {
    return (
        <section className="home-about">
            <div className="about-preview-content">

                <span className="section-label">
                    THE STORY BEHIND DREAMAZ INK
                </span>

                <h2>
                    More Than Art.
                    <span> A World of Stories, Ideas and Expression.</span>
                </h2>

                <p>
                    At Dreamaz Ink, we believe that art is more than
                    what meets the eye. It is a powerful form of
                    expression, a reflection of imagination, and
                    a way to communicate stories that words cannot
                    always capture.

                    <br /><br />

                    We bring together distinctive artworks and
                    creative perspectives, celebrating the artists,
                    ideas, and inspirations behind every creation.
                    Our mission is to make meaningful art accessible
                    to those who value creativity and originality.
                </p>

                <div className="about-preview-footer">
                    <Link to="/about" className="about-link">
                        Discover Our Story
                        <ArrowUpRight size={19} />
                    </Link>

                    <span className="about-tagline">
                        Art that tells a story.
                    </span>
                </div>

            </div>
        </section>
    );
}

export default AboutPreview;
