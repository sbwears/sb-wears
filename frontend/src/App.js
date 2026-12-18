import {
  BrowserRouter as Router,
  Routes,
  Route,
  useLocation,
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

// Pages that show the shared Navbar above their content.
// (Home has its own header; product pages add the Navbar in their route.)
const NAVBAR_PATHS = ["/contact", "/productsList", "/subcategory", "/account", "/trackorder"];

function Layout({ children }) {
  const location = useLocation();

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
          <Route path="/productsList" element={<><ProductsListing /> <Footer /> </>} />
          <Route path="/subcategory" element={<><SubCategory /> <Footer /> </>} />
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
