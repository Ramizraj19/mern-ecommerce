import asyncHandler from 'express-async-handler';
import { body, validationResult } from 'express-validator';
import User from '../models/User.js';
import sendEmail from '../utils/sendEmail.js';

// Send JWT Token in Cookie
const sendTokenResponse = (user, statusCode, res) => {
  // Create token
  const token = user.getJWTToken();

  const options = {
    expires: new Date(
      Date.now() + process.env.COOKIE_EXPIRE * 24 * 60 * 60 * 1000
    ),
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production', // Use secure cookies in production
    sameSite: 'lax'
  };

  res.status(statusCode)
    .cookie('token', token, options)
    .json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        avatar: user.avatar,
        addresses: user.addresses,
        phoneNumber: user.phoneNumber,
        isEmailVerified: user.isEmailVerified
      }
    });
};

// @desc    Register user
// @route   POST /api/auth/register
// @access  Public
const registerUser = asyncHandler(async (req, res) => {
  // Validation rules
  await body('name')
    .isLength({ min: 2, max: 50 })
    .withMessage('Name must be between 2 and 50 characters')
    .run(req);

  await body('email')
    .isEmail()
    .withMessage('Please provide a valid email')
    .normalizeEmail()
    .run(req);

  await body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters')
    .run(req);

  // Check validation errors
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array()
    });
  }

  const { name, email, password } = req.body;

  // Check if user already exists
  const existingUser = await User.findOne({ email });
  if (existingUser) {
    return res.status(400).json({
      success: false,
      message: 'User already exists with this email'
    });
  }

  // Create user
  const user = await User.create({
    name,
    email,
    password
  });

  // Send welcome email (optional)
  try {
    const message = `
      <h1>Welcome to MERN Store!</h1>
      <p>Hi ${user.name},</p>
      <p>Thank you for joining our e-commerce platform. Start exploring our amazing products!</p>
      <p>Best regards,<br/>MERN Store Team</p>
    `;

    await sendEmail({
      email: user.email,
      subject: 'Welcome to MERN Store',
      message
    });
  } catch (error) {
    console.log('Error sending welcome email:', error);
  }

  sendTokenResponse(user, 201, res);
});

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
const loginUser = asyncHandler(async (req, res) => {
  // Validation rules
  await body('email')
    .isEmail()
    .withMessage('Please provide a valid email')
    .normalizeEmail()
    .run(req);

  await body('password')
    .notEmpty()
    .withMessage('Please provide a password')
    .run(req);

  // Check validation errors
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array()
    });
  }

  const { email, password } = req.body;

  // Check for user and include password
  const user = await User.findOne({ email }).select('+password');

  if (!user) {
    return res.status(401).json({
      success: false,
      message: 'Invalid credentials'
    });
  }

  // Check if password matches
  const isMatch = await user.comparePassword(password);

  if (!isMatch) {
    return res.status(401).json({
      success: false,
      message: 'Invalid credentials'
    });
  }

  sendTokenResponse(user, 200, res);
});

// @desc    Logout user / clear cookie
// @route   POST /api/auth/logout
// @access  Private
const logoutUser = asyncHandler(async (req, res) => {
  res.cookie('token', 'none', {
    expires: new Date(Date.now() + 10 * 1000),
    httpOnly: true
  });

  res.status(200).json({
    success: true,
    message: 'User logged out successfully'
  });
});

// @desc    Get current logged in user
// @route   GET /api/auth/profile
// @access  Private
const getProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.id);

  res.status(200).json({
    success: true,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      avatar: user.avatar,
      addresses: user.addresses,
      phoneNumber: user.phoneNumber,
      isEmailVerified: user.isEmailVerified,
      createdAt: user.createdAt
    }
  });
});

// @desc    Update user profile
// @route   PUT /api/auth/profile-update
// @access  Private
const updateProfile = asyncHandler(async (req, res) => {
  // Validation rules
  if (req.body.name) {
    await body('name')
      .isLength({ min: 2, max: 50 })
      .withMessage('Name must be between 2 and 50 characters')
      .run(req);
  }

  if (req.body.email) {
    await body('email')
      .isEmail()
      .withMessage('Please provide a valid email')
      .normalizeEmail()
      .run(req);
  }

  if (req.body.phoneNumber) {
    await body('phoneNumber')
      .isMobilePhone()
      .withMessage('Please provide a valid phone number')
      .run(req);
  }

  // Check validation errors
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array()
    });
  }

  const fieldsToUpdate = {
    name: req.body.name,
    phoneNumber: req.body.phoneNumber
  };

  // Check if email is being updated
  if (req.body.email && req.body.email !== req.user.email) {
    // Check if email already exists
    const existingUser = await User.findOne({ email: req.body.email });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'Email already exists'
      });
    }
    fieldsToUpdate.email = req.body.email;
    fieldsToUpdate.isEmailVerified = false; // Require re-verification
  }

  // Remove undefined fields
  Object.keys(fieldsToUpdate).forEach(key => {
    if (fieldsToUpdate[key] === undefined) {
      delete fieldsToUpdate[key];
    }
  });

  const user = await User.findByIdAndUpdate(
    req.user.id,
    fieldsToUpdate,
    {
      new: true,
      runValidators: true
    }
  );

  res.status(200).json({
    success: true,
    message: 'Profile updated successfully',
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      avatar: user.avatar,
      addresses: user.addresses,
      phoneNumber: user.phoneNumber,
      phone: user.phone,
      dateOfBirth: user.dateOfBirth,
      gender: user.gender,
      preferences: user.preferences,
      isEmailVerified: user.isEmailVerified
    }
  });
});

// @desc    Update user password
// @route   PUT /api/auth/password
// @access  Private
const updatePassword = asyncHandler(async (req, res) => {
  // Validation rules
  await body('currentPassword')
    .notEmpty()
    .withMessage('Please provide your current password')
    .run(req);

  await body('newPassword')
    .isLength({ min: 6 })
    .withMessage('New password must be at least 6 characters')
    .run(req);

  // Check validation errors
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array()
    });
  }

  const { currentPassword, newPassword } = req.body;

  // Get user with password
  const user = await User.findById(req.user.id).select('+password');

  // Check current password
  const isMatch = await user.comparePassword(currentPassword);

  if (!isMatch) {
    return res.status(400).json({
      success: false,
      message: 'Current password is incorrect'
    });
  }

  // Update password
  user.password = newPassword;
  await user.save();

  res.status(200).json({
    success: true,
    message: 'Password updated successfully'
  });
});

// @desc    Add address to user profile
// @route   POST /api/auth/address
// @access  Private
const addAddress = asyncHandler(async (req, res) => {
  const { address, city, state, country, pinCode, phoneNo, isDefault } = req.body;

  // Validation
  if (!address || !city || !state || !country || !pinCode || !phoneNo) {
    return res.status(400).json({
      success: false,
      message: 'Please provide all address fields'
    });
  }

  const user = await User.findById(req.user.id);

  // If this is set as default, unset all other defaults
  if (isDefault) {
    user.addresses.forEach(addr => {
      addr.isDefault = false;
    });
  }

  user.addresses.push({
    address,
    city,
    state,
    country,
    pinCode,
    phoneNo,
    isDefault: isDefault || user.addresses.length === 0 // First address is default
  });

  await user.save();

  res.status(201).json({
    success: true,
    message: 'Address added successfully',
    addresses: user.addresses
  });
});

// @desc    Update address
// @route   PUT /api/auth/address/:addressId
// @access  Private
const updateAddress = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.id);
  const address = user.addresses.id(req.params.addressId);

  if (!address) {
    return res.status(404).json({
      success: false,
      message: 'Address not found'
    });
  }

  // Update address fields
  Object.keys(req.body).forEach(key => {
    if (req.body[key] !== undefined) {
      address[key] = req.body[key];
    }
  });

  // If setting as default, unset all other defaults
  if (req.body.isDefault) {
    user.addresses.forEach(addr => {
      if (addr._id.toString() !== req.params.addressId) {
        addr.isDefault = false;
      }
    });
  }

  await user.save();

  res.status(200).json({
    success: true,
    message: 'Address updated successfully',
    addresses: user.addresses
  });
});

// @desc    Delete address
// @route   DELETE /api/auth/address/:addressId
// @access  Private
const deleteAddress = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.id);
  const address = user.addresses.id(req.params.addressId);

  if (!address) {
    return res.status(404).json({
      success: false,
      message: 'Address not found'
    });
  }

  // Remove the address
  user.addresses.pull({ _id: req.params.addressId });

  // If deleted address was default and there are other addresses, make the first one default
  if (address.isDefault && user.addresses.length > 0) {
    user.addresses[0].isDefault = true;
  }

  await user.save();

  res.status(200).json({
    success: true,
    message: 'Address deleted successfully',
    addresses: user.addresses
  });
});

export {
  registerUser,
  loginUser,
  logoutUser,
  getProfile,
  updateProfile,
  updatePassword,
  addAddress,
  updateAddress,
  deleteAddress
};