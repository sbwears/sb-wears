import { useEffect } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  useLocation,
  useNavigationType,
  Navigate,
} from "react-router-dom";
import Navbar from "./components/Navbar.jsx";
import Footer from "./components/Footer";
import Home from "./Pages/Home";
import Contact from "./Pages/Contact";
import ProductsListing from "./Pages/ProductsListing.jsx";
import ProductPage from "./Pages/ProductPage.jsx";
import Profile from "./Pages/Profile.jsx";
import TrackOrder from "./Pages/TrackOrder.jsx";
import Checkout from "./Pages/Checkout.jsx";
import Login from "./Admin/Pages/Login.jsx";
import Dashboard from "./Admin/Pages/Dashboard.jsx";
import SubCategory from "./Pages/SubCategory.jsx";
import PaymentSuccess from "./Pages/PaymentSuccess.jsx";
import Department from "./Pages/Department.jsx";
import Terms from "./Pages/Terms.jsx";
import PrivacyPolicy from "./Pages/PrivacyPolicy.jsx";
import ComingSoon from "./Pages/ComingSoon.jsx";
import { COMING_SOON, OPEN_PATHS } from "./siteMode";

// Pages that show the shared Navbar above their content.
// (Home and product pages add the Navbar themselves.)
const NAVBAR_PATHS = ["/contact", "/productsList", "/subcategory", "/account", "/trackorder"];

function Layout({ children }) {
  const location = useLocation();
  const navigationType = useNavigationType();

  // Start new pages at the top; going back keeps the earlier scroll position.
  useEffect(() => {
    if (navigationType !== "POP") window.scrollTo(0, 0);
  }, [location.pathname, navigationType]);

  const isOpenPath = OPEN_PATHS.some((path) => location.pathname.startsWith(path));
  if (COMING_SOON && !isOpenPath) return <ComingSoon />;

  return (
    <>
      {NAVBAR_PATHS.includes(location.pathname) && <Navbar />}
      {children}
    </>
  );
}

function ProtectedRoute({ element }) {
  const isAuthenticated = localStorage.getItem("adminToken");
  return isAuthenticated ? element : <Navigate to="/admin/login" />;
}

function App() {
  return (
    <Router>
      <Layout>
        <Routes>
          <Route path="/" element={<><Home /> <Footer /> </>} />
          <Route path="/contact" element={<><Contact /> <Footer /> </>} />
          <Route path="/privacy" element={<>{!COMING_SOON && <Navbar />}<PrivacyPolicy /> <Footer /> </>} />
          <Route path="/terms" element={<>{!COMING_SOON && <Navbar />}<Terms /> <Footer /> </>} />
          <Route path="/productsList" element={<><ProductsListing /> <Footer /> </>} />
          <Route path="/subcategory" element={<><SubCategory /> <Footer /> </>} />
          <Route path="/shop/:department" element={<><Navbar /><Department /> <Footer /> </>} />
          <Route path="/product/:id" element={<><Navbar /><ProductPage /> <Footer /> </>} />
          <Route path="/account" element={<><Profile /> <Footer /> </>} />
          <Route path="/PaymentSuccess" element={<><PaymentSuccess /> <Footer /> </>} />
          <Route path="/trackorder" element={<><TrackOrder /> <Footer /> </>} />
          <Route path="/checkout" element={<><Checkout /> <Footer /> </>} />
          <Route path="/admin/login" element={<Login />} />
          <Route
            path="/admin/dashboard"
            element={<ProtectedRoute element={<Dashboard />} />}
          />
        </Routes>
      </Layout>
    </Router>
  );
}

export default App;
