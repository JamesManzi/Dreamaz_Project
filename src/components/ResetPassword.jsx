
import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import api from "../api";

import {
    FaLock,
    FaEye,
    FaEyeSlash,
    FaArrowLeft,
    FaCircleCheck
} from "react-icons/fa6";

import "../styles/ResetPassword.css";
import CustomCursor from "./CustomCursor";

function ResetPassword() {
    const location = useLocation();
    const navigate = useNavigate();

    // Receive email and reset token from VerifyCode.jsx
    const email = location.state?.email;
    const resetToken = location.state?.resetToken;

    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");
    const [success, setSuccess] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();

        setMessage("");
        setSuccess(false);

        // Check email and reset token
        if (!email || !resetToken) {
            setMessage(
                "Invalid or expired password reset session. Please verify your email again."
            );
            return;
        }

        // Validate password
        if (password.length < 8) {
            setMessage("Password must contain at least 8 characters.");
            return;
        }

        // Confirm password
        if (password !== confirmPassword) {
            setMessage("Passwords do not match.");
            return;
        }

        setLoading(true);

        try {
            const response = await api.post("/reset-password", {
                email,
                resetToken,
                password
            });

            setSuccess(true);

            setMessage(
                response.data.message ||
                "Your password has been reset successfully!"
            );

            setPassword("");
            setConfirmPassword("");

            setTimeout(() => {
                navigate("/login", { replace: true });
            }, 2000);

        } catch (error) {
            console.error(
                "Reset password error:",
                error.response?.data || error.message
            );

            setMessage(
                error.response?.data?.message ||
                "Unable to reset your password. Please try again."
            );

        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="reset-container">
            <div className="reset-card">

                <div className="reset-icon">
                    {success ? <FaCircleCheck /> : <FaLock />}
                </div>

                <h1>Reset Password</h1>

                <p className="reset-description">
                    Create a new password for your account.
                    Make sure it is strong and secure.
                </p>

                {email && (
                    <p className="reset-email">
                        Resetting password for: {email}
                    </p>
                )}

                <form onSubmit={handleSubmit}>

                    <label htmlFor="password">
                        New Password
                    </label>

                    <div className="reset-input">
                        <FaLock />

                        <input
                            type={showPassword ? "text" : "password"}
                            id="password"
                            placeholder="Enter new password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                            minLength={8}
                            disabled={loading || success}
                        />

                        <button
                            type="button"
                            className="password-toggle"
                            onClick={() => setShowPassword(!showPassword)}
                            disabled={loading || success}
                        >
                            {showPassword ? <FaEyeSlash /> : <FaEye />}
                        </button>
                    </div>

                    <label htmlFor="confirmPassword">
                        Confirm New Password
                    </label>

                    <div className="reset-input">
                        <FaLock />

                        <input
                            type={showConfirmPassword ? "text" : "password"}
                            id="confirmPassword"
                            placeholder="Confirm new password"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            required
                            minLength={8}
                            disabled={loading || success}
                        />

                        <button
                            type="button"
                            className="password-toggle"
                            onClick={() =>
                                setShowConfirmPassword(!showConfirmPassword)
                            }
                            disabled={loading || success}
                        >
                            {showConfirmPassword ? <FaEyeSlash /> : <FaEye />}
                        </button>
                    </div>

                    <p className="password-hint">
                        Password must contain at least 8 characters.
                    </p>

                    <button
                        type="submit"
                        className="reset-submit"
                        disabled={loading || success || !resetToken}
                    >
                        {loading
                            ? "Resetting..."
                            : success
                                ? "Password Reset"
                                : "Reset Password"}
                    </button>

                </form>

                {message && (
                    <p
                        className={`reset-message ${
                            success ? "success-message" : "error-message"
                        }`}
                        role="status"
                    >
                        {message}
                    </p>
                )}

                <Link to="/login" className="reset-back">
                    <FaArrowLeft />
                    Back to Login
                </Link>

            </div>

            <CustomCursor />
        </div>
    );
}

export default ResetPassword;
