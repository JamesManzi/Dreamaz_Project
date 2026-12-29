
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";
import api from "../api";
import { useMessage } from "./ShowMessage";
import Footer from "./Footer";
import DashboardNavbar from "./DashboardNavbar";
import "../styles/BuyerProfile.css";

function BuyerProfile() {
    const navigate = useNavigate();
    const { showSuccess, showError } = useMessage();

    const [user, setUser] = useState({});

    const [formData, setFormData] = useState({
        username: "",
        email: "",
        currentPassword: "",
        password: "",
        confirmPassword: ""
    });

    const [showPasswords, setShowPasswords] = useState({
        currentPassword: false,
        password: false,
        confirmPassword: false
    });

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [editing, setEditing] = useState(false);

    const token = localStorage.getItem("token");

    // Fetch buyer profile
    useEffect(() => {
        const fetchProfile = async () => {
            if (!token || !localStorage.getItem("userId")) {
                navigate("/login");
                return;
            }

            try {
                const res = await api.get("/buyerProfile", {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                });

                if (res.data.success) {
                    const profile = res.data.user;

                    setUser(profile);

                    setFormData({
                        username: profile.username || "",
                        email: profile.email || "",
                        currentPassword: "",
                        password: "",
                        confirmPassword: ""
                    });
                } else {
                    showError("Unable to find your profile.");
                }

            } catch (error) {
                console.error("Profile loading error:", error);

                showError(
                    error.response?.data?.message ||
                    "Failed to load your profile."
                );

            } finally {
                setLoading(false);
            }
        };

        fetchProfile();
    }, [navigate, token]);

    // Handle input changes
    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    // Toggle individual password visibility
    const togglePassword = (field) => {
        setShowPasswords(prev => ({
            ...prev,
            [field]: !prev[field]
        }));
    };

    // Reset password visibility
    const resetPasswordVisibility = () => {
        setShowPasswords({
            currentPassword: false,
            password: false,
            confirmPassword: false
        });
    };

    // Reset form
    const resetForm = () => {
        setFormData({
            username: user.username || "",
            email: user.email || "",
            currentPassword: "",
            password: "",
            confirmPassword: ""
        });

        resetPasswordVisibility();
    };

    // Cancel editing
    const handleCancel = () => {
        resetForm();
        setEditing(false);
    };

    // Save account information
    const handleSave = async (e) => {
        e.preventDefault();

        if (!formData.username.trim() || !formData.email.trim()) {
            showError("Username and email are required.");
            return;
        }

        const changingPassword =
            Boolean(
                formData.currentPassword ||
                formData.password ||
                formData.confirmPassword
            );

        // Validate password changes
        if (changingPassword) {

            if (!formData.currentPassword) {
                showError("Enter your current password.");
                return;
            }

            if (!formData.password) {
                showError("Enter your new password.");
                return;
            }

            if (formData.password.length < 6) {
                showError("Password must contain at least 6 characters.");
                return;
            }

            if (formData.password !== formData.confirmPassword) {
                showError("New passwords do not match.");
                return;
            }
        }

        try {
            setSaving(true);

            // Only send permitted account fields
            const updateData = {
                username: formData.username.trim(),
                email: formData.email.trim()
            };

            // Include password only when changing it
            if (changingPassword) {
                updateData.currentPassword = formData.currentPassword;
                updateData.password = formData.password;
            }

            const res = await api.put(
                "/updateBuyer",
                updateData,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            if (res.data.success) {

                const updatedUser = {
    ...user,
    username: res.data.updatedUser.username,
    email: res.data.updatedUser.email
};

                setUser(updatedUser);

                setFormData({
                    username: updatedUser.username,
                    email: updatedUser.email,
                    currentPassword: "",
                    password: "",
                    confirmPassword: ""
                });

                resetPasswordVisibility();
                setEditing(false);

                showSuccess("Account updated successfully.");

            } else {
                showError(
                    res.data.message || "Account update failed."
                );
            }

        } catch (error) {
            console.error("Profile update error:", error);

            showError(
                error.response?.data?.message ||
                "Unable to update your account."
            );

        } finally {
            setSaving(false);
        }
    };

    // Account completion
    const completion = Math.round(
        [user.username, user.email].filter(
            value => value && String(value).trim()
        ).length / 2 * 100
    );

    if (loading) {
        return (
            <div className="profile-loading">
                <div className="profile-spinner"></div>
                <p>Loading your profile...</p>
            </div>
        );
    }

    return (
        <>
            <DashboardNavbar />

            <main className="buyer-profile-page">
                <div className="profile-container">

                    {/* Page Heading */}
                    <div className="profile-page-heading">
                        <div>
                            <span>MY ACCOUNT</span>
                            <h1>Account Settings</h1>
                            <p>
                                Manage your username, email and password.
                            </p>
                        </div>

                        {!editing && (
                            <button
                                type="button"
                                className="edit-profile-btn"
                                onClick={() => {
                                    resetForm();
                                    setEditing(true);
                                }}
                            >
                                ✎ Edit Account
                            </button>
                        )}
                    </div>

                    <div className="profile-layout">

                        {/* Profile Sidebar */}
                        <aside className="profile-sidebar">

                            <div className="profile-avatar">
                                {(user.username || "U")
                                    .charAt(0)
                                    .toUpperCase()}
                            </div>

                            <h2>{user.username || "Customer"}</h2>

                            <p>
                                {user.email || "No email available"}
                            </p>

                            <div className="profile-status">
                                <span></span>
                                Active Account
                            </div>

                            {/* Account Completion */}
                            <div className="profile-completion">

                                <div className="completion-heading">
                                    <span>Account completion</span>
                                    <strong>{completion}%</strong>
                                </div>

                                <div className="completion-track">
                                    <div
                                        className="completion-fill"
                                        style={{
                                            width: `${completion}%`
                                        }}
                                    ></div>
                                </div>

                                <small>
                                    Keep your account information updated.
                                </small>

                            </div>

                            {/* Sidebar Navigation */}
                            <div className="profile-sidebar-links">

                                <button
                                    type="button"
                                    className="selected"
                                    onClick={() => window.scrollTo({
                                        top: 0,
                                        behavior: "smooth"
                                    })}
                                >
                                    <span>♙</span>
                                    Account Settings
                                </button>

                                <button
                                    type="button"
                                    onClick={() => navigate("/cart")}
                                >
                                    <span>🛒</span>
                                    My Cart
                                </button>

                                <button
                                    type="button"
                                    onClick={() => navigate("/orders")}
                                >
                                    <span>▤</span>
                                    My Orders
                                </button>

                                <button
                                    type="button"
                                    onClick={() => navigate("/products")}
                                >
                                    <span>⌕</span>
                                    Browse Artworks
                                </button>

                            </div>
                        </aside>

                        {/* Account Details */}
                        <section className="profile-details">

                            <div className="profile-details-heading">
                                <div>
                                    <h2>Account Information</h2>
                                    <p>
                                        Update your account credentials.
                                    </p>
                                </div>

                                <span className="profile-account-label">
                                    Buyer Account
                                </span>
                            </div>

                            <form onSubmit={handleSave}>

                                <div className="profile-form-grid">

                                    {/* Username */}
                                    <div className="profile-field">
                                        <label htmlFor="username">
                                            Username
                                        </label>

                                        <input
                                            type="text"
                                            id="username"
                                            name="username"
                                            value={formData.username}
                                            onChange={handleChange}
                                            disabled={!editing || saving}
                                            placeholder="Enter your username"
                                            autoComplete="username"
                                            required
                                        />
                                    </div>

                                    {/* Email */}
                                    <div className="profile-field">
                                        <label htmlFor="email">
                                            Email Address
                                        </label>

                                        <input
                                            type="email"
                                            id="email"
                                            name="email"
                                            value={formData.email}
                                            onChange={handleChange}
                                            disabled={!editing || saving}
                                            placeholder="Enter your email"
                                            autoComplete="email"
                                            required
                                        />
                                    </div>

                                    {/* Password Section */}
                                    {editing && (
                                        <>
                                            <div className="password-section-heading full-width">
                                                <h3>Change Password</h3>
                                                <p>
                                                    Leave these fields empty if
                                                    you don't want to change
                                                    your password.
                                                </p>
                                            </div>

                                            {/* Current Password */}
                                            <div className="profile-field full-width">
                                                <label htmlFor="currentPassword">
                                                    Current Password
                                                </label>

                                                <div className="password-input-wrapper">
                                                    <input
                                                        type={
                                                            showPasswords.currentPassword
                                                                ? "text"
                                                                : "password"
                                                        }
                                                        id="currentPassword"
                                                        name="currentPassword"
                                                        value={formData.currentPassword}
                                                        onChange={handleChange}
                                                        disabled={saving}
                                                        placeholder="Enter your current password"
                                                        autoComplete="current-password"
                                                    />

                                                    <button
                                                        type="button"
                                                        className="password-toggle"
                                                        onClick={() => togglePassword("currentPassword")}
                                                        aria-label={
                                                            showPasswords.currentPassword
                                                                ? "Hide current password"
                                                                : "Show current password"
                                                        }
                                                    >
                                                        {showPasswords.currentPassword
                                                            ? <EyeOff size={19} />
                                                            : <Eye size={19} />
                                                        }
                                                    </button>
                                                </div>
                                            </div>

                                            {/* New Password */}
                                            <div className="profile-field">
                                                <label htmlFor="password">
                                                    New Password
                                                </label>

                                                <div className="password-input-wrapper">
                                                    <input
                                                        type={
                                                            showPasswords.password
                                                                ? "text"
                                                                : "password"
                                                        }
                                                        id="password"
                                                        name="password"
                                                        value={formData.password}
                                                        onChange={handleChange}
                                                        disabled={saving}
                                                        placeholder="Enter new password"
                                                        autoComplete="new-password"
                                                        minLength="6"
                                                    />

                                                    <button
                                                        type="button"
                                                        className="password-toggle"
                                                        onClick={() => togglePassword("password")}
                                                        aria-label={
                                                            showPasswords.password
                                                                ? "Hide new password"
                                                                : "Show new password"
                                                        }
                                                    >
                                                        {showPasswords.password
                                                            ? <EyeOff size={19} />
                                                            : <Eye size={19} />
                                                        }
                                                    </button>
                                                </div>
                                            </div>

                                            {/* Confirm Password */}
                                            <div className="profile-field">
                                                <label htmlFor="confirmPassword">
                                                    Confirm New Password
                                                </label>

                                                <div className="password-input-wrapper">
                                                    <input
                                                        type={
                                                            showPasswords.confirmPassword
                                                                ? "text"
                                                                : "password"
                                                        }
                                                        id="confirmPassword"
                                                        name="confirmPassword"
                                                        value={formData.confirmPassword}
                                                        onChange={handleChange}
                                                        disabled={saving}
                                                        placeholder="Confirm new password"
                                                        autoComplete="new-password"
                                                    />

                                                    <button
                                                        type="button"
                                                        className="password-toggle"
                                                        onClick={() => togglePassword("confirmPassword")}
                                                        aria-label={
                                                            showPasswords.confirmPassword
                                                                ? "Hide confirm password"
                                                                : "Show confirm password"
                                                        }
                                                    >
                                                        {showPasswords.confirmPassword
                                                            ? <EyeOff size={19} />
                                                            : <Eye size={19} />
                                                        }
                                                    </button>
                                                </div>
                                            </div>
                                        </>
                                    )}

                                </div>

                                {/* Form Actions */}
                                {editing && (
                                    <div className="profile-form-actions">

                                        <button
                                            type="button"
                                            className="cancel-profile-btn"
                                            onClick={handleCancel}
                                            disabled={saving}
                                        >
                                            Cancel
                                        </button>

                                        <button
                                            type="submit"
                                            className="save-profile-btn"
                                            disabled={saving}
                                        >
                                            {saving
                                                ? "Saving..."
                                                : "Save Changes"}
                                        </button>

                                    </div>
                                )}

                            </form>

                            {/* Security Note */}
                            <div className="profile-security-note">
                                <span>🔒</span>

                                <div>
                                    <strong>Your Account Security</strong>

                                    <p>
                                        Your password is protected.
                                        Use a strong password and never share
                                        your login credentials.
                                    </p>
                                </div>
                            </div>

                        </section>
                    </div>
                </div>
            </main>

            <Footer />
        </>
    );
}

export default BuyerProfile;
