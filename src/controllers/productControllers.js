// addproduct   -  admin
// getallproducts
// getproductbyid
// updateproduct - admin
// deleteproduct - admin


import fs from "fs";
import {cloudinary} from "../config/cloudinary.js";
import {Product} from "../models/Product.js";
import {asyncHandler} from "../utils/asyncHandler.js";
import {ApiResponse} from "../utils/ApiResponse.js";

export const addProduct = asyncHandler(async (req, res) => {
  const {
    name,
    brand,
    price,
    description,
    category,
    stock,
    specifications,
    
  } = req.body;
 console.log(req.body)
const imageUrls = [];

if (req.files && req.files.length > 0) {
  for (let file of req.files) {

    const result = await cloudinary.uploader.upload(file.path, {
      folder: "products"
    });

    imageUrls.push(result.secure_url);
  }
}

  const product = await Product.create({
    name,
    brand,
    price,
    description,
    category,
    stock,
    specifications,
    image: imageUrls,
  });

  return res.status(201).json(
    new ApiResponse(201, product, "Product added successfully")
  );
});

const getAllProducts = asyncHandler(async (req, res) => {

    const products = await Product.find();

    return res.status(200).json(
        new ApiResponse(200, products, "Products fetched successfully")
    );
});


// get product by id
 const getProductById = asyncHandler(async (req, res) => {

    const product = await Product.findById(req.params.id);

    if (!product) {
        throw new ApiError(404, "Product not found");
    }

    return res.status(200).json(
        new ApiResponse(200, product, "Product fetched successfully")
    );
});


// update product (admin)
 const updateProduct = asyncHandler(async (req, res) => {

    const product = await Product.findById(req.params.id);

    if (!product) {
        throw new ApiError(404, "Product not found");
    }

    const updatedProduct = await Product.findByIdAndUpdate(
        req.params.id,
        req.body,
        { new: true }
    );

    return res.status(200).json(
        new ApiResponse(200, updatedProduct, "Product updated successfully")
    );
});


// delete product (admin)
 const deleteProduct = asyncHandler(async (req, res) => {

    const product = await Product.findById(req.params.id);

    if (!product) {
        throw new ApiError(404, "Product not found");
    }

    await product.deleteOne();

    return res.status(200).json(
        new ApiResponse(200, {}, "Product deleted successfully")
    );
});

export {getAllProducts,getProductById,updateProduct,deleteProduct}