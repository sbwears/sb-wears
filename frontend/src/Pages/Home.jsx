import React from "react";
import Navbar from "../components/Navbar.jsx";
import Hero from "../components/Hero.jsx";
import ShopSection from "../components/shop/ShopSection.jsx";

const Home = () => (
  <div className="w-full h-full">
    <Navbar sticky />
    <Hero />
    <ShopSection />
  </div>
);

export default Home;
