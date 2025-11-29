import asyncHandler from 'express-async-handler';
import { body, validationResult } from 'express-validator';
import Product from '../models/Product.js';
import cloudinary from '../config/cloudinary.js';
import multer from 'multer';

// Multer configuration for memory storage
const storage = multer.memoryStorage();
const upload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Not an image! Please upload only images.'), false);
    }
  },
});

// Upload multiple images middleware
export const uploadImages = upload.array('images', 10);

// Helper function to upload image to Cloudinary
const uploadToCloudinary = async (buffer, filename) => {
  return new Promise((resolve, reject) => {
    cloudinary.uploader.upload_stream(
      {
        folder: 'products',
        public_id: `product_${Date.now()}_${filename}`,
        transformation: [
          { width: 800, height: 800, crop: 'limit' },
          { quality: 'auto', fetch_format: 'auto' }
        ]
      },
      (error, result) => {
        if (error) reject(error);
        else resolve(result);
      }
    ).end(buffer);
  });
};

// @desc    Get all products for admin
// @route   GET /api/admin/products
// @access  Private/Admin
const getAdminProducts = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const skip = (page - 1) * limit;

  const filter = {};

  // Search filter
  if (req.query.search) {
    filter.$text = { $search: req.query.search };
  }

  // Category filter
  if (req.query.category && req.query.category !== 'All') {
    filter.category = req.query.category;
  }

  // Status filter
  if (req.query.status) {
    filter.isActive = req.query.status === 'active';
  }

  const products = await Product.find(filter)
    .sort({ createdAt: -1 })
    .limit(limit)
    .skip(skip)
    .populate('createdBy updatedBy', 'name')
    .select('-reviews');

  const totalProducts = await Product.countDocuments(filter);
  const totalPages = Math.ceil(totalProducts / limit);

  // Get summary statistics
  const stats = await Product.aggregate([
    {
      $group: {
        _id: null,
        totalProducts: { $sum: 1 },
        activeProducts: { $sum: { $cond: ['$isActive', 1, 0] } },
        inactiveProducts: { $sum: { $cond: ['$isActive', 0, 1] } },
        totalStock: { $sum: '$stock' },
        averagePrice: { $avg: '$price' }
      }
    }
  ]);

  res.status(200).json({
    success: true,
    products,
    pagination: {
      currentPage: page,
      totalPages,
      totalProducts,
      hasNext: page < totalPages,
      hasPrev: page > 1
    },
    stats: stats[0] || {
      totalProducts: 0,
      activeProducts: 0,
      inactiveProducts: 0,
      totalStock: 0,
      averagePrice: 0
    }
  });
});

// @desc    Create product
// @route   POST /api/admin/products
// @access  Private/Admin
const createProduct = asyncHandler(async (req, res) => {
  // Validation rules
  await body('title')
    .isLength({ min: 3, max: 200 })
    .withMessage('Product title must be between 3 and 200 characters')
    .run(req);

  await body('description')
    .isLength({ min: 10, max: 2000 })
    .withMessage('Product description must be between 10 and 2000 characters')
    .run(req);

  await body('price')
    .isFloat({ min: 0.01 })
    .withMessage('Price must be greater than 0')
    .run(req);

  await body('stock')
    .isInt({ min: 0 })
    .withMessage('Stock must be a non-negative integer')
    .run(req);

  await body('category')
    .notEmpty()
    .withMessage('Please select a category')
    .run(req);

  await body('brand')
    .isLength({ min: 1, max: 100 })
    .withMessage('Brand name must be between 1 and 100 characters')
    .run(req);

  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array()
    });
  }

  try {
    const {
      title,
      description,
      price,
      discountPrice,
      category,
      stock,
      brand,
      tags,
      features,
      specifications,
      isFeatured
    } = req.body;

    // Upload images to Cloudinary
    const images = [];
    if (req.files && req.files.length > 0) {
      for (const file of req.files) {
        const result = await uploadToCloudinary(file.buffer, file.originalname);
        images.push({
          public_id: result.public_id,
          url: result.secure_url,
          alt: title
        });
      }
    }

    const productData = {
      title,
      description,
      price: Number(price),
      discountPrice: discountPrice ? Number(discountPrice) : undefined,
      category,
      stock: Number(stock),
      brand,
      images,
      tags: tags ? (Array.isArray(tags) ? tags : tags.split(',').map(tag => tag.trim())) : [],
      features: features ? (Array.isArray(features) ? features : features.split(',').map(feature => feature.trim())) : [],
      specifications: specifications ? JSON.parse(specifications) : [],
      isFeatured: isFeatured === 'true' || isFeatured === true,
      createdBy: req.user._id
    };

    const product = await Product.create(productData);

    res.status(201).json({
      success: true,
      message: 'Product created successfully',
      product
    });
  } catch (error) {
    // Clean up uploaded images if product creation fails
    if (req.cloudinaryImages) {
      req.cloudinaryImages.forEach(async (image) => {
        await cloudinary.uploader.destroy(image.public_id);
      });
    }
    
    res.status(500).json({
      success: false,
      message: 'Error creating product',
      error: error.message
    });
  }
});

// @desc    Update product
// @route   PUT /api/admin/products/:id
// @access  Private/Admin
const updateProduct = asyncHandler(async (req, res) => {
  const productId = req.params.id;

  // Validation rules (similar to create)
  if (req.body.title) {
    await body('title')
      .isLength({ min: 3, max: 200 })
      .withMessage('Product title must be between 3 and 200 characters')
      .run(req);
  }

  if (req.body.description) {
    await body('description')
      .isLength({ min: 10, max: 2000 })
      .withMessage('Product description must be between 10 and 2000 characters')
      .run(req);
  }

  if (req.body.price) {
    await body('price')
      .isFloat({ min: 0.01 })
      .withMessage('Price must be greater than 0')
      .run(req);
  }

  if (req.body.stock !== undefined) {
    await body('stock')
      .isInt({ min: 0 })
      .withMessage('Stock must be a non-negative integer')
      .run(req);
  }

  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array()
    });
  }

  try {
    const product = await Product.findById(productId);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    // Handle image updates
    let updatedImages = [...product.images];

    // If new images are uploaded
    if (req.files && req.files.length > 0) {
      const newImages = [];
      for (const file of req.files) {
        const result = await uploadToCloudinary(file.buffer, file.originalname);
        newImages.push({
          public_id: result.public_id,
          url: result.secure_url,
          alt: req.body.title || product.title
        });
      }
      
      // If replaceImages is true, replace all images
      if (req.body.replaceImages === 'true') {
        // Delete old images from Cloudinary
        for (const image of product.images) {
          await cloudinary.uploader.destroy(image.public_id);
        }
        updatedImages = newImages;
      } else {
        // Add to existing images
        updatedImages = [...updatedImages, ...newImages];
      }
    }

    // Handle image deletion
    if (req.body.deleteImages) {
      const imageIdsToDelete = Array.isArray(req.body.deleteImages) 
        ? req.body.deleteImages 
        : req.body.deleteImages.split(',');
      
      for (const imageId of imageIdsToDelete) {
        const imageToDelete = updatedImages.find(img => img.public_id === imageId);
        if (imageToDelete) {
          await cloudinary.uploader.destroy(imageId);
          updatedImages = updatedImages.filter(img => img.public_id !== imageId);
        }
      }
    }

    // Prepare update data
    const updateData = {
      ...req.body,
      images: updatedImages,
      updatedBy: req.user._id
    };

    // Convert string numbers to actual numbers
    if (updateData.price) updateData.price = Number(updateData.price);
    if (updateData.discountPrice) updateData.discountPrice = Number(updateData.discountPrice);
    if (updateData.stock !== undefined) updateData.stock = Number(updateData.stock);
    if (updateData.isFeatured !== undefined) updateData.isFeatured = updateData.isFeatured === 'true' || updateData.isFeatured === true;

    // Handle arrays
    if (updateData.tags && typeof updateData.tags === 'string') {
      updateData.tags = updateData.tags.split(',').map(tag => tag.trim());
    }
    if (updateData.features && typeof updateData.features === 'string') {
      updateData.features = updateData.features.split(',').map(feature => feature.trim());
    }
    if (updateData.specifications && typeof updateData.specifications === 'string') {
      updateData.specifications = JSON.parse(updateData.specifications);
    }

    const updatedProduct = await Product.findByIdAndUpdate(
      productId,
      updateData,
      { new: true, runValidators: true }
    );

    res.status(200).json({
      success: true,
      message: 'Product updated successfully',
      product: updatedProduct
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error updating product',
      error: error.message
    });
  }
});

// @desc    Delete product
// @route   DELETE /api/admin/products/:id
// @access  Private/Admin
const deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);

  if (!product) {
    return res.status(404).json({
      success: false,
      message: 'Product not found'
    });
  }

  try {
    // Delete images from Cloudinary
    for (const image of product.images) {
      await cloudinary.uploader.destroy(image.public_id);
    }

    await Product.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Product deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error deleting product',
      error: error.message
    });
  }
});

// @desc    Toggle product status (active/inactive)
// @route   PATCH /api/admin/products/:id/toggle-status
// @access  Private/Admin
const toggleProductStatus = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);

  if (!product) {
    return res.status(404).json({
      success: false,
      message: 'Product not found'
    });
  }

  product.isActive = !product.isActive;
  product.updatedBy = req.user._id;
  await product.save();

  res.status(200).json({
    success: true,
    message: `Product ${product.isActive ? 'activated' : 'deactivated'} successfully`,
    product
  });
});

// @desc    Get product analytics
// @route   GET /api/admin/products/analytics
// @access  Private/Admin
const getProductAnalytics = asyncHandler(async (req, res) => {
  const analytics = await Product.aggregate([
    {
      $facet: {
        categoryStats: [
          { $group: { _id: '$category', count: { $sum: 1 }, totalStock: { $sum: '$stock' } } },
          { $sort: { count: -1 } }
        ],
        brandStats: [
          { $group: { _id: '$brand', count: { $sum: 1 }, avgRating: { $avg: '$ratings' } } },
          { $sort: { count: -1 } },
          { $limit: 10 }
        ],
        priceStats: [
          {
            $group: {
              _id: null,
              avgPrice: { $avg: '$price' },
              minPrice: { $min: '$price' },
              maxPrice: { $max: '$price' },
              totalValue: { $sum: { $multiply: ['$price', '$stock'] } }
            }
          }
        ],
        stockStats: [
          {
            $group: {
              _id: null,
              totalStock: { $sum: '$stock' },
              lowStock: { $sum: { $cond: [{ $lt: ['$stock', 10] }, 1, 0] } },
              outOfStock: { $sum: { $cond: [{ $eq: ['$stock', 0] }, 1, 0] } }
            }
          }
        ]
      }
    }
  ]);

  res.status(200).json({
    success: true,
    analytics: analytics[0]
  });
});

export {
  getAdminProducts,
  createProduct,
  updateProduct,
  deleteProduct,
  toggleProductStatus,
  getProductAnalytics
};