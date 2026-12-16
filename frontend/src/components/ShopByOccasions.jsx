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
      .get("/api/admin/product/category")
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
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-2">
          {category.filter((occasion) => occasion.image).map((occasion) => (
            <div key={occasion._id || occasion.id} className="mb-6 m-5 ">
              <div className="h-[90%] w-[100%] overflow-hidden">
                <img
                  src={resolveImageUrl(occasion.image)}
                  alt={occasion.description}
                  className="cursor-pointer h-[100%] w-[100%] object-cover hover:scale-110 transition-transform duration-300"
                  onClick={()=>handleClick(occasion._id)}
                />
              </div>
              <div className="flex flex-row items-center justify-between m-1">
                <p
                  className="mt-2 font-serif text-2xl cursor-pointer"
                  onClick={()=>handleClick(occasion._id)}
                >
                  {occasion.Category}
                </p>
                <button
                  className="px-6 py-2 text-xs text-black bg-white border border-black cursor-pointer"
                  onClick={()=>handleClick(occasion._id)}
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
