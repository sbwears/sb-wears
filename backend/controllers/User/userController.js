const 
{  
  Title ,  
  OccProduct,
  categoryProduct,
  User,OccasionCategory,
  ContactUs,  

} = require("../../models/userModel");   

const {Admin } = require("../../models/adminModel")

const jwt = require("jsonwebtoken");
const HARD_CODED_OTP = "1234";
require("dotenv").config();
const multer = require("multer");
const { deleteImage } = require("../../utils/imageStorage");
// const cors = require("cors");
// app.use(cors());
// app.use(express.json());

// Configure Multer Storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/");
  },
  filename: (req, file, cb) => {
    cb(null, `${Date.now()}-${file.originalname}`);
  },
});

const upload = multer({ storage });

// const reqOTP = async (req, res) => {
//   const { phoneNumber } = req.body;
//   if (!phoneNumber) return res.status(400).json({ error: "Phone number is required" });

//   try {
//     let user = await User.findOne({ phoneNumber });

//     // If user doesn't exist, create a new one
//     if (!user) {
//       user = new User({ phoneNumber });
//     }

//     // Assign hardcoded OTP
//     user.otp = HARD_CODED_OTP;
//     user.otpExpires = new Date(Date.now() + 5 * 60 * 1000); // Valid for 5 minutes
//     await user.save();

//     res.status(200).json({ message: `OTP sent successfully`, otp: HARD_CODED_OTP }); // OTP visible for testing
//   } catch (error) {
//     console.error("Error in OTP request:", error);
//     res.status(500).json({ error: "Server error" });
//   }
// } 
 
// const verifyOTP =  async (req, res) => {
//   const { phoneNumber, otp } = req.body;
//   if (!phoneNumber || !otp) return res.status(400).json({ error: "Phone number and OTP are required" });

//   try {
//     const user = await User.findOne({ phoneNumber });
//     if (!user) return res.status(400).json({ error: "User not found" });

//     // Check if OTP is correct
//     if (otp !== HARD_CODED_OTP) {
//       return res.status(400).json({ error: "Invalid OTP" });
//     }

//     // Generate JWT Token
//     const token = jwt.sign({ userId: user._id, phoneNumber }, process.env.JWT_SECRET, { expiresIn: "7d" });

//     // Clear OTP after successful login
//     user.otp = '1234';
//     user.email = undefined,
//     user.otpExpires = Date.now();
//     await user.save();

//     res.status(200).json({ message: "Login successful", token, user });
//   } catch (error) {
//     console.error("Error in OTP verification:", error);
//     res.status(500).json({ error: "Server error" });
//   }
// }

const generateOTP = () => {
  return Math.floor(1000 + Math.random() * 9000).toString(); // Generates 4-digit OTP
};

const reqOTP = async (req, res) => {
  const { phoneNumber } = req.body;
  if (!phoneNumber) return res.status(400).json({ error: "Phone number is required" });

  try {
    let user = await User.findOne({ phoneNumber });

    if (!user) {
      user = new User({ phoneNumber });
    }

    const otp = generateOTP();
    user.otp = otp;
    user.otpExpires = new Date(Date.now() + 5 * 60 * 1000); // 5 minutes expiry
    
    // In production, you would send this OTP via SMS service like Twilio
    console.log(`OTP for ${phoneNumber}: ${otp}`); // Remove in production
    
    await user.save();

    res.status(200).json({ 
      message: "OTP sent successfully", 
      otp: otp // Remove this in production, only for testing
    });
  } catch (error) {
    console.error("Error in OTP request:", error);
    res.status(500).json({ error: "Server error" });
  }
};

const verifyOTP = async (req, res) => {
  const { phoneNumber, otp } = req.body;
  if (!phoneNumber || !otp) {
    return res.status(400).json({ error: "Phone number and OTP are required" });
  }

  try {
    const user = await User.findOne({ 
      phoneNumber,
      otpExpires: { $gt: Date.now() } // Check if OTP is not expired
    });

    if (!user) {
      return res.status(400).json({ error: "Invalid OTP or OTP expired" });
    }

    if (user.otp !== otp) {
      return res.status(400).json({ error: "Invalid OTP" });
    }

    // Generate JWT Token (valid for 7 days)
    const token = jwt.sign(
      { userId: user._id, phoneNumber }, 
      // process.env.JWT_SECRET, 
      "SBWEARS&PARNETS@789",
      { expiresIn: "7d" }
    );

    // Instead of setting to undefined, set to empty/null values
    user.otp = null;
    user.otpExpires = null;
    await user.save();

    res.status(200).json({ 
      message: "Login successful", 
      token,
      user 
    });
  } catch (error) {
    console.error("Error in OTP verification:", error);
    res.status(500).json({ error: "Server error" });
  }
};

// const updateUser = async (req, res) => {
//   try { 
//       const {userId} = req.query; 
//       const {updatedData} = req.body;   

//       const updatedUser = await User.findByIdAndUpdate(userId, updatedData, { new: true });

//       return res.status(200).json({ message: "User details updated", user: updatedUser });
//   } catch (error) {
//       return res.status(500).json({ message: "Server error", error: error.message });
//   }
// }

const updateUser = async (req, res) => {
  try { 
    const { userId } = req.body;
    const updatedData = req.body;

    // Validate user ID
    if (!userId) {
      return res.status(400).json({ message: "User ID is required" });
    }

    // Partial update logic
    const updateObject = {};
    
    // Basic info
    if (updatedData.firstName) updateObject.firstName = updatedData.firstName;
    if (updatedData.lastName) updateObject.lastName = updatedData.lastName;
    if (updatedData.email) updateObject.email = updatedData.email;
    if (updatedData.dob) {
      // Convert separate day/month/year to Date object
      if (updatedData.dob.day && updatedData.dob.month && updatedData.dob.year) {
        updateObject.dob = new Date(
          `${updatedData.dob.year}-${updatedData.dob.month}-${updatedData.dob.day}`
        );
      }
    }
    if (updatedData.gender) updateObject.gender = updatedData.gender;

    // Shipping address
    if (updatedData.shippingDetails) {
      updateObject.shippingDetails = updatedData.shippingDetails;
    }

    const updatedUser = await User.findByIdAndUpdate(
      userId,
      { $set: updateObject },
      { new: true, runValidators: true }
    );

    if (!updatedUser) {
      return res.status(404).json({ message: "User not found" });
    }

    return res.status(200).json({ 
      message: "User details updated successfully", 
      user: updatedUser 
    });
  } catch (error) {
    console.error("Error updating user:", error);
    return res.status(500).json({ 
      message: "Error updating user details", 
      error: error.message 
    });
  }
};

const AdminDetails = async (req, res) => {
  try {
    const { email } = req.body; // Use query params for GET requests

    if (!email) {
      return res.status(400).json({ error: "Email is required" });
    }

    const admin = await Admin.findOne({ email });

    if (!admin) {
      return res.status(404).json({ error: "Admin not found" });
    }

    return res.status(200).json({ message: "Admin details retrieved successfully", admin });

  } catch (error) {
    console.error("Error fetching admin details:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};




const getAllProductsFromAllOccasionCategories = async (req, res) => {
  try {
    
    const products = await OccProduct.find()
    .populate({
      path: "occasionCategory", // 1️⃣ This must match the field in the OccProduct schema
      model: "OccasionCategory",     // 2️⃣ This must match the Mongoose model name
      populate: {               // 3️⃣ This populates the "Occasion" field inside "OccCategory"
        path: "Occasion",       // 4️⃣ This must match the field in OccCategory schema
        model: "Title",         // 5️⃣ This must match the Mongoose model name
        select: "title subtitle", // 6️⃣ Select only "title" and "subtitle" fields from the Title collection
      },
    })
      .lean(); // Convert Mongoose documents to plain objects for better performance

    if (!products || products.length === 0) {
      return res.status(404).json({ message: "No products found" });
    }
    
    // console.log(products)
    return res.status(200).json({
      message: "All products fetched successfully",
      products,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Error fetching all products" });
  }
};
 
const getAllProductsFromAllCategories = async (req, res) => {
  try {
    // Find all products from CategoryProduct model
    const products = await categoryProduct.find()

    return res.status(200).json({
      message: products.length > 0 ? "All products fetched successfully" : "No products available",
      products: products,
    });

  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Error fetching all products" });
  }
};

const getProductByID = async (req, res) => {
  try {
    const id = req.params.id;

    // Make sure the ID exists and is a valid ObjectId
    if (!id || id === "null" || typeof id !== "string") {
      return res.status(400).json({ error: "Invalid ObjectId" });
    }

    const product = await categoryProduct.findById(id);

    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    return res.status(200).json({
      message: "Product fetched successfully",
      product,
    });

  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Error fetching product", message: error.message });
  }
};




const deleteProduct = async (req, res) => {
  const { id } = req.params;
  try {
    const category = await categoryProduct.findById(id);
    if (!category) {
      return res.status(404).json({ error: "Product not found" });
    } 
    await Promise.all([
      deleteImage(category.sizeChart),
      ...category.images.map((image) => deleteImage(image)),
    ]);
    await categoryProduct.findByIdAndDelete(id); 
    return res.status(200).json({ message: "Product deleted successfully" });
  } catch (error) {
    console.error("Error deleting Product:", error);
    return res.status(500).json({ error: "Error deleting Product" });
  }
};

const getOccasionWithCategoriesAndProducts = async (req, res) => {
  try {
    const { occasionId } = req.params;

    // Fetch the Occasion with Categories & Products
    const occasion = await Title.findById(occasionId)
      .populate({
        path: "categories",
        populate: {
          path: "products",
          model: "OccasionProduct"
        }
      });

    if (!occasion) {
      return res.status(404).json({ message: "Occasion not found" });
    }

    res.status(200).json(occasion);

  } catch (error) {
    res.status(500).json({ message: "Error fetching data", error: error.message });
  }
};

const AddToCart = async (req, res) => {
  const { userId, productId, size, quantity = 1 } = req.body;

  try {
    const user = await User.findById(userId);
    const product = await categoryProduct.findById(productId); 

    if (!user || !product) {
      return res.status(404).json({ error: "User or Product not found" });
    }

    if (!product.availableSizes.includes(size)) {
      return res.status(400).json({ error: "Selected size not available" });
    }

    const existingProduct = user.cart.find(
      (item) =>
        item.productId.toString() === productId.toString() &&
        item.size === size
    );

    if (existingProduct) {
      existingProduct.quantity += quantity;
    } else {
      user.cart.push({
        productId,
        size,
        quantity,
        addedAt: Date.now(),
      });
    }

    await user.save();
    return res.status(200).json(user.cart);
  } catch (error) {
    console.error("Add to cart error:", error);
    return res.status(500).json({ error: "Internal Server Error" });
  }
};

const RemoveFromCart = async (req, res) => {
  const { userId, productId, size, removeAll = false } = req.body;

  try {
    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    const existingProductIndex = user.cart.findIndex(
      (item) =>
        item.productId.toString() === productId.toString() &&
        item.size === size
    );

    if (existingProductIndex === -1) {
      return res.status(404).json({ error: "Product not found in cart" });
    }

    if (removeAll || user.cart[existingProductIndex].quantity === 1) {
      user.cart.splice(existingProductIndex, 1);
    } else {
      user.cart[existingProductIndex].quantity -= 1;
    }

    await user.save();
    return res.status(200).json(user.cart);
  } catch (error) {
    console.error("Error removing from cart:", error);
    return res.status(500).json({ error: "Internal Server Error" });
  }
};
    
// const AddToCart = async (req, res) => {
//   const { userId, productId, size, quantity = 1 } = req.body;
//   console.log("Received IDs - User:", userId, "Product:", productId); // Add this line

//   try {
//     const user = await User.findById(userId);
//     const product = await categoryProduct.findById(productId); 

//     if (!user) {
//       console.log("User not found with ID:", userId);
//       return res.status(404).json({ error: "User not found" });
//     }
//     if (!product) {
//       console.log("Product not found with ID:", productId);
//       return res.status(404).json({ error: "Product not found" });
//     }
//     // ... rest of your code
//   } catch (error) {
//     console.log("Add to cart error:", error);
//     return res.status(500).json({ error: "Internal Server Error" });
//   }
// };
const createContactUs = async (req, res) => {
  try {
    const contact = new ContactUs(req.body);
    await contact.save();
    res.status(201).json({ message: "Contact message submitted successfully." });
  } catch (err) {
    res.status(500).json({ error: "Failed to submit message." });
  }
};

// GET /api/contactus (Admin only)
const getAllContacts = async (req, res) => {
  try {
    const contacts = await ContactUs.find().sort({ createdAt: -1 });
    res.status(200).json(contacts);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch messages." });
  }
};

// controllers/categoryProductController.js
// import CategoryProduct from "../models/CategoryProduct.js"; // Adjust path to your model

const updateProductStatus = async (req, res) => {
  console.log("Req : " , req)
  try {
    const { productId } = req.params;
    const { status } = req.body;

    // Validate status
    if (typeof status !== "boolean") {
      return res.status(400).json({ error: "Status must be true or false" });
    }

    const product = await categoryProduct.findByIdAndUpdate(
      productId,
      { status },
      { new: true }
    );

    if (!product) {
      return res.status(404).json({ error: "Product not found" });
    }

    res.json({
      message: "Product status updated successfully",
      product,
    });
  } catch (error) {
    console.error("Error updating product status:", error);
    res.status(500).json({ error: "Server error" });
  }
};

module.exports = 
{ 
  createContactUs,getAllContacts,
  reqOTP , verifyOTP, updateUser, AdminDetails,
  getAllProductsFromAllOccasionCategories,
  getOccasionWithCategoriesAndProducts , 
  getAllProductsFromAllCategories, 
  deleteProduct,
  AddToCart,RemoveFromCart,getProductByID,
  updateProductStatus
};









