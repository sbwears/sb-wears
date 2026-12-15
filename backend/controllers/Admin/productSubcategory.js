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
    const { name, description, image, parentCategory } = req.body;
    console.log("req.body : " , req.body)
    const category = await ProCategory.findById(parentCategory);
    console.log("category : " , category)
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

    // Push subcategory to parent category
    category.subcategories.push(savedSubcategory._id);
    await category.save();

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
  console.log("Yes update subcategory : " , req.body)
  try {
    const existingSubcategory = await ProductSubcategory.findById(req.params.id);
    if (!existingSubcategory) {
      return res.status(404).json({ error: "Subcategory not found" });
    }
    const updateFields = { ...req.body };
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

    // Remove from parent category
    await ProCategory.findByIdAndUpdate(subcategory.parentCategory, {
      $pull: { subcategories: subcategory._id }
    });

    await deleteImage(subcategory.image);
    await ProductSubcategory.findByIdAndDelete(req.params.id);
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
