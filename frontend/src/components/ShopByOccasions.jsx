import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom"; 
import axios from "axios";
import { resolveImageUrl } from "../utils/imageUrl";

export default function ShopByOccasions() {
  const navigate = useNavigate();
  const handleClick = (id) => {
    // navigate(`/productsList`);
    // navigate(`/productsList?category=${id}`);
    navigate(`/subcategory?id=${id}`);
  };

  const [category, setCategory] = useState([]);

  useEffect(() => {
    let isMounted = true;

    axios
      .get("/api/admin/product/category/homepage")
      .then((response) => {
        if (isMounted) {
          setCategory(Array.isArray(response.data) ? response.data : []);
        }
      })
      .catch((error) => {
        console.error("Failed to load categories:", error);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <>
      <div className="flex flex-col items-center justify-center mt-5 mb-10 ">
        <h2 className="mb-3 font-serif text-2xl">SHOP BY CATEGORIES</h2>
        <h1 className="text-1xl">Discover Your Fashion</h1>
      </div>
      <div className="container px-4 py-5 mx-auto">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {category.filter((occasion) => occasion.image).map((occasion) => (
            <div
  key={occasion._id || occasion.id}
  className="w-full min-w-0 mb-4"
>
              
<div className="w-full aspect-[3/4] overflow-hidden rounded-2xl">
  <img
    src={resolveImageUrl(occasion.image)}
    alt={occasion.description || occasion.Category}
    className="w-full h-full object-cover object-center cursor-pointer hover:scale-105 transition-transform duration-300"
    onClick={() => handleClick(occasion._id || occasion.id)}
  />
</div>
              <div className="flex flex-row items-center justify-between mt-2 gap-2">
  <p
    className="font-serif text-lg sm:text-xl cursor-pointer"
    onClick={() => handleClick(occasion._id || occasion.id)}
  >
    {occasion.Category}
  </p>

  <button
    className="px-5 py-2 text-xs text-black bg-white border border-black cursor-pointer shrink-0"
    onClick={() => handleClick(occasion._id || occasion.id)}
  >
    EXPLORE
  </button>
</div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
