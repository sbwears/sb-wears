 const {
  Banner,
  User,
  OccasionCategory,
  ProCategory,
  ProSize,
  ProColor,
  ProFabric,
  ProTag,
  Title,
  OccProduct,
  categoryProduct,
} = require("../../models/userModel");

const { Admin, toPublicAdmin } = require("../../models/adminModel");
const { signToken } = require("../../utils/jwt");
const { canAccessUser } = require("../../middlewares/authMiddleware");
const bcrypt = require("bcryptjs"); 
const { ProductSubcategory } = require('../../models/ProductSubcategory');
const { uploadImage, deleteImage } = require("../../utils/imageStorage");
const { supabase } = require("../../models/supabaseModel");
const { visibleProducts } = require("../../utils/visibility");

// const getUser = async (req, res) => {
//   const { id } = req.params;

// const getUser = async (req, res) => { 
  

      

const getUser = async (req, res) => { 
  try {
    const { id } = req.params; 
    
    // Validate ID
    if (!id || id === "null" || typeof id !== "string") {
      return res.status(400).json({ message: "Invalid user ID" });
    }

    if (!canAccessUser(req, id)) {
      return res.status(403).json({ message: "You can only view your own profile" });
    }

    const user = await User.findById(id)
      .populate({
        path: 'cart.productId',
      })
      .exec();

    if (!user) {
      return res.status(404).json({ message: "User Not Found" });
    }

    // Format date for frontend if needed
    let formattedDob = null;
    if (user.dob) {
      const dobDate = new Date(user.dob);
      formattedDob = {
        day: dobDate.getDate(),
        month: dobDate.getMonth() + 1, // Months are 0-indexed
        year: dobDate.getFullYear()
      };
    }

    const userData = {
      ...user.toJSON(),
      dob: formattedDob
    };

    return res.status(200).json(userData);
  } catch (error) {
    console.error("Error fetching user:", error);
    return res.status(500).json({ message: "Internal Server Error" });
  }
};
const updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body; // Get the fields the user wants to update

    // Validate gender (only allow specified values)
    if (updates.gender && !["Male", "Female", "Other"].includes(updates.gender)) {
      return res.status(400).json({ error: "Invalid gender value" });
    }

    // Validate email format
    if (updates.email && !/^\S+@\S+\.\S+$/.test(updates.email)) {
      return res.status(400).json({ error: "Invalid email format" });
    }

    // Ensure there are fields to update
    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ error: "No fields provided for update" });
    }

    // Update only the provided fields
    updates.updatedAt = Date.now(); // Update timestamp

    const updatedUser = await User.findByIdAndUpdate(id, { $set: updates }, { 
      new: true, 
      runValidators: true 
    });

    if (!updatedUser) {
      return res.status(404).json({ error: "User not found" });
    }

    res.status(200).json({
      message: "Profile updated successfully",
      user: updatedUser,
    });
  } catch (error) {
    console.error("Error updating user:", error);
    res.status(500).json({ error: "Internal server error" });
  }
}

const getAllUsers = async (req, res) => {
  try {
    const users = await User.find()
      .sort({ createdAt: -1 }) // Sort by createdAt field (recent first)
      .exec();

    return res.status(200).json(users); // Return the list of users ordered by registration time
  } catch (error) {
    console.error("Error fetching users:", error);
    return res.status(500).json({ error: "Error fetching users" });
  }
};

//     const { imageLink, couponCode  } = req.body;
//     const image = req.file ? req.file.filename : null;

const addBanner = async (req, res) => {
  const { imageLink, couponCode } = req.body;
  const { bannerId } = req.query; // Extract bannerId from query params

  try {
    if (bannerId) {
      // 🛠 Update existing banner (partial update)
      const banner = await Banner.findById(bannerId);
      if (!banner) {
        return res.status(404).json({ error: "Banner not found" });
      }

      // Update only provided fields
      if (imageLink) banner.imageLink = imageLink;
      if (couponCode) banner.couponCode = couponCode;
      if (req.files && req.files.length > 0) {
        const previousImage = banner.image;
        banner.image = await uploadImage(req.files[0], "banner");
        await deleteImage(previousImage);
      }

      await banner.save();
      return res.status(200).json({ message: "Banner updated successfully", banner });
    } else {
      // 🔥 Add new banner (all fields required)
      if (!req.files || req.files.length === 0 || !imageLink || !couponCode) {
        return res.status(400).json({ error: "All fields are required for new banners" });
      }

      const newBanner = new Banner({
        image: await uploadImage(req.files[0], "banner"),
        imageLink,
        couponCode,
      });

      await newBanner.save();
      return res.status(201).json({ message: "Banner added successfully", banner: newBanner });
    }
  } catch (error) {
    console.error("Error:", error);
    return res.status(500).json({ error: "Error processing banner request" });
  }
};

const deleteBanner = async (req, res) => {
  const { bannerId } = req.params; // Get bannerId from URL params

  try {
    const banner = await Banner.findById(bannerId);
    if (!banner) {
      return res.status(404).json({ error: "Banner not found" });
    }

    await Banner.findByIdAndDelete(bannerId);
    await deleteImage(banner.image);

    return res.status(200).json({ message: "Banner deleted successfully" });
  } catch (error) {
    console.error("Error deleting banner:", error);
    return res.status(500).json({ error: "Error deleting banner" });
  }
};

const getBanner = async (req, res) => {
  try {
    const banners = await Banner.find();

    const baseUrl = `${req.protocol}://${req.get("host")}/Public/image/`;
    const updatedBanners = banners.map((banner) => ({
      ...banner._doc,
      image: baseUrl + banner.image,
    }));

    // return res.status(200).json(updatedBanners);
    return res.status(200).json(banners);
  } catch (error) {
    console.error("Error fetching banners:", error);
    return res.status(500).json({ error: "Error fetching banners" });
  }
};

const addOrUpdateTitle = async (req, res) => {
  const { titleId, title, subtitle, categories } = req.body;

  if (!titleId && (!title || !subtitle)) {
    return res.status(400).json({ error: "Title and Subtitle are required for new entries!" });
  }

  try {
    let validCategories = [];
    if (categories && categories.length > 0) {
      validCategories = await OccasionCategory.find({ _id: { $in: categories } });
      if (validCategories.length !== categories.length) {
        return res.status(400).json({ error: "One or more categories are invalid!" });
      }
    }

    if (titleId) {
      // ✅ **Update existing title**
      const updatedTitle = await Title.findByIdAndUpdate(
        titleId,
        {
          ...(title && { title }),  // Update only if provided
          ...(subtitle && { subtitle }),
          ...(categories && { categories: validCategories.map((cat) => cat._id) }),
        },
        { new: true, runValidators: true }
      );

      if (!updatedTitle) {
        return res.status(404).json({ error: "Title not found!" });
      }

      return res.status(200).json({
        message: "Title updated successfully!",
        title: updatedTitle,
      });
    } else {
      // ✅ **Create new title**
      const newTitle = new Title({
        title,
        subtitle,
        categories: validCategories.map((cat) => cat._id),
      });

      await newTitle.save();
      return res.status(201).json({
        message: "Title added successfully!",
        title: newTitle,
      });
    }
  } catch (error) {
    console.error("Error:", error);
    return res.status(500).json({ error: "Internal Server Error" });
  }
};

const getTitle = async (req, res) => {
  try {
    const titles = await Title.find().populate("categories"); // Populating categories
    return res.status(200).json(titles);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Error fetching Titles" });
  }
};

const deleteTitle = async (req, res) => {
  const { titleId } = req.params; // Get bannerId from URL params

  try {
    const title = await Title.findById(titleId);
    if (!title) {
      return res.status(404).json({ error: "Title not found" });
    }

    // Remove the Title from the database
    await Title.findByIdAndDelete(titleId);

    return res.status(200).json({ message: "Title deleted successfully" });
  } catch (error) {
    console.error("Error deleting title:", error);
    return res.status(500).json({ error: "Error deleting title" });
  }
};

const addOrUpdateOccCategory = async (req, res) => {
  const { Occasion, OccCategory, OccCategoryId } = req.body;

  if (!Occasion || !OccCategory) {
    return res.status(400).json({ error: "Occasion and Category are required!" });
  }

  try {
    // Check if Occasion (Title) exists
    const occasionExists = await Title.findById(Occasion);
    if (!occasionExists) {
      return res.status(404).json({ error: "Occasion (Title) not found!" });
    }

    if (OccCategoryId) {
      // ✅ **Update Existing Category**
      const existingCategory = await OccasionCategory.findById(OccCategoryId);
      if (!existingCategory) {
        return res.status(404).json({ error: "Category not found!" });
      }
      const image = req.files.length > 0
        ? await uploadImage(req.files[0], "category")
        : existingCategory.image;
      if (req.files.length > 0) {
        await deleteImage(existingCategory.image);
      }
      const updatedCategory = await OccasionCategory.findByIdAndUpdate(
        OccCategoryId,
        {
          // Occasion: occasionExists._id,
          OccCategory,
          image,
        },
        { new: true, runValidators: true }
      );

      if (!updatedCategory) {
        return res.status(404).json({ error: "Category not found!" });
      }

      return res.status(200).json({
        message: "Category updated successfully",
        category: updatedCategory, 
      });
    } else {
      // ✅ **Create New Category**
      const newCategory = new OccasionCategory({
        image: req.files[0]
          ? await uploadImage(req.files[0], "category")
          : null,
        Occasion: occasionExists._id,
        OccCategory,
      });

      await newCategory.save();

      // Add the new category reference to the associated Title document
      await Title.findByIdAndUpdate(Occasion, {
        $push: { categories: newCategory._id },
      });

      return res.status(201).json({
        message: "Category added successfully",
        category: newCategory,
      });
    }
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Error adding/updating Occasion Category" });
  }
};

const deleteOccCategory = async (req, res) => {
  const { OccCategoryId } = req.params;  

  try {
    const category = await OccasionCategory.findById(OccCategoryId);
    if (!category) {
      return res.status(404).json({ error: "Occasion Category not found" });
    }
 
    await OccasionCategory.findByIdAndDelete(OccCategoryId);
    await deleteImage(category.image);

    return res.status(200).json({ message: "Category deleted successfully" });
  } catch (error) {
    console.error("Error deleting Category:", error);
    return res.status(500).json({ error: "Error deleting Category" });
  }
};

const addOccCategory = async (req, res) => {
  const { Occasion, OccCategory , OccCategoryId} = req.body;

  if (OccCategoryId){
    try{
      const occasionExists = await Title.findById(Occasion);
      if (!occasionExists) {
        return res.status(404).json({ error: "Occasion (Title) not found!" });
      }

      const existingCategory = await OccasionCategory.findById(OccCategoryId);
      if (!existingCategory) {
        return res.status(404).json({ error: "Category not found!" });
      }
      const image = req.files.length > 0
        ? await uploadImage(req.files[0], "category")
        : existingCategory.image;
      if (req.files.length > 0) {
        await deleteImage(existingCategory.image);
      }
      const updatedCategory = await OccasionCategory.findByIdAndUpdate(
        OccCategoryId,
        {
          Occasion: occasionExists._id,
          OccCategory,
          image,
        },
        { new: true, runValidators: true }
      );

      if (!updatedCategory) {
        return res.status(404).json({ error: "Category not found!" });
      }

      return res.status(200).json({
        message: "Category updated successfully",
        category: updatedCategory,
      });

    }catch(err){
      console.log(err)
      return res.status(500).json({ error: "Error adding Occasion Category" });
    }
  }

  if (req.files.length === 0 || !Occasion || !OccCategory) {
    return res.status(400).json({ error: "All fields are required" });
  }

  // console.log(Occasion , OccCategory , "testing")
  try {
    // Check if Occasion (Title) exists
    const occasionExists = await Title.findById(Occasion);
    if (!occasionExists) {
      return res.status(404).json({ error: "Occasion (Title) not found!" });
    }
    // Create new Occasion Category with the correct reference
    const newCategory = new OccasionCategory({
      image: await uploadImage(req.files[0], "category"),
      Occasion: occasionExists._id, // Explicitly setting the Occasion ID
      OccCategory,
    });

    // Save new category
    await newCategory.save();

    // Add the new category reference to the associated Title document
    await Title.findByIdAndUpdate(Occasion, {
      $push: { categories: newCategory._id },
    });

    return res.status(201).json({
      message: "Category added successfully",
      category: newCategory,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Error adding Occasion Category" });
  }
}; 

const getOccCategory = async (req, res) => {
  try {
    const categories = await OccasionCategory.find()
      .populate("Occasion") // Populating the referenced Occasion (Title)
      .populate("products"); // Populating the referenced products

    return res.status(200).json(categories);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Error fetching Categories" });
  }
};

const addProCategory = async (req, res) => {
  const { Category, Description } = req.body;

  // Validation to check if all required fields are provided
  if (req.files.length === 0 || !Category || !Description) {
    return res.status(400).json({ error: "All fields are required" });
  }

  try {
    // Create a new ProductCategory document
    const newProCategory = new ProCategory({
      image: await uploadImage(req.files[0], "category"),
      Category,
      Description,
    });

    // Save the ProductCategory to the database
    await newProCategory.save();

    return res.status(201).json({
      message: "Product Category added successfully",
      ProductCategory: newProCategory,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Error adding Product Category" });
  }
};

const addOrUpdateProCategory = async (req, res) => {
  const { CategoryId, Category, Description } = req.body;

  try {
    if (CategoryId) {
      // If CategoryId is provided, update the existing category
      const existingCategory = await ProCategory.findById(CategoryId);
      if (!existingCategory) {
        return res.status(404).json({ error: "Product Category not found" });
      }

      // Create an object to track changes
      const updateFields = {};
      let hasChanges = false;

      // Check and update each field if provided
      if (Category !== undefined) {
        updateFields.Category = Category;
        hasChanges = true;
      }
      if (Description !== undefined) {
        updateFields.Description = Description;
        hasChanges = true;
      }
      if (req.files?.length > 0) {
        const previousImage = existingCategory.image;
        updateFields.image = await uploadImage(req.files[0], "category");
        await deleteImage(previousImage);
        hasChanges = true;
      }

      if (!hasChanges) {
        return res.status(400).json({ error: "No fields provided for update" });
      }

      // Update the category
      const updatedCategory = await ProCategory.findByIdAndUpdate(
        CategoryId,
        updateFields,
        { new: true, runValidators: true }
      );

      return res.status(200).json({
        message: "Product Category updated successfully",
        ProductCategory: updatedCategory,
      });
    }
    else {
      // Validation for adding a new category
      if (req.files.length === 0 || !Category || !Description) {
        return res.status(400).json({ error: "All fields are required for adding a new category" });
      }

      // Create a new ProductCategory document
      const newProCategory = new ProCategory({
        image: await uploadImage(req.files[0], "category"),
        Category,
        Description,
      });

      await newProCategory.save();
      return res.status(201).json({
        message: "Product Category added successfully",
        ProductCategory: newProCategory,
      });
    }
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Error processing Product Category" });
  }
};

const getProCategory = async (req, res) => {
  try {
    // console.log("Categories...")
    const ProductCategories = await ProCategory.find()
    .populate("products")
    .populate({
        path: "subcategories",
      });
    ProductCategories.forEach((category) => {
      category.products = visibleProducts(req, category.products);
    });
    return res.status(200).json(ProductCategories);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Error fetching Product Categories" });
  }
};

const getHomepageCategories = async (req, res) => {
  try {
    const { data, error } = await supabase
      .from("product_categories")
      .select("id, name, image")
      .order("created_at");

    if (error) {
      throw error;
    }

    const categories = (data || []).map((category) => ({
      _id: category.id,
      Category: category.name,
      image: category.image,
    }));

    return res.status(200).json(categories);
  } catch (error) {
    console.error("Error fetching homepage categories:", error);

    return res.status(500).json({
      error: "Error fetching homepage categories",
    });
  }
};



const getProCategoryById = async (req, res) => {
  try {
    const ProductCategories = await ProCategory.findById(req.params.id)
    return res.status(200).json(ProductCategories);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Error fetching Product Category" });
  }
};

const deleteProCategory = async (req, res) => {
  const { ProCategoryId } = req.params;  

  try {
    const category = await ProCategory.findById(ProCategoryId);
    if (!category) {
      return res.status(404).json({ error: "Product Category not found" });
    }
 
    await ProCategory.findByIdAndDelete(ProCategoryId);
    await deleteImage(category.image);

    return res.status(200).json({ message: "Category deleted successfully" });
  } catch (error) {
    console.error("Error deleting Category:", error);
    return res.status(500).json({ error: "Error deleting Category" });
  }
};

const addSize = async (req, res) => {
  const { Size } = req.body;
  try {
    const existingSize = await ProSize.findOne({ Size });

    if (existingSize) {
      return res.status(400).json({ error: "Size already exists" });
    }

    const newSize = new ProSize({ Size });
    await newSize.save();

    return res
      .status(201)
      .json({ message: "Product Size added successfully", newSize });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Error adding Size" });
  }
};

const updateSize = async (req, res) => {
  try {
    const { sizeId, Size } = req.body; // coming from frontend

    if (!sizeId) {
      return res.status(400).json({ error: "Size ID is required" });
    }

    // Check if size exists
    const existingSize = await ProSize.findById(sizeId);
    if (!existingSize) {
      return res.status(404).json({ error: "Size not found" });
    }

    // Build an update object dynamically (partial update)
    const updateFields = {};
    if (Size && Size.trim() !== "") updateFields.Size = Size;

    // Avoid duplicate size name check if updating Size field
    if (updateFields.Size) {
      const duplicate = await ProSize.findOne({ Size: updateFields.Size });
      if (duplicate && duplicate._id.toString() !== sizeId) {
        return res.status(400).json({ error: "Another size with same name already exists" });
      }
    }

    // Perform the update
    const updatedSize = await ProSize.findByIdAndUpdate(
      sizeId,
      { $set: updateFields },
      { new: true } // return updated doc
    );

    return res.status(200).json({
      message: "Product Size updated successfully",
      updatedSize,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Error updating Size" });
  }
};

const getSize = async (req, res) => {
  try {
    const AllSizes = await ProSize.find();
    return res.status(200).json(AllSizes);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Error fetching Product Sizes" });
  }
};
 
const deleteSize = async (req, res) => {
  try {
    const { id } = req.params; // coming from URL

    // Check if size exists
    const existingSize = await ProSize.findById(id);
    if (!existingSize) {
      return res.status(404).json({ error: "Size not found" });
    }

    await ProSize.findByIdAndDelete(id);

    return res.status(200).json({ message: "Size deleted successfully" });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Error deleting Size" });
  }
};

const addColor = async (req, res) => {
  const { Color } = req.body;
  try {
    const existingColor = await ProColor.findOne({ Color });

    if (existingColor) {
      return res.status(400).json({ error: "Color already exists" });
    }

    const newColor = new ProColor({ Color });
    await newColor.save();

    return res
      .status(201)
      .json({ message: "Product Color added successfully", newColor });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Error adding Color" });
  }
};

const getColor = async (req, res) => {
  try {
    const AllColors = await ProColor.find();
    return res.status(200).json(AllColors);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Error fetching Product Colors" });
  }
};

const updateColor = async (req, res) => {
  try {
    const { colorId, Color } = req.body; // coming from frontend

    if (!colorId) {
      return res.status(400).json({ error: "Color ID is required" });
    }

    // Check if color exists
    const existingColor = await ProColor.findById(colorId);
    if (!existingColor) {
      return res.status(404).json({ error: "Color not found" });
    }

    // Build an update object dynamically (partial update)
    const updateFields = {};
    if (Color && Color.trim() !== "") updateFields.Color = Color;

    // Avoid duplicate color name check if updating Color field
    if (updateFields.Color) {
      const duplicate = await ProColor.findOne({ Color: updateFields.Color });
      if (duplicate && duplicate._id.toString() !== colorId) {
        return res.status(400).json({ error: "Another color with same name already exists" });
      }
    }

    // Perform the update
    const updatedColor = await ProColor.findByIdAndUpdate(
      colorId,
      { $set: updateFields },
      { new: true } // return updated doc
    );

    return res.status(200).json({
      message: "Product Color updated successfully",
      updatedColor,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Error updating Color" });
  }
};
 
const deleteColor = async (req, res) => {
  try {
    const { id } = req.params; // coming from URL

    // Check if color exists
    const existingColor = await ProColor.findById(id);
    if (!existingColor) {
      return res.status(404).json({ error: "Color not found" });
    }

    await ProColor.findByIdAndDelete(id);

    return res.status(200).json({ message: "Color deleted successfully" });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Error deleting Color" });
  }
};

const addFabric = async (req, res) => {
  const { Fabric } = req.body;
  try {
    const existingFabric = await ProFabric.findOne({ Fabric });

    if (existingFabric) {
      return res.status(400).json({ error: "Fabric already exists" });
    }

    const newFabric = new ProFabric({ Fabric });
    await newFabric.save();

    return res
      .status(201)
      .json({ message: "Product Fabric added successfully", newFabric });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Error adding Fabric" });
  }
};

const getFabric = async (req, res) => {
  try {
    const AllFabrics = await ProFabric.find();
    return res.status(200).json(AllFabrics);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Error fetching Product Fabrics" });
  }
};

const updateFabric = async (req, res) => {
  try {
    const { fabricId, Fabric } = req.body; // coming from frontend

    if (!fabricId) {
      return res.status(400).json({ error: "Fabric ID is required" });
    }

    // Check if fabric exists
    const existingFabric = await ProFabric.findById(fabricId);
    if (!existingFabric) {
      return res.status(404).json({ error: "Fabric not found" });
    }

    // Build an update object dynamically (partial update)
    const updateFields = {};
    if (Fabric && Fabric.trim() !== "") updateFields.Fabric = Fabric;

    // Avoid duplicate fabric name check if updating Fabric field
    if (updateFields.Fabric) {
      const duplicate = await ProFabric.findOne({ Fabric: updateFields.Fabric });
      if (duplicate && duplicate._id.toString() !== fabricId) {
        return res.status(400).json({ error: "Another fabric with same name already exists" });
      }
    }

    // Perform the update
    const updatedFabric = await ProFabric.findByIdAndUpdate(
      fabricId,
      { $set: updateFields },
      { new: true } // return updated doc
    );

    return res.status(200).json({
      message: "Product Fabric updated successfully",
      updatedFabric,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Error updating Fabric" });
  }
};

const deleteFabric = async (req, res) => {
  try {
    const { id } = req.params; // coming from URL

    // Check if fabric exists
    const existingFabric = await ProFabric.findById(id);
    if (!existingFabric) {
      return res.status(404).json({ error: "Fabric not found" });
    }

    await ProFabric.findByIdAndDelete(id);

    return res.status(200).json({ message: "Fabric deleted successfully" });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Error deleting Fabric" });
  }
};

const addTag = async (req, res) => {
  const { Tag } = req.body;
  try {
    const existingTag = await ProTag.findOne({ Tag });

    if (existingTag) {
      return res.status(400).json({ error: "Tag already exists" });
    }

    const newTag = new ProTag({ Tag });
    await newTag.save();

    return res
      .status(201)
      .json({ message: "Product Tag added successfully", newTag });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Error adding Tag" });
  }
};

const getTag = async (req, res) => {
  try {
    const AllTags = await ProTag.find();
    return res.status(200).json(AllTags);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Error fetching Product Tags" });
  }
};

// controllers.js - Add these controller functions
const updateTag = async (req, res) => {
  const { id } = req.params;
  const { Tag } = req.body;
  
  try {
    const updatedTag = await ProTag.findByIdAndUpdate(
      id,
      { Tag },
      { new: true, runValidators: true }
    );
    
    if (!updatedTag) {
      return res.status(404).json({ error: "Tag not found" });
    }
    
    return res.status(200).json({ 
      message: "Tag updated successfully", 
      tag: updatedTag 
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Error updating tag" });
  }
};

const deleteTag = async (req, res) => {
  const { id } = req.params;
  
  try {
    const deletedTag = await ProTag.findByIdAndDelete(id);
    
    if (!deletedTag) {
      return res.status(404).json({ error: "Tag not found" });
    }
    
    return res.status(200).json({ 
      message: "Tag deleted successfully", 
      tag: deletedTag 
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Error deleting tag" });
  }
};

//       const savedProduct = await newProduct.save();

const addOrUpdateOccasionProduct = async (req, res) => {
  try {
    const { productId } = req.body;
    const {
      name, mrp, discount, category, tag, color, fabric, size, description,
      additionalInfo, status, stocks, occasionCategory, Minstocks
    } = req.body;

    // Validate required fields when adding a new product
    if (!productId && (!name || !mrp || !category || !stocks || req.files.length === 0)) {
      return res.status(400).json({ message: "Missing required fields!" });
    }

    // Ensure occasion category exists
    const categoryExists = await OccasionCategory.findById(occasionCategory);
    if (!categoryExists) {
      return res.status(404).json({ message: "Occasion Category not found!" });
    }

    // Calculate offer price
    const offerPrice = discount && discount > 0 ? mrp - mrp * (discount / 100) : mrp;

    if (productId) {
      // **Update existing product**
      const existingProduct = await OccProduct.findById(productId);
      if (!existingProduct) {
        return res.status(404).json({ message: "Product not found!" });
      }

      // Prepare updated fields
      const updatedFields = {
        ...(name && { name }),
        ...(mrp && { mrp }),
        ...(discount !== undefined && { discount }),
        ...(category && { category }),
        ...(tag && { tag }),
        ...(color && { color: color.split(",") }),
        ...(fabric && { fabric }),
        ...(size && { size: size.split(",") }),
        ...(description && { description }),
        ...(status && { status }),
        ...(additionalInfo && { additionalInfo }),
        ...(stocks && { stocks }),
        ...(Minstocks && { Minstocks }),
        ...(occasionCategory && { occasionCategory }),
        offerPrice
      };

      // Handle image updates
      if (req.files.length > 0) {
        const uploadedSizeChart = await uploadImage(req.files[0], "size-chart");
        const uploadedImages = await Promise.all(
          req.files.slice(1).map((file) => uploadImage(file, "product"))
        );
        await Promise.all([
          deleteImage(existingProduct.sizeChart),
          ...existingProduct.images.map((image) => deleteImage(image)),
        ]);
        updatedFields.sizeChart = uploadedSizeChart;
        updatedFields.images = uploadedImages;
      }

      const updatedProduct = await OccProduct.findByIdAndUpdate(
        productId,
        updatedFields,
        { new: true }
      );

      return res.status(200).json({
        message: "Product updated successfully!",
        product: updatedProduct,
      });
    } else {
      // **Create a new product**
      const sizeChart = await uploadImage(req.files[0], "size-chart");
      const images = await Promise.all(
        req.files.slice(1).map((file) => uploadImage(file, "product"))
      );
      const newProduct = new OccProduct({
        name,
        mrp,
        discount: discount || 0,
        offerPrice,
        category,
        tag,
        color: color.split(","),
        fabric,
        size: size.split(","),
        sizeChart,
        description,
        status,
        additionalInfo,
        stocks,
        Minstocks,
        images,
        occasionCategory,
      });

      const savedProduct = await newProduct.save();

      // Add product reference to the category
      await OccasionCategory.findByIdAndUpdate(occasionCategory, {
        $push: { products: savedProduct._id },
      });

      return res.status(201).json({
        message: "Product added successfully!",
        product: savedProduct,
      });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error processing request", error: error.message });
  }
};  

//       await newProduct.save();

//       productCategory.products.push(newProduct._id);
//       await productCategory.save();

//   const { productId } = req.query;

  

const addOrUpdateProductInCategory = async (req, res) => {
  const {
    name,
    mrp,
    discount,
    category,
    tag,
    color,
    fabric,
    size, 
    status,
    description,
    additionalInfo,
    stocks,
    Minstocks,
    productCategoryId,
    productsubCategoryId,
    updateSize,
  } = req.body;

  const { productId } = req.query; 
  let offerPrice = mrp;
  if (discount && discount > 0) {
    offerPrice = mrp - mrp * (discount / 100);
  }
  
  try {
    const Booleanstatus = status === "active" ? true : false;
    const sizeChartFile = req.files?.find((file) => file.fieldname === "sizeChart");
    const imageFiles = (req.files || []).filter((file) => file.fieldname === "image");
    const sizesArray = size ? size.split(",") : [];
    
    // Initialize stockBySize array with default quantities
    const initializeStockBySize = (sizes) => {
      return sizes.map(size => ({
        size,
        quantity: 0,
        minQuantity: Minstocks || 0
      }));
    };
  
    if (productId) {
      // UPDATE EXISTING PRODUCT
      const existingProduct = await categoryProduct.findById(productId);
      if (!existingProduct) {
        return res.status(404).json({ error: "Product not found" });
      }
      const parsedColors = color ? color.split(",").filter(Boolean) : existingProduct.color;
      const parsedSizes = size ? size.split(",").filter(Boolean) : existingProduct.availableSizes;
      const updatedFields = {
        name: name || existingProduct.name,
        mrp: mrp || existingProduct.mrp,
        discount: discount === undefined ? existingProduct.discount : discount || 0,
        offerPrice: offerPrice || existingProduct.offerPrice,
        category: category || existingProduct.category,
        tag: tag || existingProduct.tag,
        // color: color ? color.split(",") : existingProduct.color,
        color: parsedColors,
        fabric: fabric || existingProduct.fabric,
        // availableSizes: sizesArray.length > 0 ? sizesArray : existingProduct.availableSizes,
        availableSizes: parsedSizes,
        description: description || existingProduct.description,
        additionalInfo: additionalInfo || existingProduct.additionalInfo,
        Minstocks: Minstocks || existingProduct.Minstocks,
        status: Booleanstatus,
        productCategory: productCategoryId || existingProduct.productCategory,
        subcategory: productsubCategoryId || existingProduct.subcategory
      };

        

      // Replace only the files that were uploaded
      const replacedImages = [];
      if (sizeChartFile) {
        updatedFields.sizeChart = await uploadImage(sizeChartFile, "size-chart");
        replacedImages.push(existingProduct.sizeChart);
      }
      if (imageFiles.length > 0) {
        updatedFields.images = await Promise.all(
          imageFiles.map((file) => uploadImage(file, "product"))
        );
        replacedImages.push(...(existingProduct.images || []));
      }

      const updatedProduct = await categoryProduct.findByIdAndUpdate(
        productId,
        updatedFields,
        { new: true, runValidators: true }
      );

      await Promise.all(replacedImages.map((image) => deleteImage(image)));

      return res.status(200).json({
        message: "Product updated successfully",
        Product: updatedProduct,
      });
    } else {
      // CREATE NEW PRODUCT
      const parsedColors = color ? color.split(",").filter(Boolean) : [];
      const parsedSizes = size ? size.split(",").filter(Boolean) : [];
      
      if (!name || !mrp || !category || !productCategoryId || !productsubCategoryId || !size || parsedSizes.length === 0) {
        return res.status(400).json({ 
          error: "Name, MRP, Category, Sizes and Category ID and Subcategory ID are required" 
        });
      }

      if (!sizeChartFile || imageFiles.length === 0) {
        return res.status(400).json({ 
          error: "Please upload at least one product image and size chart" 
        });
      }

      const productCategory = await ProCategory.findById(productCategoryId);
      if (!productCategory) {
        return res.status(404).json({ error: "Product Category not found" });
      }

      const productSubCategory = await ProductSubcategory.findById(productsubCategoryId);
      if (!productSubCategory) {
        return res.status(404).json({ error: "Product SubCategory not found" });
      }

      const sizeChart = await uploadImage(sizeChartFile, "size-chart");
      const images = await Promise.all(
        imageFiles.map((file) => uploadImage(file, "product"))
      );
      const newProduct = new categoryProduct({
        name,
        mrp,
        discount,
        offerPrice,
        category,
        images,
        sizeChart,
        tag,
        // color: color ? color.split(",") : [],
        availableSizes: parsedSizes,
        color: parsedColors,
        fabric,
        // availableSizes: sizesArray,
        stockBySize: initializeStockBySize(sizesArray),
        description,
        additionalInfo,
        Minstocks: Minstocks || 0,
        status: Booleanstatus,
        productCategory: productCategoryId,
        subcategory: productsubCategoryId
      });

      await newProduct.save();

      return res.status(201).json({
        message: "Product added successfully",
        Product: newProduct,
      });
    }
  } catch (error) {
    console.error("Product creation/update error:", error);
    return res.status(500).json({ 
      error: "Error processing product request",
      details: error.message 
    });
  }
};

const getCategoryProducts = async (req, res) => {
  const { categoryId } = req.params;

  try {
    // Find the category using the categoryId
    const productCategory = await ProCategory.findById(categoryId).populate(
      "products"
    );
    if (!productCategory) {
      return res.status(404).json({ error: "Product Category not found" });
    }

    // Return all the products associated with the category
    return res.status(200).json({
      message: "Products fetched successfully",
      products: visibleProducts(req, productCategory.products),
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Error fetching category products" });
  }
};

const getOccCategoryProducts = async (req, res) => {
  const { categoryId } = req.params;

  try { 
    if(!categoryId){  
     return res.status(404).json({ error: "Product Categoryid not found" });
    }
    // Find the category using the categoryId
    const productOccCategory = await OccasionCategory.findById(
      categoryId
    ).populate("products");
    if (!productOccCategory) {
      return res.status(404).json({ error: "Product Category not found" });
    }

    // Return all the products associated with the category
    return res.status(200).json({
      message: "Products fetched successfully",
      products: productOccCategory.products,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Error fetching category products" });
  }
};

const updateOccasionStock = async (req, res) => {
  const { occasionCategory, productId, stockName, addedStock } = req.body;

  try {
    // Check if the Occasion Category exists
    const categoryExists = await OccasionCategory.findById(occasionCategory);
    if (!categoryExists) {
      return res.status(404).json({ message: "Occasion Category not found!" });
    }

    // Find the product by its ID
    if (productId) {
      // Update existing product
      const product = await OccProduct.findById(productId);
      if (!product) {
        return res.status(404).json({ message: "Product not found" });
      }

      // Get the current stock before adding new stock
      const previousStock = product.stocks;

      // Update the total stock available
      product.stocks += parseInt(addedStock);

      // Add the stock history entry
      product.stockHistory.push({
        stockName,
        addedStock,
        previousStock, // Store the previous stock value
        addedAt: new Date(),
      });

      // Save the updated product
      await product.save();
      // Respond with the updated product data
      res.status(200).json({
        message: "Stock updated successfully",
        product,
      });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error updating stock" });
  }
};

const updateCategoryStock = async (req, res) => {
  const { productCategoryId, productId, stockName, addedStock } = req.body;

  try {
    // Check if the Occasion Category exists
    const productCategory = await ProCategory.findById(productCategoryId);
    if (!productCategory) {
      return res.status(404).json({ error: "Product Category not found" });
    }

    // Find the product by its ID
    if (productId) {
      // Update existing product
      const product = await categoryProduct.findById(productId);
      if (!product) {
        return res.status(404).json({ message: "Product not found" });
      }

      // Get the current stock before adding new stock
      const previousStock = product.stocks;

      // Update the total stock available
      product.stocks += parseInt(addedStock);

      // Add the stock history entry
      product.stockHistory.push({
        stockName,
        addedStock,
        previousStock, // Store the previous stock value
        addedAt: new Date(),
      });

      // Save the updated product
      await product.save();
      // Respond with the updated product data
      res.status(200).json({
        message: "Stock updated successfully",
        product,
      });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error updating stock" });
  }
};

// Get all products with their stock information
const getProductsWithStock = async (req, res) => {
  try {
    // Fetch products with basic stock information
    const products = await categoryProduct.find({})
      .select('name category availableSizes stockBySize status')
      .lean();

    // Calculate total stock for each product
    const productsWithStock = products.map(product => {
      const totalStock = product.stockBySize?.reduce(
        (sum, size) => sum + size.quantity, 0
      ) || 0;
      
      return {
        ...product,
        totalStock,
        // Include only the sizes that have stock data
        availableSizes: product.availableSizes?.filter(size => 
          product.stockBySize?.some(s => s.size === size))
      };
    });

    res.status(200).json({ products: productsWithStock });
  } catch (error) {
    console.error('Error fetching products with stock:', error);
    res.status(500).json({ 
      error: 'Failed to fetch products with stock information',
      details: error.message
    });
  }
};

// Get product stock information
const getProductStock = async (req, res) => {
  try {
    const product = await categoryProduct.findById(req.params.productId)
      .select('name stockBySize availableSizes Minstocks');
    
    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    res.status(200).json({
      productName: product.name,
      availableSizes: product.availableSizes,
      stockBySize: product.stockBySize,
      minStock: product.Minstocks
    });
  } catch (error) {
    console.error('Error fetching product stock:', error);
    res.status(500).json({ error: 'Failed to fetch product stock' });
  }
};

// Update stock for a specific size
const updateStock = async (req, res) => {
  try {
    const { productId } = req.params;
    const { size, stockName, addedStock } = req.body;

    // Validation
    if (!size || !stockName || !addedStock || isNaN(addedStock)) {
      return res.status(400).json({ error: 'Size, stock name and valid quantity are required' });
    }

    const product = await categoryProduct.findById(productId);
    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    // Check if size exists in product
    if (!product.availableSizes.includes(size)) {
      return res.status(400).json({ error: 'Invalid size for this product' });
    }

    // Find or create stock entry for this size
    let sizeStock = product.stockBySize.find(s => s.size === size);
    const previousStock = sizeStock ? sizeStock.quantity : 0;
    const newStock = previousStock + parseInt(addedStock);

    if (!sizeStock) {
      sizeStock = { size, quantity: newStock, minQuantity: product.Minstocks };
      product.stockBySize.push(sizeStock);
    } else {
      sizeStock.quantity = newStock;
    }

    // Add to stock history
    product.stockHistory.push({
      size,
      stockName,
      addedStock: parseInt(addedStock),
      previousStock
    });

    await product.save();

    res.status(200).json({
      message: 'Stock updated successfully',
      stock: {
        size,
        currentStock: newStock,
        minStock: product.Minstocks
      }
    });
  } catch (error) {
    console.error('Error updating stock:', error);
    res.status(500).json({ error: 'Failed to update stock' });
  }
};

// Get stock history for a product
const getStockHistory = async (req, res) => {
  try {
    const product = await categoryProduct.findById(req.params.productId)
      .select('stockHistory')
      .sort({ 'stockHistory.addedAt': -1 });

    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    res.status(200).json(product.stockHistory);
  } catch (error) {
    console.error('Error fetching stock history:', error);
    res.status(500).json({ error: 'Failed to fetch stock history' });
  }
};

//     const sevenDaysAgo = new Date();
//     sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

const AbandonedCart = async (req, res) => {
  try {
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    // Fetch all users along with their cart and populate product details
    const users = await User.find().populate("cart.productId");

    // Filter users who have abandoned cart items
    const usersWithAbandonedCarts = users
      .map((user) => {
        const oldCartItems = user.cart.filter(
          (item) => new Date(item.addedAt) < sevenDaysAgo
        );

        if (oldCartItems.length > 0) {
          return { ...user.toJSON(), oldCartItems }; // toJSON leaves out login codes
        }

        return null;
      })
      .filter(Boolean); // Remove null values

    return res.status(200).json({ usersWithAbandonedCarts }); // Return full user details with abandoned carts
  } catch (error) {
    console.error("Error fetching abandoned cart items:", error);
    return res.status(500).json({ message: "Error fetching abandoned cart items" });
  }
};
 
const MIN_PASSWORD_LENGTH = 8;
const BCRYPT_ROUNDS = 12;

const AdminLogin = async (req, res) => {
  const email = String(req.body?.email || "").trim().toLowerCase();
  const password = String(req.body?.password || "");

  if (!email || !password) {
    return res.status(400).json({ error: "Email and password are required" });
  }

  try {
    const admin = await Admin.findOne({ email });
    const passwordMatches =
      admin?.passwordHash &&
      (await bcrypt.compare(password, admin.passwordHash));

    if (!passwordMatches) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    const token = await signToken({
      role: "admin",
      adminId: admin._id,
      email: admin.email,
    });

    return res.status(200).json({ message: "Login successful", token, email: admin.email });
  } catch (error) {
    console.error("Admin login error:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};

// Requires protectAdmin: the admin is taken from the token, not the request body.
const AdminChangePassword = async (req, res) => {
  const currentPassword = String(req.body?.currentPassword || "");
  const newPassword = String(req.body?.newPassword || "");

  if (!currentPassword || !newPassword) {
    return res.status(400).json({ error: "Current and new password are required" });
  }
  if (newPassword.length < MIN_PASSWORD_LENGTH) {
    return res.status(400).json({
      error: `New password must be at least ${MIN_PASSWORD_LENGTH} characters`,
    });
  }

  try {
    const admin = await Admin.findOne({ email: req.user.email });
    const passwordMatches =
      admin?.passwordHash &&
      (await bcrypt.compare(currentPassword, admin.passwordHash));

    if (!passwordMatches) {
      return res.status(401).json({ error: "Current password is incorrect" });
    }

    admin.passwordHash = await bcrypt.hash(newPassword, BCRYPT_ROUNDS);
    await admin.save();

    return res.status(200).json({ message: "Password updated successfully" });
  } catch (error) {
    console.error("Admin change password error:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};

const AdminUpdate = async (req, res) => {
  // Admins can only edit their own account. Other columns, above all the
  // password hash, are never taken from the request.
  const { email } = req.user;
  const updatedData = {};
  for (const field of ["phone", "address", "socialMedia"]) {
    if (req.body?.[field] !== undefined) updatedData[field] = req.body[field];
  }
  if (Object.keys(updatedData).length === 0) {
    return res.status(400).json({ error: "No fields provided for update" });
  }

  try {
    const updatedAdmin = await Admin.findOneAndUpdate(
      { email },
      { $set: updatedData },
      { new: true, runValidators: true }
    );

    if (!updatedAdmin) {
      return res.status(404).json({ error: "Admin not found" });
    }

    return res.status(200).json({
      message: "Admin details updated successfully",
      admin: toPublicAdmin(updatedAdmin),
    });
  } catch (error) {
    console.error("Error updating admin details:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};

module.exports = {
  AdminLogin,
  AdminUpdate,
  AdminChangePassword,
  getAllUsers,
  addBanner, deleteBanner,
  getBanner,
  addOrUpdateTitle,
  getTitle,
  deleteTitle,
  addOrUpdateOccCategory,
  addOccCategory,deleteOccCategory,
  getOccCategory,
  addProCategory,
  addOrUpdateProCategory,
  getProCategory,
  getHomepageCategories,
  getProCategoryById,
  deleteProCategory,
  addSize,
  getSize,
  addColor,
  getColor,
  addFabric,
  getFabric,
  addTag,
  getTag,
  addOrUpdateOccasionProduct,
  addOrUpdateProductInCategory,
  updateOccasionStock,
  updateCategoryStock,
  getProductsWithStock,
  getProductStock,
  updateStock,
  getStockHistory,
  AbandonedCart,
  getCategoryProducts,
  getOccCategoryProducts,
  getUser, updateUser ,
  updateTag, deleteTag,
  updateSize,deleteSize,
  updateColor, deleteColor,
  updateFabric,deleteFabric,
};
 