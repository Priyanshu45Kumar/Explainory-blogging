const {Router} = require("express");
const router = Router();
const User = require("../models/user");
const validator = require("validator");
const sendOtpEmail = require("../services/email");

router.get("/signin",(req,res)=>{
    return res.render("signin");
});

router.get("/signup",(req,res)=>{
    return res.render("signup");
});

router.get("/logout",(req,res,next)=>{
    res.clearCookie("token").redirect("/");
})

router.post("/signup", async (req, res) => {
  const { fullName, email, password } = req.body;

  if (!validator.isEmail(email)) {
    return res.render("signup", {
      error: "Please enter a valid email address",
    });
  }

  const existingUser = await User.findOne({ email });

  if (existingUser) {
    return res.render("signup", {
      error: "User already exists",
    });
  }

  const otp = Math.floor(100000 + Math.random() * 900000).toString();

  req.session.otp = otp;
  req.session.otpExpires = Date.now() + 10 * 60 * 1000;
  req.session.signupData = { fullName, email, password };

  await sendOtpEmail(email, otp);

  return res.render("verifyOtp", {
    email,
    error: null,
  });
});

router.post("/verify-otp", async (req, res) => {
  const { otp } = req.body;

  if (!req.session.otp || !req.session.signupData) {
    return res.redirect("/signup");
  }

  if (Date.now() > req.session.otpExpires) {
    return res.render("verifyOtp", {
      email: req.session.signupData.email,
      error: "OTP expired. Please signup again.",
    });
  }

  if (otp !== req.session.otp) {
    return res.render("verifyOtp", {
      email: req.session.signupData.email,
      error: "Invalid OTP",
    });
  }

  await User.create(req.session.signupData);

  req.session.otp = null;
  req.session.otpExpires = null;
  req.session.signupData = null;

  return res.render("signin", {
    success: "Account verified successfully. Please sign in.",
  });
});
router.post("/signin", async (req,res)=>{
  const {email,password} = req.body;
  try{
    const token = await User.matchPassword(email,password);
    return res.cookie('token',token).redirect("/");
  }catch(error){
     return res.render("signin",{
      error:"Incorrect Email or Password"
     });
  }
});

module.exports = router;