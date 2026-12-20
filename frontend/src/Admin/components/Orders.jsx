import React, { useState } from "react";
import { CiSearch } from "react-icons/ci";
import { OrderTable } from "./OrderTable";

export default function Orders() {
  const [searchTerm, setSearchTerm] = useState("");

  const handleSearch = (e) => {
    setSearchTerm(e.target.value);
  };

  return (
    <div className="flex flex-col w-full overflow-auto">
      <p className="text-xl p-8 font-bold">Orders</p>
      <div className="flex flex-row px-5">
        <div className="flex flex-row items-center gap-3 border mx-5 p-3 shadow-lg w-5/6 rounded-xl">
          <CiSearch className="w-5 h-5" />
          <input
            className="w-full focus:outline-none"
            placeholder="Search by customer name, phone, or order ID..."
            value={searchTerm}
            onChange={handleSearch}
          />
        </div>
      </div>
      <div>
        <div className="bg-white rounded-xl my-5 mx-5 p-5 shadow-lg w-auto">
          <OrderTable searchTerm={searchTerm} />
        </div>
      </div>
    </div>
  );
}