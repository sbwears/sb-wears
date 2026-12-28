const express = require("express");
const dotenv = require("dotenv");
const path = require("path");
const fs = require("fs");
const connectDB = require("./config/db");
const userRoutes = require("./routes/userRoutes"); 
const phonepay = require('./routes/PhonepeRoutes');
const { errorHandler } = require("./utils/errorHandler"); 

const orderRoutes = require('./routes/orderRoutes');

dotenv.config();

const app = express();

app.disable("x-powered-by");
// One proxy (Vercel) sits in front of the API; needed to see the visitor's address.
app.set("trust proxy", 1);

// No CORS headers: the shop calls the API on its own domain, so browsers keep
// other websites from reading it.

app.use(express.json());  
// app.use(express.static("Public"));
const imageDirectory = path.join(__dirname, "Public", "image");

app.get("/image/:filename", (req, res, next) => {
  const requestedFilename = path.basename(req.params.filename);
  const exactPath = path.join(imageDirectory, requestedFilename);

  if (fs.existsSync(exactPath)) {
    return res.sendFile(exactPath);
  }

  const filenameParts = requestedFilename.split("_");
  const originalFilename =
    filenameParts.length > 2
      ? filenameParts.slice(2).join("_")
      : requestedFilename;
  const normalizedOriginalFilename = originalFilename.replace(/_/g, " ");
  const matchingFilename = fs
    .readdirSync(imageDirectory)
    .find((filename) => {
      const normalizedFilename = filename.replace(/_/g, " ");
      return (
        filename.endsWith(`_${originalFilename}`) ||
        normalizedFilename.endsWith(` ${normalizedOriginalFilename}`)
      );
    });

  if (!matchingFilename) {
    return next();
  }

  return res.sendFile(path.join(imageDirectory, matchingFilename));
});

app.use("/image", express.static(imageDirectory));
app.use("/api/users", userRoutes);
app.use("/api/admin", userRoutes);
app.use("/api/user", phonepay); 
app.use('/api/orders',orderRoutes); 
console.log("Order routes loaded");


app.get('/' , (req , res)=>{
    res.send("Hello") 
})

app.use(errorHandler);

const PORT = process.env.PORT || 8080;

if (require.main === module) {
  connectDB()
    .then(() => {
      app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
      });
    })
    .catch((error) => {
      console.error(`Unable to start server: ${error.message}`);
      process.exitCode = 1;
    });
}

module.exports = app;