import React from "react";
import SB from "./Assets/SB_WEARS.png";

const Navbar = () => (
  <nav className="sticky top-0 z-10 flex items-center justify-center p-4 bg-white shadow-md">
    <img src={SB} alt="SB Wears" className="w-10 h-10" />
  </nav>
);

export default Navbar;
