const express = require("express");
const router = express.Router();
const multer = require("multer");
const { rateLimit } = require("express-rate-limit");
const { 
    reqOTP , verifyOTP, updateUser,AdminDetails,
    getAllProductsFromAllOccasionCategories,
    getOccasionWithCategoriesAndProducts ,
    getAllProductsFromAllCategories, 
    AddToCart,
    RemoveFromCart,
    deleteProduct,
    getProductByID,
    createContactUs,
    getAllContacts,
    updateProductStatus
  } = require("../controllers/User/userController");  
const { protect, protectAdmin, protectCustomer, identifyAdmin } = require("../middlewares/authMiddleware");
const wishlistController = require("../controllers/User/wishlistController");
const subcategoryController = require("../controllers/Admin/productSubcategory.js");

const {
  createContact,
  getContact,
  updateContact
} = require('../controllers/contactController');

const { 
  
    getAllUsers , 
    addBanner , getBanner , 
    addTitle , getTitle , 
    addOccCategory , getOccCategory ,
    addProCategory , getProCategory,
    getHomepageCategories,
    addSize , getSize ,
    addColor , getColor ,
    addFabric , getFabric ,
    addTag , getTag ,
    addOrUpdateOccasionProduct ,   
    addOrUpdateProductInCategory  ,
    updateOccasionStock , updateCategoryStock , 
     AbandonedCart,
     AdminLogin, getCategoryProducts,
     AdminUpdate,
     AdminChangePassword,
     getOccCategoryProducts,
     getUser,
     deleteBanner,
     addOrUpdateTitle,
     deleteTitle,
     addOrUpdateOccCategory,
     deleteOccCategory,
     deleteProCategory,
     addOrUpdateProCategory,
     getProCategoryById,
     updateStock,
     getProductStock,
     getStockHistory,
     getProductsWithStock,
     updateTag,
     deleteTag,
     updateSize,
     deleteSize,updateColor, deleteColor,
     updateFabric,deleteFabric,

  }
   = require("../controllers/Admin/adminController"); 

const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif", "image/avif"];

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024,
    files: 10,
  },
  fileFilter: (req, file, done) => {
    if (IMAGE_TYPES.includes(file.mimetype)) return done(null, true);
    const error = new Error("Only JPG, PNG, WebP, GIF or AVIF images can be uploaded");
    error.status = 400;
    return done(error);
  },
});

// Slows down spam. Counted per server instance, so the limit is approximate.
const contactLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many messages. Please try again later." },
});

// Every OTP costs a WhatsApp message, and guesses must be slow. Also per instance.
const otpLimiter = (limit) =>
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: "Too many attempts. Please try again in 15 minutes." },
  });

// router.get("/api/users", getUsers);
// router.post("/api/users", signupUser);

router.post("/banner", protectAdmin, upload.any(),  addBanner);
router.get("/banner", getBanner);
router.delete("/banner/:bannerId", protectAdmin, deleteBanner);

router.post("/occasion/title", protectAdmin, addOrUpdateTitle);
router.get("/occasion/title", getTitle);
router.delete("/occasion/title/:titleId", protectAdmin, deleteTitle);

router.post("/occasion/category", protectAdmin, upload.any(), addOrUpdateOccCategory);
router.get("/occasion/category", getOccCategory);
router.delete("/occasion/category/:OccCategoryId", protectAdmin, deleteOccCategory);

// routes/category.js
router.post("/product/category", protectAdmin, upload.any(), addOrUpdateProCategory);
router.post("/product/category/:id", protectAdmin, upload.any(), addOrUpdateProCategory); // Update endpoint
router.get("/product/category", identifyAdmin, getProCategory);
router.get("/product/category/homepage", getHomepageCategories);
router.get("/product/category/single/:id", getProCategoryById);
router.delete("/product/category/:ProCategoryId", protectAdmin, deleteProCategory);

router.post("/productManagement/size", protectAdmin, addSize);
router.put("/productManagement/size", protectAdmin, updateSize);
router.get("/productManagement/size", getSize);
router.delete("/productManagement/size/:id", protectAdmin, deleteSize);

router.post("/productManagement/color", protectAdmin, addColor);
router.get("/productManagement/color", getColor);
router.put("/productManagement/color", protectAdmin, updateColor);     
router.delete("/productManagement/color/:id", protectAdmin, deleteColor); 

router.post("/productManagement/fabric", protectAdmin, addFabric);
router.get("/productManagement/fabric", getFabric);
router.put("/productManagement/fabric", protectAdmin, updateFabric);
router.delete("/productManagement/fabric/:id", protectAdmin, deleteFabric);

router.post("/productManagement/tag", protectAdmin, addTag);
router.get("/productManagement/tag", getTag);
router.put("/productManagement/tag/:id", protectAdmin, updateTag);
router.delete("/productManagement/tag/:id", protectAdmin, deleteTag);

router.post("/occasion/product", protectAdmin, upload.any(), addOrUpdateOccasionProduct);
router.get("/occasion/product", getAllProductsFromAllOccasionCategories);

router.post("/category/product", protectAdmin, upload.any(), addOrUpdateProductInCategory); 
// router.put("/category/product/:productId", addOrUpdateProductInCategory); 
router.get("/category/product", identifyAdmin, getAllProductsFromAllCategories); 
router.get("/category/product/:id", identifyAdmin, getProductByID); 
router.delete("/category/product/:id", protectAdmin, deleteProduct);

router.post("/update/occasion/stock", protectAdmin, updateOccasionStock)
router.post("/update/category/stock", protectAdmin, updateCategoryStock) 

// New Get products with stock information
router.get('/products/stock', protectAdmin, getProductsWithStock);

// Get specific product stock
router.get('/products/:productId/stock', protectAdmin, getProductStock);

// Update stock
router.post('/products/:productId/stock', protectAdmin, updateStock);

// Get stock history
router.get('/products/:productId/stock-history', protectAdmin, getStockHistory);

router.post("/auth/request-otp", otpLimiter(10), reqOTP)
router.post("/auth/verify-otp", otpLimiter(30), verifyOTP)
router.post("/user/update", protectCustomer, updateUser)

router.get("/user/:id", protect, getUser)
router.post("/update/user", protectCustomer, updateUser)
router.get("/getAllusers", protectAdmin, getAllUsers)

router.post("/cart/add", protectCustomer, AddToCart)
router.post("/cart/remove", protectCustomer, RemoveFromCart)

router.get("/wishlist", protectCustomer, wishlistController.getWishlist)
router.post("/wishlist", protectCustomer, wishlistController.addToWishlist)
router.delete("/wishlist/:productId", protectCustomer, wishlistController.removeFromWishlist)
router.get("/cart/abandoned", protectAdmin, AbandonedCart)

router.post("/login", AdminLogin)
router.post("/update", protectAdmin, AdminUpdate)
router.post("/change-password", protectAdmin, AdminChangePassword)
router.post("/details", protectAdmin, AdminDetails)

// router.get("titles/category/:categoryId" , getCategoryProducts)
// router.get("/occasion/category/:categoryId" , getOccCategoryProducts)

router.get("/category/:categoryId" , identifyAdmin, getCategoryProducts)
router.get("/occasion/category/:categoryId" , getOccCategoryProducts)

//subcategory
router.post("/subcategory", protectAdmin, upload.any(), subcategoryController.createSubcategory);
router.get("/subcategory", subcategoryController.getAllSubcategories);
router.get("/subcategory/:id", subcategoryController.getSubcategoryById);
router.put("/subcategory/:id", protectAdmin, upload.any(),  subcategoryController.updateSubcategory);
router.delete("/subcategory/:id", protectAdmin, subcategoryController.deleteSubcategory);

//contactus
router.post("/contactus" , contactLimiter, createContactUs)
router.get("/contactus", protectAdmin, getAllContacts)

// Contact routes
router.post("/contact", protectAdmin, createContact);
router.get("/contact", getContact);
router.put("/contact/:id", protectAdmin, updateContact);

router.put("/category/product/:productId/status", protectAdmin, updateProductStatus);

module.exports = router; 