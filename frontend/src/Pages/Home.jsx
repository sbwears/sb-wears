import React from "react";
import Navbar from "../components/Navbar.jsx";
import Hero from "../components/Hero.jsx";
import ShopByOccasions from "../components/ShopByOccasions.jsx";

const Home = () => (
  <div className="w-full h-full">
    <Navbar sticky />
    <Hero />
    <ShopByOccasions />
  </div>
);

export default Home;
