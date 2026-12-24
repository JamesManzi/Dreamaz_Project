
import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import api from "../api";

import {
    FaEnvelope,
    FaArrowLeft,
    FaShieldHalved
} from "react-icons/fa6";

import "../styles/VerifyCode.css";
import CustomCursor from "./CustomCursor";

function VerifyCode() {
    const [code, setCode] = useState("");
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);

    const location = useLocation();
    const navigate = useNavigate();

    const email = location.state?.email;

    const handleSubmit = async (e) => {
        e.preventDefault();

        setMessage("");

        // Check whether email exists
        if (!email) {
            setMessage("Email address is missing. Please start again.");
            return;
        }

        // Check whether code is entered
        if (!code.trim()) {
            setMessage("Please enter your verification code.");
            return;
        }

        // Validate six-digit code
        if (!/^\d{6}$/.test(code)) {
            setMessage("Please enter a valid 6-digit code.");
            return;
        }

        setLoading(true);

        try {
            const response = await api.post("/verify-reset-code", {
                email,
                code
            });

            // Check whether backend returned reset authorization token
            if (!response.data.resetToken) {
                setMessage("Verification failed. Please try again.");
                return;
            }

            // Continue to password reset page
            navigate("/reset-password", {
                state: {
                    email,
                    resetToken: response.data.resetToken
                }
            });

        } catch (error) {
            console.error(
                "Verification error:",
                error.response?.data || error.message
            );

            setMessage(
                error.response?.data?.message ||
                "Invalid or expired verification code. Please try again."
            );

        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="verify-container">
            <div className="verify-card">

                <div className="verify-icon">
                    <FaShieldHalved />
                </div>

                <h1>Verify Your Email</h1>

                <p className="verify-description">
                    Enter the 6-digit verification code we sent
                    to your email address.
                </p>

                {email ? (
                    <>
                        <div className="verify-email">
                            <FaEnvelope />
                            <span>{email}</span>
                        </div>

                        <form onSubmit={handleSubmit}>

                            <label htmlFor="verification-code">
                                Verification Code
                            </label>

                            <input
                                type="text"
                                id="verification-code"
                                placeholder="Enter 6-digit code"
                                value={code}
                                onChange={(e) =>
                                    setCode(
                                        e.target.value
                                            .replace(/\D/g, "")
                                            .slice(0, 6)
                                    )
                                }
                                inputMode="numeric"
                                maxLength={6}
                                autoComplete="one-time-code"
                                required
                                disabled={loading}
                            />

                            <button
                                type="submit"
                                disabled={loading}
                            >
                                {loading
                                    ? "Verifying..."
                                    : "Verify Code"}
                            </button>

                        </form>

                        {message && (
                            <p
                                className="verify-message"
                                role="alert"
                            >
                                {message}
                            </p>
                        )}
                    </>
                ) : (
                    <p className="verify-message" role="alert">
                        Email address is missing. Please start again.
                    </p>
                )}

                <Link
                    to="/forgot-password"
                    className="back-forgot"
                >
                    <FaArrowLeft />
                    Back to Forgot Password
                </Link>

            </div>

            <CustomCursor />
        </div>
    );
}

export default VerifyCode;
