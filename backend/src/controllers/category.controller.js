import Category from "../models/Category.js";


export const createCategory = async (req, res) => {
    try {
        const {name} = req.body;
        if(!name){
            return res.status(400).json({
                status:false,
                message:"name is required"
            })
        }

        await Category.create({name});

        return res.status(200).json({
            status:true,
            message:"Category created Successfully"
        })
    } catch (error) {
        console.log("Error in createCategoryController", error);
        return res.status(500).json({
            status:false,
            message:"Internal server error"
        })
    }
}

export const getAllCategories = async (req, res) => {
    try {
        const categories = await Category.find();
         return res.status(200).json({
            status:true,
            message:"Category Fetchded Successfully",
            categories
        })
    } catch (error) {
         console.log("Error in getAllCategories", error);
        return res.status(500).json({
            status:false,
            message:"Internal server error"
        })
    }
}