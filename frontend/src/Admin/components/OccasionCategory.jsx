import React, { useState } from "react";
import Dropdown from "./DropDown";
import Modal from "./Modal";

export default function OccasionCategory() {
  const [formData, setFormData] = useState({
    link: "",
    coupon: "",
  });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  }; 
 
 
  const [isModalOpen, setModalOpen] = useState(false);

  const openModal = () => setModalOpen(true);
  const closeModal = () => setModalOpen(false);
  return (
    <div className="flex flex-col  w-full overflow-auto">
      <div className="bg-white rounded-xl my-5 mx-5 p-8 shadow-lg w-80%  ">
        <p className="text-xl font-bold mb-5">Add New Category</p>
        <button
          onClick={openModal}
          className="  bg-black text-white px-6 py-2 rounded-lg hover:bg-gray-800 shadow-lg transform hover:-translate-y-0.5 transition-all duration-300"
        >
          Add Category
        </button>
        <Modal isOpen={isModalOpen} onClose={closeModal}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-2">
            <div>
              <label className="block px-2  text-sm mb-2">Occasion</label>
              <Dropdown options={options1} />
            </div>
            <div>
              <label className="block px-2  text-sm mb-2">Category Name</label>
              <input
                type="text"
                name="category"
                value={formData.category}
                placeholder="Enter Category"
                onChange={handleInputChange}
                className="w-full py-2 border px-2 rounded-lg focus:outline-none "
              />
            </div>

            <div className="">
              <label className="block px-2 text-sm">Upload Image</label>
              <input
                type="file"
                name="Image"
                placeholder="First Name"
                // onChange={handleFileChange}
                className="py-2  focus:outline-none   cursor-pointer"
              />
            </div>
          </div>

          <div className="flex flex-row justify-between">
            <button
              onClick={closeModal}
              className="mt-6 px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 shadow-lg transform hover:-translate-y-0.5 transition-all duration-300"
            >
              Cancel
            </button>
            <button
              className="mt-6 bg-black text-white px-6 py-2 rounded-lg hover:bg-gray-800 shadow-lg transform hover:-translate-y-0.5 transition-all duration-300"
              onClick={closeModal}
            >
              Save
            </button>
          </div>
        </Modal>
      </div>
      <div className="bg-white rounded-xl my-5 mx-5 p-8 shadow-lg w-80%  ">
        <p className="text-xl font-bold p-3 pt-0">Previous Categories</p>
        <p>No occasion categories have been added yet.</p>
      </div>
    </div>
  );
}

const options1 = [
  { value: "Select Occasion", label: "Select Occasion" },
  { value: "Shop By Occasion", label: "Shop By Occasion" },
  { value: "Shop By Collections", label: "Shop By Collections" },
  // { value: "L", label: "L" },
];
