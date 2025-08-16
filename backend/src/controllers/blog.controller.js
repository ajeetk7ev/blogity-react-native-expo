import Blog from "../models/Blog.js";
import User from "../models/User.js";
import uploadImageToCloudinary from "../utils/imageUploader.js";



export const createBlog = async (req, res) => {
  try {
    const { title, content, readTime, category } = req.body;
    const author = req.user._id;

    if (!title || !content) {
      return res.status(400).json({
        success: false,
        message: "Title and description are required",
      });
    }

    let imageUrl = "";
    if (req.files && req.files.image) {
      const file = req.files.image;
      const uploadResponse = await uploadImageToCloudinary(file, "blog_images", 800, "auto");
      imageUrl = uploadResponse.secure_url;
    }

    const blog = await Blog.create({
      title,
      content,
      image: imageUrl,
      readTime: readTime || 1,
      category: category || null,
      author
    });


    await User.findByIdAndUpdate(
      author,
      { $push: { blogs: blog._id } },
      { new: true }
    );

    // Populate author details without password
    await blog.populate({ path: "author", select: "-password" });
    await blog.populate('category')

    res.status(200).json({ success: true, message: "Blog Created Successfully", blog });
  } catch (error) {
    console.error("Error creating blog:", error);
    res.status(500).json({ success: false, message: "Internal server error" });
  }
};

// Update a blog post
export const updateBlog = async (req, res) => {
  try {
    const blogId = req.params.id;
    const { title, content } = req.body;

    // Find blog to update
    const blog = await Blog.findById(blogId);

    if (!blog) {
      return res.status(404).json({ success: false, message: "Blog not found" });
    }

    // Check ownership
    if (blog.author?._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: "Unauthorized" });
    }

    // Update fields if provided
    if (title !== undefined) blog.title = title;
    if (content !== undefined) blog.content = content;

    await blog.save();

    res.status(200).json({ success: true, message: "Blog updated Successfully" });
  } catch (error) {
    console.error("Error updating blog:", error);
    res.status(500).json({ success: false, message: "Internal server error" });
  }
};

// Delete a blog post
export const deleteBlog = async (req, res) => {
  try {
    const blogId = req.params.id;

    const blog = await Blog.findById(blogId);

    if (!blog) {
      return res.status(404).json({ success: false, message: "Blog not found" });
    }

    // Check ownership
     const userId = req.user._id;
     console.log("User id ", userId);
     console.log("Author id ",blog.author._id);
    if (blog.author._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: "Unauthorized" });
    }

   await Blog.findByIdAndDelete(blogId);

    // Remove blog reference from user's blogs array
    await User.findByIdAndUpdate(
      req.user._id,
      { $pull: { blogs: blog._id } },
      { new: true }
    );

   return  res.status(200).json({ success: true, message: "Blog deleted successfully" });
  } catch (error) {
    console.error("Error deleting blog:", error);
    return res.status(500).json({ success: false, message: "Internal server error" });
  }
};


// Get all blogs (with optional pagination and author/category population)
export const getAllBlogs = async (req, res) => {
  try {
    const blogs = await Blog.find()
      .populate({ path: "author", select: "-password", select:"-blogs" })
      .populate('category')
      .sort({ createdAt: -1 }); // latest first

    res.status(200).json({ success: true, messsage:"Blogs Fetched Successfully", blogs });
  } catch (error) {
    console.error("Error fetching blogs:", error);
    res.status(500).json({ success: false, message: "Internal server error" });
  }
};
