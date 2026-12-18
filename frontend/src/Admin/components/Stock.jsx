

//   const closeStock = () => setOpenStock(false);

import { React, useState, useEffect } from "react";
import { CiSearch } from "react-icons/ci";
import { FaArrowUp } from "react-icons/fa6";
import UpdateStockModal from "./UpdateStockModal";
import axios from "axios";

export default function Stock() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [openStock, setOpenStock] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");

  // Fetch products with stock data
  const fetchProducts = async () => {
    try {
      setLoading(true);
      const response = await axios.get(
        "/api/admin/products/stock"
      );
      setProducts(response.data.products);
    } catch (err) {
      setError(err.response?.data?.error || "Failed to fetch products");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleProductSelect = async (product) => {
    try {
      setLoading(true);
      const response = await axios.get(
        `/api/admin/products/${product._id}/stock`
      );
      setSelectedProduct({
        ...product,
        stockData: response.data,
      });
      setOpenStock(true);
    } catch (err) {
      setError(err.response?.data?.error || "Failed to fetch product details");
    } finally {
      setLoading(false);
    }
  };

  const filteredProducts = products.filter(
    (product) =>
      product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  console.log("filteredProducts : ", filteredProducts);

  return (
    <div className="flex flex-col w-full overflow-x-auto">
      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative mx-5 mt-5">
          {error}
          <button
            onClick={() => setError(null)}
            className="absolute top-0 right-0 px-2 py-1"
          >
            &times;
          </button>
        </div>
      )}

      <p className="text-xl p-8 font-bold">Stock Management</p>

      {/* Search Bar */}
      <div className="flex flex-row items-center gap-3 border mx-5 p-3 shadow-lg w-80% rounded-xl">
        <CiSearch className="w-5 h-5" />
        <input
          className="w-full focus:outline-none"
          placeholder="Search Product..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {/* Table Section */}
      <div className="overflow-x-auto rounded-xl my-5 mx-5 p-5 shadow-lg">
        {loading ? (
          <div className="text-center py-10">Loading products...</div>
        ) : (
          <table className="table-auto w-full rounded-xl border-gray-200">
            <thead>
              <tr className="bg-black text-white">
                <th className="font-black border-b px-4 py-5 border-gray-300">
                  ID
                </th>
                <th className="p-4 font-black border-b border-gray-300">
                  Product Name
                </th>
                <th className="p-4 font-black border-b border-gray-300">
                  Category
                </th>
                <th className="p-4 font-black border-b border-gray-300">
                  Available Sizes
                </th>
                <th className="p-4 font-black border-b border-gray-300">
                  Total Stock
                </th>
                <th className="p-4 font-black border-b border-gray-300">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredProducts.map((product) => {
                const totalStock =
                  product.stockBySize?.reduce(
                    (sum, size) => sum + size.quantity,
                    0
                  ) || 0;
                return (
                  <tr
                    key={product._id}
                    className="text-center border-b hover:bg-gray-50"
                  >
                    <td className="px-4 py-5 border-b border-gray-300">
                      {product._id.substring(18, 24)}
                    </td>
                    <td className="p-2 border-b border-gray-300">
                      {product.name}
                    </td>
                    <td className="p-2 border-b border-gray-300">
                      {product.category}
                    </td>
                    <td className="p-2 border-b border-gray-300">
                      {product.availableSizes?.join(", ") || "N/A"}
                    </td>
                    <td className="p-2 border-b border-gray-300">
                      {totalStock}
                    </td>
                    <td className="p-2 border-b border-gray-300">
                      <button
                        onClick={() => handleProductSelect(product)}
                        className="text-blue-500 flex items-center justify-center gap-1"
                      >
                        Manage <FaArrowUp />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {openStock && selectedProduct && (
        <UpdateStockModal
          isOpen={openStock}
          onClose={() => setOpenStock(false)}
          product={selectedProduct}
          onStockUpdated={fetchProducts}
        />
      )}
    </div>
  );
}
