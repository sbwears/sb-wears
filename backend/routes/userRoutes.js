const express = require("express");
const router = express.Router();
const multer = require("multer");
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
    addProCategory , getProCategory ,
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

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024,
    files: 10,
  },
});


// router.get("/api/users", getUsers);
// router.post("/api/users", signupUser);

router.post("/banner", upload.any(),  addBanner);
router.get("/banner", getBanner);
router.delete("/banner/:bannerId", deleteBanner);

router.post("/occasion/title", addOrUpdateTitle);
router.get("/occasion/title", getTitle);
router.delete("/occasion/title/:titleId", deleteTitle);

router.post("/occasion/category", upload.any(), addOrUpdateOccCategory);
router.get("/occasion/category", getOccCategory);
router.delete("/occasion/category/:OccCategoryId", deleteOccCategory);

// router.post("/product/category", upload.any(), addOrUpdateProCategory);
// router.get("/product/category", getProCategory);
// router.get("/product/category/single/:id", getProCategoryById);
// router.delete("/product/category/:ProCategoryId", deleteProCategory);

// routes/category.js
router.post("/product/category", upload.any(), addOrUpdateProCategory);
router.post("/product/category/:id", upload.any(), addOrUpdateProCategory); // Update endpoint
router.get("/product/category", getProCategory);
router.get("/product/category/single/:id", getProCategoryById);
router.delete("/product/category/:ProCategoryId", deleteProCategory);

router.post("/productManagement/size", addSize);
router.put("/productManagement/size", updateSize);
router.get("/productManagement/size", getSize);
router.delete("/productManagement/size/:id", deleteSize);

router.post("/productManagement/color", addColor);
router.get("/productManagement/color", getColor);
router.put("/productManagement/color", updateColor);     
router.delete("/productManagement/color/:id", deleteColor); 

router.post("/productManagement/fabric", addFabric);
router.get("/productManagement/fabric", getFabric);
router.put("/productManagement/fabric", updateFabric);
router.delete("/productManagement/fabric/:id", deleteFabric);


router.post("/productManagement/tag", addTag);
router.get("/productManagement/tag", getTag);
router.put("/productManagement/tag/:id", updateTag);
router.delete("/productManagement/tag/:id", deleteTag);


router.post("/occasion/product", upload.any(), addOrUpdateOccasionProduct);
router.get("/occasion/product", getAllProductsFromAllOccasionCategories);

router.post("/category/product", upload.any(), addOrUpdateProductInCategory); 
// router.put("/category/product/:productId", addOrUpdateProductInCategory); 
router.get("/category/product", getAllProductsFromAllCategories); 
router.get("/category/product/:id", getProductByID); 
router.delete("/category/product/:id", deleteProduct);

router.post("/update/occasion/stock" , updateOccasionStock)
router.post("/update/category/stock" , updateCategoryStock) 

// New Get products with stock information
router.get('/products/stock', getProductsWithStock);

// Get specific product stock
router.get('/products/:productId/stock', getProductStock);

// Update stock
router.post('/products/:productId/stock', updateStock);

// Get stock history
router.get('/products/:productId/stock-history', getStockHistory);

router.post("/auth/request-otp" , reqOTP)
router.post("/auth/verify-otp" , verifyOTP)
router.post("/user/update" , updateUser)

router.get("/user/:id" , getUser)
router.post("/update/user" , updateUser)
router.get("/getAllusers" , getAllUsers)

router.post("/cart/add" , AddToCart)
router.post("/cart/remove" , RemoveFromCart)
router.get("/cart/abandoned" , AbandonedCart)

router.post("/login", AdminLogin)
router.post("/update", AdminUpdate)
router.post("/details", AdminDetails)

// router.get("titles/category/:categoryId" , getCategoryProducts)
// router.get("/occasion/category/:categoryId" , getOccCategoryProducts)

router.get("/category/:categoryId" , getCategoryProducts)
router.get("/occasion/category/:categoryId" , getOccCategoryProducts)

//subcategory
router.post("/subcategory", upload.any(), subcategoryController.createSubcategory);
router.get("/subcategory", subcategoryController.getAllSubcategories);
router.get("/subcategory/:id", subcategoryController.getSubcategoryById);
router.put("/subcategory/:id", upload.any(),  subcategoryController.updateSubcategory);
router.delete("/subcategory/:id", subcategoryController.deleteSubcategory);

//contactus
router.post("/contactus" , createContactUs)
router.get("/contactus" , getAllContacts)

// Contact routes
router.post("/contact", createContact);
router.get("/contact", getContact);
router.put("/contact/:id", updateContact);

router.put("/category/product/:productId/status", updateProductStatus);

module.exports = router; 