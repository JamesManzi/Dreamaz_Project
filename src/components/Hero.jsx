
import { useState, useEffect } from "react";
import api from "../api";
import { useMessage } from "./ShowMessage";

function Hero() {
    const [trendings, setTrendings] = useState([]);
    const [loading, setLoading] = useState(false);

    const { showError } = useMessage();

    useEffect(() => {
        const loadTrendings = async () => {
            setLoading(true);

            try {
                const res = await api.get("/loadTrendings");

                if (res.data.success) {
                    setTrendings(res.data.trendings || []);
                } else {
                    showError(res.data.message);
                }

            } catch (error) {
                console.log(error);
                showError("Error loading trending products");
            } finally {
                setLoading(false);
            }
        };

        loadTrendings();
    }, []);

    return (
        <div className="hero-page">

            {loading ? (
                <p>Loading trending products...</p>
            ) : trendings.length > 0 ? (

                trendings.map((trending) => (

                    <div
                        className="trending-card"
                        key={trending._id}
                    >

                        <h2>{trending.name}</h2>

                        <p>{trending.category}</p>

                        <p>{trending.description}</p>

                        <div className="trending-files">

                            {trending.files?.map((file, index) => (

                                <div key={file.public_id || index}>

                                    {file.type === "image" ? (

                                        <img
                                            src={file.url}
                                            alt={trending.name}
                                        />

                                    ) : file.type === "video" ? (

                                        <video
                                            src={file.url}
                                            controls
                                        />

                                    ) : null}

                                </div>

                            ))}

                        </div>

                    </div>

                ))

            ) : (

                <p>No Trending Products Found</p>

            )}

        </div>
    );
}

export default Hero;
