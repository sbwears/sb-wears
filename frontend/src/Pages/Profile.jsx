import { useEffect, useState } from "react";
import UserProfile from "../components/UserProfile";
import MyOrders from "../components/MyOrders";
import WishList from "../components/WishList";
import RecentlyViewed from "../components/RecentlyViewed";
import { CiHeart } from "react-icons/ci";
import { MdHistory } from "react-icons/md";
import { getWishlist, logout, useShopStorage } from "../utils/shopStorage";
import { CiPower } from "react-icons/ci";
import { PiSuitcaseSimpleThin } from "react-icons/pi";
import { VscAccount } from "react-icons/vsc";
import { useNavigate, useSearchParams } from "react-router-dom";
import axios from "axios";

function Profile() {
  // Kept in the address so other pages can link to a section, e.g. ?section=wishlist
  const [searchParams, setSearchParams] = useSearchParams();
  const activeSection = searchParams.get("section") || "profile";
  const [count, setCount] = useState(0);
  const wishlistCount = useShopStorage(getWishlist).length;

  const handleSectionChange = (section) => {
    setSearchParams({ section }, { replace: true });
  };
  const navigate = useNavigate()
  const userId = localStorage.getItem("userId");
    useEffect(() => {
      if (!userId){
        navigate('/')
        return
      }
    const fetchOrders = async () => {
      try {
        const response = await axios.get(`/api/orders/user/${userId}?limit=1`)
        setCount(response.data.total || 0)
      } catch (err) {
        console.error("Error fetching the orders : " , err)
      } 
    }

    fetchOrders()
  }, [navigate, userId])

  return (
    <div className="min-h-screen lg:ml-32 p-4 flex flex-col md:flex-row lg:flex-row">
      <div className="lg:w-72 bg-white border border-black rounded-3xl p-6 h-fit mb-8 lg:mb-0 lg:mr-8 md:mr-5">
        <div className="space-y-3">
          <MenuItem
            icon={<VscAccount className="w-6 h-6" />}
            text="My Profile"
            onClick={() => handleSectionChange("profile")}
          />
          <MenuItem
            icon={<PiSuitcaseSimpleThin className="w-6 h-6" />}
            text="My Orders"
            badge={count}
            onClick={() => handleSectionChange("orders")}
          />
          <MenuItem
            icon={<CiHeart className="w-6 h-6" />}
            text="My Wishlist"
            badge={wishlistCount}
            onClick={() => handleSectionChange("wishlist")}
          />
          <MenuItem
            icon={<MdHistory className="w-6 h-6" />}
            text="Recently Viewed"
            onClick={() => handleSectionChange("recent")}
          />
          <MenuItem
            icon={
              <CiPower
                className="w-6 h-6"
                />
              }
              text="Log Out"
              onClick={() => {
                logout();
                navigate("/");
              }}
          />
        </div>
      </div>

      <div className="flex-1">
        {activeSection === "profile" && <UserProfile />}
        {activeSection === "orders" && <MyOrders />}
        {activeSection === "wishlist" && <WishList />}
        {activeSection === "recent" && <RecentlyViewed layout="grid" />}
      </div>
    </div>
  );
}

function MenuItem({ icon, text, badge, onClick }) {
  return (
    <div
      className="flex items-center justify-between p-3 hover:bg-slate-100 rounded-lg cursor-pointer"
      onClick={onClick}
    >
      <div className="flex items-center gap-3">
        <span>{icon}</span>
        <span className="text-gray-800">{text}</span>
      </div>
      {badge > 0 && (
        <span className="bg-white/80 px-2 py-1 rounded-full text-sm">
          {badge}
        </span>
      )}
    </div>
  );
}

export default Profile;
