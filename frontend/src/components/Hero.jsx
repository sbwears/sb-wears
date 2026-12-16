import axios from "axios";
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { resolveImageUrl } from "../utils/imageUrl";

const Hero = () => {
  const navigate = useNavigate();
  const handleClick = () => {
    navigate(`/productsList`);
  };

  const [banner, setBanner] = useState([]);
  const bannerImage = banner[0]?.image
    ? resolveImageUrl(banner[0].image)
    : null;

  useEffect(() => {
    let isMounted = true;

    axios
      .get("/api/admin/banner")
      .then((response) => {
        if (isMounted) {
          setBanner(Array.isArray(response.data) ? response.data : []);
        }
      })
      .catch((error) => {
        console.error("Failed to load banner:", error);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  if (!bannerImage) return null;

  return (
    <div className="relative w-full ">
      <img
        src={bannerImage}
        alt="Sale Background"
        className="w-full object-cover hover:cursor-pointer"
        onClick={handleClick}
        onError={() => setBanner([])}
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
