import User from "../models/User.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

export const signup = async (req, res) => {
  try {
    const { firstname, lastname, email, password } = req.body;
    console.log("SIGNUP DATA ",req.body);

    // Validate required fields
    if (!firstname || !lastname || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "First name, last name, email, and password are required",
      });
    }

    if(password.length < 6){
       return res.status(400).json({
        success: false,
        message: "Password must be atleast 6 characters",
      });
    }

    // Combine firstname and lastname
    const name = `${firstname.trim()} ${lastname.trim()}`;

    // Check if email already registered
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "Email already registered",
      });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12);

    // Create avatar URL from ui-avatars.com
    const formattedName = encodeURIComponent(name.replace(/\s+/g, "+"));
    const avatar = `https://ui-avatars.com/api/?name=${formattedName}`;
    const defaultBio = "This user hasn’t added a bio yet.";

    // Create new user
    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      profile:avatar,
      bio:defaultBio,
    });

    // Return success response
    return res.status(200).json({
      success: true,
      message: "User registered successfully",
    });
  } catch (error) {
    console.log("Error in signupController ", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};


export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validation
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required",
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 6 characters",
      });
    }

    // Find user with password included for comparison
    const user = await User.findOne({ email })
      .populate("blogs")
      .select("+password"); // explicitly include password

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    // Compare passwords
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    // Create token
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
      expiresIn: "7d",
    });

     // Remove password before sending response
    // const userWithoutPassword = user.toObject();
    // delete userWithoutPassword.password;

    const returnUser = {
      id:user._id,
      name:user.name,
      email:user.email,
      bio:user.bio,
      profile:user.profile
    }

    return res.status(200).json({
      success: true,
      message: "Logged in successfully",
      token,
      user: returnUser,
    });
  } catch (error) {
    console.error("Error in login controller", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

