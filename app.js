require("dotenv").config();
const path = require("path");
const express = require("express");
const app = express();
const PORT = process.env.PORT || 8001;
const mongoose = require("mongoose")
const userRoute = require("./routes/user");
const blogRoute = require("./routes/blog");
const Blog = require("./models/blog");
const cookieParser = require("cookie-parser")
const { checkForAuthenticationCookie } = require("./middlewares/authentication");

const session = require("express-session");

const DB_PATH = process.env.MONGO_URL;
app.set("view engine", "ejs");
app.set("views",path.resolve("./views"));

app.use(express.static('public'));

// parse form bodies and JSON
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(cookieParser());
app.use(session({
  secret: "otp-secret",
  resave: false,
  saveUninitialized: false,
}));
app.use(checkForAuthenticationCookie('token'));


// expose authenticated user to all views as `locals.user`
app.use((req, res, next) => {
  res.locals.user = req.user;
  next();
});

app.get("/",async (req,res,next)=>{
  const allBlogs = await Blog.find({}).sort({ createdAt: -1 });
    res.render("home",{
      user:req.user,
      blogs:allBlogs
    });
});
app.get("/about", (req, res) => {
  return res.render("about", {
    user: req.user,
  });
});

// mount user routes at root so routes like /signup work
app.use('/', userRoute);
app.use('/blog',blogRoute);


mongoose.connect(DB_PATH)
  .then(() => {
    console.log("✅ Connected to MongoDB");
    app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
  })
  .catch(err => console.log("❌ MongoDB connection error:", err));

