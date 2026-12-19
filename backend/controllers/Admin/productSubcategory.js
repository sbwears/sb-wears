const 
{ 
//   ProCategory,
ProCategory,
  OccasionCategory, 
} = require("../../models/userModel"); 
const 
{ 
  ProductSubcategory, 
} = require("../../models/ProductSubcategory.js"); 
const { uploadImage, deleteImage } = require("../../utils/imageStorage");
  
// CREATE Subcategory
const createSubcategory = async (req, res) => {
  try {
    const { name, description, parentCategory } = req.body;
    const category = await ProCategory.findById(parentCategory);
    if (!category) {
      return res.status(404).json({ error: "Parent category not found" });
    }

    if (!req.files || req.files.length === 0) {
        return res.status(400).json({ error: "All fields are required for new SubCategory" });
    }
 
    const subcategory = new ProductSubcategory({
      name,
      description,
      image: await uploadImage(req.files[0], "category"),
      parentCategory
    });

    const savedSubcategory = await subcategory.save();

    res.status(201).json(savedSubcategory);
  } catch (err) {
    console.error("Error adding subcategory : " , err)
    res.status(500).json({ error: "Error creating subcategory", details: err.message });
  }
};

// GET All Subcategories
const getAllSubcategories = async (req, res) => {
  try {
    const subcategories = await ProductSubcategory.find()
      .populate("parentCategory", "Category image")
      .populate("products");
    res.status(200).json(subcategories);
  } catch (err) {
    res.status(500).json({ error: "Error fetching subcategories" });
  }
};

// GET Subcategory by ID
const getSubcategoryById = async (req, res) => {
  try {
    const subcategory = await ProductSubcategory.findById(req.params.id)
      .populate("parentCategory", "Category image")
      .populate("products");
    if (!subcategory) return res.status(404).json({ error: "Subcategory not found" });
    res.status(200).json(subcategory);
  } catch (err) {
    res.status(500).json({ error: "Error fetching subcategory" });
  }
};

// UPDATE Subcategory
const updateSubcategory = async (req, res) => {
  try {
    const existingSubcategory = await ProductSubcategory.findById(req.params.id);
    if (!existingSubcategory) {
      return res.status(404).json({ error: "Subcategory not found" });
    }
    const { name, description, parentCategory } = req.body;
    const updateFields = {
      ...(name && { name }),
      ...(description !== undefined && { description }),
      ...(parentCategory && { parentCategory }),
    };
    if (req.files?.length > 0) {
      updateFields.image = await uploadImage(req.files[0], "category");
      await deleteImage(existingSubcategory.image);
    }
    const updatedSubcategory = await ProductSubcategory.findByIdAndUpdate(
      req.params.id,
      updateFields,
      { new: true }
    );
    if (!updatedSubcategory) return res.status(404).json({ error: "Subcategory not found" });
    res.status(200).json(updatedSubcategory);
  } catch (err) {
    res.status(500).json({ error: "Error updating subcategory" });
  }
};

// DELETE Subcategory
const deleteSubcategory = async (req, res) => {
  try {
    const subcategory = await ProductSubcategory.findById(req.params.id);
    if (!subcategory) return res.status(404).json({ error: "Subcategory not found" });

    await ProductSubcategory.findByIdAndDelete(req.params.id);
    await deleteImage(subcategory.image);
    res.status(200).json({ message: "Subcategory deleted successfully" });
  } catch (err) {
    res.status(500).json({ error: "Error deleting subcategory" });
  }
};

module.exports = {
  createSubcategory,
  getAllSubcategories,
  getSubcategoryById,
  updateSubcategory, 
  deleteSubcategory
};
