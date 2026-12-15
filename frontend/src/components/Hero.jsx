import axios from "axios";
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import fallbackBanner from "./Assets/sb_wears.jpg";
import { resolveImageUrl } from "../utils/imageUrl";

const Hero = () => {
  const navigate = useNavigate();
  const handleClick = () => {
    navigate(`/productsList`);
  };

  const [banner, setBanner] = useState([]);
  const bannerImage = banner[0]?.image
    ? resolveImageUrl(banner[0].image)
    : fallbackBanner;

  const getBanner = async () => {
    try {
      const response = await axios.get("/api/admin/banner");
      setBanner(response.data);
    } catch (error) {
      console.log(error);
    }
  };

  console.log(banner);

  useEffect(() => {
    getBanner();
  }, []);

  return (
    <div className="relative w-full ">
      <img
        src={bannerImage}
        alt="Sale Background"
        className="w-full object-cover hover:cursor-pointer"
        onClick={handleClick}
        onError={(event) => {
          event.currentTarget.onerror = null;
          event.currentTarget.src = fallbackBanner;
        }}
      />
      {/* <div class="flex items-center justify-center pb-10 text-gray-300 ">
        <p class="text-center w-full text-xs mb-4  py-2 bg-buttonColor">
          SHOP FOR 2499 GET EXTRA 10% OFF | CODE: SALE10{" "}
        </p>
      </div> */}
    </div>
  );
};

export default Hero;
