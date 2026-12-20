import React, { useCallback, useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { FiShoppingCart } from "react-icons/fi";
import { IoArrowBack, IoCallOutline, IoClose } from "react-icons/io5";
import { MdAccountCircle } from "react-icons/md";
import { CiSearch } from "react-icons/ci";
import axios from "axios";
import logo from "./Assets/logo.png";
import Cart from "./Cart";
import Login from "./Login";

// Pages that show a back arrow in place of the search button.
const BACK_ARROW_PATHS = ["/account"];

// Site header. Phones: logo in the left corner with search beside it.
// Larger screens: search on the left and the logo in the centre.
// `sticky` keeps it in view while the page scrolls.
const Navbar = ({ sticky = false }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isAccountOpen, setIsAccountOpen] = useState(false);
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [cartCount, setCartCount] = useState(0);

  const isLoggedIn = Boolean(localStorage.getItem("userToken"));
  const showBackArrow = BACK_ARROW_PATHS.includes(location.pathname);

  const updateCartCount = useCallback(async () => {
    const userId = localStorage.getItem("userId");
    if (!userId) return;
    try {
      const response = await axios.get(`/api/users/user/${userId}`);
      setCartCount(response.data.cart?.length || 0);
    } catch (error) {
      console.error("Error fetching cart:", error);
    }
  }, []);

  useEffect(() => {
    updateCartCount();
    window.addEventListener("cartUpdated", updateCartCount);
    return () => window.removeEventListener("cartUpdated", updateCartCount);
  }, [updateCartCount]);

  const closeAll = () => {
    setIsCartOpen(false);
    setIsAccountOpen(false);
    setIsLoginOpen(false);
    setIsSearchOpen(false);
  };

  // Close whatever was open when the page changes.
  useEffect(closeAll, [location.pathname, location.search]);

  const toggle = (isOpen, setOpen) => () => {
    closeAll();
    setOpen(!isOpen);
  };

  const goBack = () => {
    const cameFromThisSite =
      location.key !== "default" ||
      document.referrer.startsWith(window.location.origin);
    // Opened directly (a bookmark or new tab): there is no page to return to.
    if (cameFromThisSite) navigate(-1);
    else navigate("/");
  };

  const handleSearch = (event) => {
    event.preventDefault();
    const query = search.trim();
    if (!query) return;
    setSearch("");
    setIsSearchOpen(false);
    navigate(`/productsList?search=${encodeURIComponent(query)}`);
  };

  const iconButton = "flex items-center p-2 text-black md:p-0";

  return (
    <>
      <nav
        className={`z-[45] w-full bg-white shadow-sm ${
          sticky ? "sticky top-0" : "relative"
        }`}
      >
        <div className="flex items-center py-1 pl-1 pr-2 md:grid md:grid-cols-[1fr_auto_1fr] md:px-14 md:py-6">
          <div className={showBackArrow ? "" : "order-2 md:order-none"}>
            {showBackArrow ? (
              <button
                type="button"
                className={iconButton}
                aria-label="Go back"
                onClick={goBack}
              >
                <IoArrowBack className="w-6 h-6" />
              </button>
            ) : (
              <button
                type="button"
                className={`${iconButton} gap-1`}
                aria-label="Search"
                aria-expanded={isSearchOpen}
                onClick={toggle(isSearchOpen, setIsSearchOpen)}
              >
                <CiSearch className="w-6 h-6 md:w-5 md:h-5" />
                <span className="hidden font-light tracking-wide md:inline text-tiny">
                  SEARCH
                </span>
              </button>
            )}
          </div>

          <Link
            to="/"
            className={`flex items-center ${showBackArrow ? "" : "order-1 md:order-none"}`}
          >
            <img className="mr-1 size-12 md:size-16 md:mr-4" src={logo} alt="" />
            <span className="font-serif whitespace-nowrap">SB WEARS</span>
          </Link>

          <div className="relative flex items-center justify-end order-3 ml-auto md:order-none md:ml-0 md:gap-8 text-tiny">
            <Link to="/contact" className={iconButton} aria-label="Contact us">
              <IoCallOutline className="w-6 h-6 md:hidden" />
              <span className="hidden tracking-wide md:inline">CONTACT US</span>
            </Link>

            {isLoggedIn ? (
              <button
                type="button"
                className={iconButton}
                aria-label="Open account menu"
                aria-expanded={isAccountOpen}
                onClick={toggle(isAccountOpen, setIsAccountOpen)}
              >
                <MdAccountCircle className="w-6 h-6" />
              </button>
            ) : (
              <button
                type="button"
                className={iconButton}
                aria-label="Login"
                onClick={toggle(isLoginOpen, setIsLoginOpen)}
              >
                <MdAccountCircle className="w-6 h-6 md:hidden" />
                <span className="hidden tracking-wide md:inline">LOGIN</span>
              </button>
            )}

            {isLoggedIn && (
              <button
                type="button"
                className={`${iconButton} relative`}
                aria-label="Open cart"
                onClick={toggle(isCartOpen, setIsCartOpen)}
              >
                <FiShoppingCart className="w-6 h-6" />
                {cartCount > 0 && (
                  <span className="absolute top-0 right-0 md:-top-1 md:-right-2 bg-red-600 text-white text-xs font-bold px-1.5 py-0.5 rounded-full">
                    {cartCount}
                  </span>
                )}
              </button>
            )}

            {isAccountOpen && isLoggedIn && (
              <div className="absolute right-0 w-48 mt-2 text-base bg-white border rounded-md shadow-lg top-full">
                <div className="flex flex-col gap-3 p-4">
                  <Link
                    to="/account"
                    className="px-2 py-1 text-left rounded-md hover:bg-gray-100"
                    onClick={() => setIsAccountOpen(false)}
                  >
                    My Account
                  </Link>
                  <button
                    type="button"
                    className="px-2 py-1 text-left border rounded-md hover:bg-gray-100"
                    onClick={() => {
                      localStorage.clear();
                      window.location.reload();
                    }}
                  >
                    Logout
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {isSearchOpen && (
          <form
            onSubmit={handleSearch}
            className="flex items-center gap-2 px-4 border-t md:px-14"
          >
            <CiSearch className="w-5 h-5 shrink-0" />
            <input
              className="flex-1 min-w-0 py-3 bg-transparent focus:outline-none"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search..."
              aria-label="Search products"
              autoFocus
            />
            <button
              type="button"
              className="p-2"
              aria-label="Close search"
              onClick={() => setIsSearchOpen(false)}
            >
              <IoClose className="text-xl text-gray-500" />
            </button>
          </form>
        )}
      </nav>

      {isLoginOpen && <Login onClose={() => setIsLoginOpen(false)} />}

      <div
        className={`fixed top-0 right-0 h-full w-full max-w-[400px] bg-white shadow-lg z-50 transition-[transform,visibility] ${
          isCartOpen ? "visible translate-x-0" : "invisible translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between p-4 border-b">
          <h2 className="text-lg font-black">Cart</h2>
          <button
            type="button"
            className="text-xl"
            aria-label="Close cart"
            onClick={() => setIsCartOpen(false)}
          >
            <IoClose className="text-gray-500" />
          </button>
        </div>
        <div className="h-full">
          <Cart />
        </div>
      </div>

      {(isCartOpen || isAccountOpen) && (
        <div
          className="fixed inset-0 z-40 bg-black opacity-50"
          onClick={closeAll}
        />
      )}
    </>
  );
};

export default Navbar;
