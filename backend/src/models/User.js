import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
      minlength: [2, "Name must be at least 2 characters long"],
    },

    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      match: [/\S+@\S+\.\S+/, "Please enter a valid email"],
    },

    password: {
      type: String,
      required: [true, "Password is required"],
    },

    bio: {
      type: String,
      maxlength: [200, "Bio cannot exceed 200 characters"],
      default: "",
    },

    profile: {
      type: String, 
      default: "",
    },

    blogs:[{
        type:mongoose.Schema.Types.ObjectId,
        ref:'Blog'
    }]
  },
  { timestamps: true }
);

export default mongoose.model("User", userSchema);
