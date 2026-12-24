
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api";

import {
    FaEnvelope,
    FaArrowLeft,
    FaLock
} from "react-icons/fa6";

import "../styles/ForgotPassword.css";
import CustomCursor from "./CustomCursor";

function ForgotPassword() {
    const [email, setEmail] = useState("");
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);

    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();

        setMessage("");
        setSuccess(false);

        const normalizedEmail = email.trim().toLowerCase();

        // Check if email is empty
        if (!normalizedEmail) {
            setMessage("Please enter your email address.");
            return;
        }

        // Validate email format
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailRegex.test(normalizedEmail)) {
            setMessage("Please enter a valid email address.");
            return;
        }

        setLoading(true);

        try {
            const response = await api.post("/forgot-password", {
                email: normalizedEmail
            });

            // Navigate only if the backend confirms success
            if (response.data.success === true) {
                setSuccess(true);

                navigate("/verify-code", {
                    state: { email: normalizedEmail }
                });

                return;
            }

            // Email was not confirmed by the backend
            setMessage(
                response.data.message || "No account found with this email address."
            );

        } catch (error) {
            console.error(
                "Forgot password error:",
                error.response?.data || error.message
            );

            setMessage(
                error.response?.data?.message ||
                "Unable to process your request. Please try again."
            );

        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="forgot-container">
            <div className="forgot-card">

                <div className="forgot-icon">
                    <FaLock />
                </div>

                <h1>Forgot Password?</h1>

                <p className="forgot-description">
                    Enter your registered email address and we'll
                    send you a 6-digit verification code to reset
                    your password.
                </p>

                <form onSubmit={handleSubmit}>

                    <label htmlFor="email">
                        Email Address
                    </label>

                    <div className="forgot-input">
                        <FaEnvelope />

                        <input
                            type="email"
                            id="email"
                            placeholder="Enter your email address"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                            disabled={loading}
                        />
                    </div>

                    <button type="submit" disabled={loading}>
                        {loading ? "Sending Code..." : "Send Verification Code"}
                    </button>

                </form>

                {message && (
                    <p
                        className="forgot-message"
                        role="status"
                        style={{
                            color: success ? "green" : "red"
                        }}
                    >
                        {message}
                    </p>
                )}

                <Link to="/login" className="back-login">
                    <FaArrowLeft />
                    Back to Login
                </Link>

            </div>

            <CustomCursor />
        </div>
    );
}

export default ForgotPassword;
