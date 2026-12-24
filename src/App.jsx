
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { GoogleOAuthProvider } from "@react-oauth/google";

import Home from "./pages/Home";
import AdminDashboard from "./pages/AdminDashboard";
import Login from "./pages/Login";
import Setting from "./components/Setting";
import CreateUsers from "./components/CreateUsers";
import ManageUsers from "./components/ManageUsers";
import Register from "./pages/Register";
import CreateProduct from "./components/CreateProduct";
import ManageProducts from "./components/ManageProducts";
import Dashboard from "./pages/Dashboard";
import CreateTrending from "./components/CreateTrending";
import Cart from "./components/Cart";
import Checkout from "./components/Checkout";
import OrderSuccess from "./components/OrderSuccess";
import MyOrders from "./components/MyOrders";
import BuyerProfile from "./components/BuyerProfile";
import ManageOrders from "./components/ManageOrders";
import BuyerOrders from "./components/BuyerOrders";
import ManageTrendings from "./components/ManageTrendings";
import Privacy from "./pages/Privacy";
import Navbar from "./components/Navbar";
import Works from "./pages/Works";
import About from "./pages/About";
import Contact from "./pages/Contact";
import Hero from "./components/Hero";
import Merchs from "./pages/Merchs";
import Footer from "./components/Footer";
import ForgotPassword from "./components/ForgotPassword";
import ResetPassword from "./components/ResetPassword";
import VerifyCode from "./components/VerifyCode";
function App() {
    const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID?.trim();

console.log("Google Client ID loaded:", Boolean(googleClientId));
    if (!googleClientId) {
        console.error("VITE_GOOGLE_CLIENT_ID is missing from frontend .env");
    }

    return (
        <GoogleOAuthProvider clientId={googleClientId || ""}>
            <BrowserRouter>
                <Routes>
                    <Route path="/" element={<Home />} />

                    {/* Authentication */}
                    <Route path="/login" element={<Login />} />
                    <Route path="/register" element={<Register />} />

                    {/* Admin */}
                    <Route path="/admin-dashboard" element={<AdminDashboard />} />
                    <Route path="/setting" element={<Setting />} />
                    <Route path="/create-users" element={<CreateUsers />} />
                    <Route path="/manage-users" element={<ManageUsers />} />
                    <Route path="/create-product" element={<CreateProduct />} />
                    <Route path="/manage-products" element={<ManageProducts />} />
                    <Route path="/createTrending" element={<CreateTrending />} />
                    <Route path="/manage-trendings" element={<ManageTrendings />} />
                    <Route path="/manageOrders" element={<ManageOrders />} />

                    {/* Buyer */}
                    <Route path="/dashboard" element={<Dashboard />} />
                    <Route path="/buyerProfile" element={<BuyerProfile />} />
                    <Route path="/cart" element={<Cart />} />
                    <Route path="/checkout" element={<Checkout />} />
                    <Route path="/order-success" element={<OrderSuccess />} />
                    <Route path="/myOrders" element={<MyOrders />} />
                    <Route path="/orders" element={<BuyerOrders />} />
                    <Route path="/privacy" element={<Privacy/>}/>
                    <Route path="/navbar" element={<Navbar/>}/>
                    <Route path="/works" element={<Works/>}/>
                    <Route path="/about" element={<About/>}/>
                    <Route path="/contact" element={<Contact/>}/>
                    <Route path="/hero" element={<Hero/>}/>
                    <Route path="/merchs" element={<Merchs/>}/>
                    <Route path="/footer" element={<Footer/>}/>
                    <Route path="/forgot-password" element={<ForgotPassword/>}/>
                    <Route path="/reset-password" element={<ResetPassword/>}/>
                    <Route path="/verify-code" element={<VerifyCode />} />
                </Routes>
            </BrowserRouter>
        </GoogleOAuthProvider>
    );
}

export default App;
