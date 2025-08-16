import User from "../models/User.js";
import bcrypt from 'bcryptjs';
import uploadImageToCloudinary from "../utils/imageUploader.js";

export const updateProfile = async (req, res) => {
    try {
        const { name, email, bio, password } = req.body;

        console.log("PRINTING USER PROFILE DATA", req.body);

        // Validate required fields
        if (!name || !email || !bio || !password) {
            return res.status(400).json({
                success: false,
                message: "name, email, bio and password are required"
            });
        }

        const user = await User.findById(req.user._id);
        console.log("PRINTING USER IN CONTROLLER", user);


        //Match password
        const isPassswordMatch = await bcrypt.compare(password, user.password);

        if (!isPassswordMatch) {
            return res.status(400).json({
                success: false,
                message: "Password does not match"
            });
        }

        let profileUrl;
        console.log("hi i am here in profile");

        // Handle profile image upload if provided
        if (req.files && req.files.profile) {
            const file = req.files.profile;
            const uploadResponse = await uploadImageToCloudinary(
                file,
                "user_images",
                800,
                "auto"
            );
            profileUrl = uploadResponse.secure_url;
        }

        // Update user in database
        const updatedUser = await User.findByIdAndUpdate(
            user._id,
            {
                name,
                email,
                bio,
                ...(profileUrl && { profile: profileUrl })
            },
            { new: true }
        ).select("-password");

        if (!updatedUser) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        const returnUser = {
            id: updatedUser._id,
            name: updatedUser.name,
            email: updatedUser.email,
            bio: updatedUser.bio,
            profile: updatedUser.profile
        }

        return res.status(200).json({
            success: true,
            message: "Profile updated successfully",
            user: returnUser
        });

    } catch (error) {
        console.error("Error updating profile:", error);
        return res.status(500).json({
            success: false,
            message: "Internal server error",
            error: error.message
        });
    }
};
