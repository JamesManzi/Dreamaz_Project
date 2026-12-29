
import {
    BrowserRouter,
    Routes,
    Route,
    useLocation
} from "react-router-dom";

import { GoogleOAuthProvider } from "@react-oauth/google";

// Pages
import Home from "./pages/Home";
import AdminDashboard from "./pages/AdminDashboard";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Works from "./pages/Works";
import About from "./pages/About";
import Contact from "./pages/Contact";
import Merchs from "./pages/Merchs";
import Privacy from "./pages/Privacy";

// Admin components
import Setting from "./components/Setting";
import CreateUsers from "./components/CreateUsers";
import ManageUsers from "./components/ManageUsers";
import CreateProduct from "./components/CreateProduct";
import ManageProducts from "./components/ManageProducts";
import CreateTrending from "./components/CreateTrending";
import ManageTrendings from "./components/ManageTrendings";
import ManageOrders from "./components/ManageOrders";
import AdminNavbar from "./components/AdminNavbar";

// Buyer components
import Cart from "./components/Cart";
import Checkout from "./components/Checkout";
import OrderSuccess from "./components/OrderSuccess";
import MyOrders from "./components/MyOrders";
import BuyerProfile from "./components/BuyerProfile";
import BuyerOrders from "./components/BuyerOrders";

// Other components
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import Hero from "./components/Hero";
import ForgotPassword from "./components/ForgotPassword";
import ResetPassword from "./components/ResetPassword";
import VerifyCode from "./components/VerifyCode";

// Application Layout
function AppLayout() {
    const location = useLocation();

    // Authentication pages
    const hideNavbar = [
        "/login",
        "/register",
        "/forgot-password",
        "/reset-password",
        "/verify-code"
    ].includes(location.pathname);

    // Admin pages
    const isAdminPage = [
        "/admin-dashboard",
        "/setting",
        "/create-users",
        "/manage-users",
        "/create-product",
        "/manage-products",
        "/createTrending",
        "/manage-trendings",
        "/manageOrders"
    ].includes(location.pathname);

    return (
        <>
            {/* Navigation */}
            {!hideNavbar && (
                isAdminPage ? <AdminNavbar /> : <Navbar />
            )}

            {/* Application Routes */}
            <Routes>
                {/* Public pages */}
                <Route path="/" element={<Home />} />
                <Route path="/works" element={<Works />} />
                <Route path="/about" element={<About />} />
                <Route path="/contact" element={<Contact />} />
                <Route path="/merchs" element={<Merchs />} />
                <Route path="/privacy" element={<Privacy />} />

                {/* Authentication */}
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/forgot-password" element={<ForgotPassword />} />
                <Route path="/reset-password" element={<ResetPassword />} />
                <Route path="/verify-code" element={<VerifyCode />} />

                {/* Admin dashboard */}
                <Route path="/admin-dashboard" element={<AdminDashboard />} />
                <Route path="/setting" element={<Setting />} />
                <Route path="/create-users" element={<CreateUsers />} />
                <Route path="/manage-users" element={<ManageUsers />} />
                <Route path="/create-product" element={<CreateProduct />} />
                <Route path="/manage-products" element={<ManageProducts />} />
                <Route path="/createTrending" element={<CreateTrending />} />
                <Route path="/manage-trendings" element={<ManageTrendings />} />
                <Route path="/manageOrders" element={<ManageOrders />} />

                {/* Buyer dashboard */}
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/buyerProfile" element={<BuyerProfile />} />
                <Route path="/cart" element={<Cart />} />
                <Route path="/checkout" element={<Checkout />} />
                <Route path="/order-success" element={<OrderSuccess />} />
                <Route path="/myOrders" element={<MyOrders />} />
                <Route path="/orders" element={<BuyerOrders />} />

                {/* Other components */}
                <Route path="/hero" element={<Hero />} />
                <Route path="/footer" element={<Footer />} />
            </Routes>
        </>
    );
}

// Main App Component
function App() {
    const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID?.trim();

    if (!googleClientId) {
        console.error(
            "VITE_GOOGLE_CLIENT_ID is missing from frontend .env"
        );
    }

    return (
        <GoogleOAuthProvider clientId={googleClientId || ""}>
            <BrowserRouter>
                <AppLayout />
            </BrowserRouter>
        </GoogleOAuthProvider>
    );
}

export default App;
