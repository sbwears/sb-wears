const 
{  
  Title ,  
  OccProduct,
  categoryProduct,
  User,OccasionCategory,
  ContactUs,  

} = require("../../models/userModel");   

const { Admin, toPublicAdmin } = require("../../models/adminModel");
const { signToken } = require("../../utils/jwt");
const { googleClientId, verifyGoogleToken } = require("../../utils/googleAuth");
const { deleteImage } = require("../../utils/imageStorage");
const { isVisible, visibleProducts } = require("../../utils/visibility");

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const GENDERS = ["Male", "Female", "Other"];
const SHIPPING_FIELDS = [
  "firstName", "lastName", "addressL1", "addressL2", "company",
  "phoneNumber", "city", "postalCode", "country", "province",
];
const MAX_CART_QUANTITY = 100;

const isText = (value, maxLength) =>
  typeof value === "string" && value.length <= maxLength;

const CUSTOMER_SESSION = "50d";

const signCustomerToken = (user) =>
  signToken({ userId: user._id }, CUSTOMER_SESSION);

const generateOTP = () => {
  return Math.floor(1000 + Math.random() * 9000).toString(); // Generates 4-digit OTP
};

const reqOTP = async (req, res) => {
  const { phoneNumber } = req.body;
  if (!phoneNumber) return res.status(400).json({ error: "Phone number is required" });

  try {
    let user = await User.findOne({ phoneNumber });

    if (!user) {
      // New accounts are created with Google, once that has been set up.
      if (googleClientId()) {
        return res.status(404).json({
          error: "No account uses this number. New here? Continue with Google.",
        });
      }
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

    const token = await signCustomerToken(user);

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

// The client id is public; the login window needs it to show Google's button.
const getGoogleConfig = (req, res) =>
  res.status(200).json({ clientId: googleClientId() || null });

const findOrCreateGoogleUser = async (profile) => {
  const googleId = profile.sub;
  const existing = await User.findOne({ googleId });
  if (existing) return existing;

  try {
    // Not matched to phone accounts by email: emails typed into a profile are
    // unverified, so that would let someone else claim this login.
    return await User.create({
      googleId,
      email: profile.email_verified ? profile.email : null,
      firstName: profile.given_name || profile.name || null,
      lastName: profile.family_name || null,
    });
  } catch (error) {
    // Two sign-ups at once: the other one created the account.
    const created = await User.findOne({ googleId });
    if (created) return created;
    throw error;
  }
};

const googleLogin = async (req, res) => {
  if (!googleClientId()) {
    return res.status(503).json({ error: "Google login is not set up yet" });
  }

  let profile;
  try {
    profile = await verifyGoogleToken(req.body?.credential);
  } catch (error) {
    console.error("Google login rejected:", error.message);
    return res.status(401).json({ error: "Google login failed. Please try again." });
  }

  try {
    const user = await findOrCreateGoogleUser(profile);
    return res.status(200).json({
      message: "Login successful",
      token: await signCustomerToken(user),
      user,
    });
  } catch (error) {
    console.error("Error in Google login:", error);
    return res.status(500).json({ error: "Server error" });
  }
};

const updateUser = async (req, res) => {
  try { 
    const { userId } = req.user;
    const updatedData = req.body;

    const { firstName, lastName, email, gender, shippingDetails } = updatedData;
    const isValid =
      (!firstName || isText(firstName, 100)) &&
      (!lastName || isText(lastName, 100)) &&
      (!email || (isText(email, 254) && EMAIL.test(email))) &&
      (!gender || GENDERS.includes(gender)) &&
      (!shippingDetails ||
        SHIPPING_FIELDS.every(
          (field) => shippingDetails[field] == null || isText(shippingDetails[field], 200)
        ));
    if (!isValid) {
      return res.status(400).json({ message: "Please check your details and try again" });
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
      updateObject.shippingDetails = Object.fromEntries(
        SHIPPING_FIELDS.filter((field) => shippingDetails[field] != null).map(
          (field) => [field, shippingDetails[field]]
        )
      );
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
      message: "Error updating user details"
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

    return res.status(200).json({ message: "Admin details retrieved successfully", admin: toPublicAdmin(admin) });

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
    const products = visibleProducts(req, await categoryProduct.find());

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

    if (!product || !isVisible(req, product)) {
      return res.status(404).json({ message: "Product not found" });
    }

    return res.status(200).json({
      message: "Product fetched successfully",
      product,
    });

  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Error fetching product" });
  }
};

const deleteProduct = async (req, res) => {
  const { id } = req.params;
  try {
    const category = await categoryProduct.findById(id);
    if (!category) {
      return res.status(404).json({ error: "Product not found" });
    } 
    await categoryProduct.findByIdAndDelete(id);
    await Promise.all([
      deleteImage(category.sizeChart),
      ...(category.images || []).map((image) => deleteImage(image)),
    ]);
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
    res.status(500).json({ message: "Error fetching data" });
  }
};

const AddToCart = async (req, res) => {
  const { userId } = req.user;
  const { productId, size, quantity = 1 } = req.body;

  if (!productId || !Number.isInteger(quantity) || quantity < 1 || quantity > MAX_CART_QUANTITY) {
    return res.status(400).json({ error: "Invalid product or quantity" });
  }

  try {
    const user = await User.findById(userId);
    const product = await categoryProduct.findById(productId); 

    if (!user || !product || product.status === false) {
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
      existingProduct.quantity = Math.min(
        existingProduct.quantity + quantity,
        MAX_CART_QUANTITY
      );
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
  const { userId } = req.user;
  const { productId, size, removeAll = false } = req.body;

  if (!productId) {
    return res.status(400).json({ error: "Product is required" });
  }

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
    

const createContactUs = async (req, res) => {
  try {
    const { name, email, phone, message } = req.body;
    if (![name, email, message].every((value) => typeof value === "string" && value.trim())) {
      return res.status(400).json({ error: "Name, email and message are required" });
    }
    if (
      !isText(name, 100) ||
      !isText(email, 254) ||
      !EMAIL.test(email.trim()) ||
      !isText(phone ?? "", 20) ||
      !isText(message, 5000)
    ) {
      return res.status(400).json({ error: "Please check your details and try again" });
    }
    const contact = new ContactUs({ name, email, phone, message });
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
  reqOTP , verifyOTP, getGoogleConfig, googleLogin, updateUser, AdminDetails,
  getAllProductsFromAllOccasionCategories,
  getOccasionWithCategoriesAndProducts , 
  getAllProductsFromAllCategories, 
  deleteProduct,
  AddToCart,RemoveFromCart,getProductByID,
  updateProductStatus
};

