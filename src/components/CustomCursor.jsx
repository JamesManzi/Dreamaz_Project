
import { useEffect, useState } from "react";
import "../styles/CustomCursor.css";

function CustomCursor() {
    const [position, setPosition] = useState({
        x: -100,
        y: -100
    });

    const [hovering, setHovering] = useState(false);
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        const handleMouseMove = (e) => {
            setPosition({
                x: e.clientX,
                y: e.clientY
            });

            setVisible(true);

            const target = e.target;

            const interactive = target.closest(
                "button, a, input, textarea, select, " +
                "[role='button'], [onclick], label, " +
                ".clickable, .cursor-hover"
            );

            setHovering(Boolean(interactive));
        };

        const handleMouseLeave = () => {
            setVisible(false);
        };

        const handleMouseEnter = () => {
            setVisible(true);
        };

        window.addEventListener("mousemove", handleMouseMove);
        document.addEventListener("mouseleave", handleMouseLeave);
        document.addEventListener("mouseenter", handleMouseEnter);

        return () => {
            window.removeEventListener("mousemove", handleMouseMove);
            document.removeEventListener("mouseleave", handleMouseLeave);
            document.removeEventListener("mouseenter", handleMouseEnter);
        };
    }, []);

    return (
        <div
            className={`
                custom-cursor
                ${hovering ? "cursor-hover" : ""}
                ${visible ? "cursor-visible" : ""}
            `}
            style={{
                left: `${position.x}px`,
                top: `${position.y}px`
            }}
        />
    );
}

export default CustomCursor;
