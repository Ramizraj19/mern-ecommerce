<<<<<<< HEAD
# MERN Stack E-Commerce Website

A complete, production-ready e-commerce website built with the MERN stack (MongoDB, Express.js, React, Node.js) featuring modern UI/UX, secure authentication, and comprehensive e-commerce functionality.

## 🚀 Features

### Frontend Features
- ⚡ **React 18** with Vite for fast development
- 🎨 **Tailwind CSS** for modern, responsive UI
- 🔄 **Redux Toolkit** for state management
- 🛣️ **React Router** for navigation
- 📱 **Responsive Design** - Mobile-first approach
- 🔐 **Secure Authentication** with JWT
- 🛒 **Shopping Cart** with local storage persistence
- 📧 **Toast Notifications** for user feedback
- 🎯 **React Hook Form** for form validation

### Backend Features
- 🚀 **Node.js & Express** RESTful API
- 🗄️ **MongoDB** with Mongoose ODM
- 🔒 **JWT Authentication** with refresh tokens
- 📧 **Email Integration** with Nodemailer
- ☁️ **Cloudinary Integration** for image uploads
- 🛡️ **Security Middleware** (CORS, Helmet, etc.)
- 📝 **Input Validation** with express-validator
- 🏗️ **Clean Architecture** with MVC pattern

### E-Commerce Features
- 🛍️ **Product Catalog** with categories and search
- 🛒 **Shopping Cart** functionality
- 💳 **Secure Checkout** process
- 📦 **Order Management** system
- 👤 **User Profiles** and order history
- ⭐ **Product Reviews** and ratings
- 🔐 **Admin Panel** for management
- 📊 **Dashboard Analytics**
- 📱 **Mobile Optimized**

## 📁 Project Structure

```
mern-ecommerce/
├── server/                 # Backend API
│   ├── config/            # Database and service configurations
│   │   ├── db.js         # MongoDB connection
│   │   └── cloudinary.js # Cloudinary setup
│   ├── controllers/       # Route controllers
│   ├── middleware/        # Custom middleware
│   │   └── errorMiddleware.js
│   ├── models/           # Mongoose models
│   ├── routes/           # API routes
│   ├── utils/            # Utility functions
│   │   └── sendEmail.js  # Email service
│   ├── .env             # Environment variables
│   ├── server.js        # Express server setup
│   └── package.json     # Backend dependencies
│
├── client/               # Frontend React app
│   ├── public/          # Static assets
│   ├── src/
│   │   ├── components/   # Reusable components
│   │   │   └── layout/  # Layout components
│   │   ├── pages/       # Page components
│   │   │   ├── auth/    # Authentication pages
│   │   │   ├── user/    # User pages
│   │   │   └── admin/   # Admin pages
│   │   ├── redux/       # State management
│   │   │   └── slices/  # Redux slices
│   │   ├── hooks/       # Custom React hooks
│   │   ├── utils/       # Utility functions
│   │   │   └── api.js   # API client setup
│   │   ├── App.jsx      # Main app component
│   │   ├── main.jsx     # App entry point
│   │   └── index.css    # Global styles
│   ├── index.html       # HTML template
│   ├── vite.config.js   # Vite configuration
│   ├── tailwind.config.js # Tailwind CSS config
│   └── package.json     # Frontend dependencies
│
└── README.md            # Project documentation
```

## 🛠️ Tech Stack

### Frontend
- **React 18** - UI library
- **Vite** - Build tool and dev server
- **Redux Toolkit** - State management
- **React Router DOM** - Client-side routing
- **Tailwind CSS** - Utility-first CSS framework
- **Axios** - HTTP client
- **React Hook Form** - Form handling
- **React Hot Toast** - Toast notifications
- **React Icons** - Icon library

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - NoSQL database
- **Mongoose** - ODM for MongoDB
- **JWT** - Authentication tokens
- **bcryptjs** - Password hashing
- **Cloudinary** - Image storage service
- **Nodemailer** - Email service
- **Morgan** - HTTP request logger
- **CORS** - Cross-origin resource sharing
- **Dotenv** - Environment variables

## 🚀 Getting Started

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (local or Atlas)
- npm or yarn package manager

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd mern-ecommerce
   ```

2. **Install Backend Dependencies**
   ```bash
   cd server
   npm install
   ```

3. **Install Frontend Dependencies**
   ```bash
   cd ../client
   npm install
   ```

4. **Environment Setup**
   
   Create `.env` file in the server directory:
   ```env
   NODE_ENV=development
   PORT=5000
   MONGO_URI=mongodb://localhost:27017/mern-ecommerce
   JWT_SECRET=your_jwt_secret_key_here
   JWT_EXPIRE=30d
   COOKIE_EXPIRE=7
   
   # Cloudinary Configuration
   CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
   CLOUDINARY_API_KEY=your_cloudinary_api_key
   CLOUDINARY_API_SECRET=your_cloudinary_api_secret
   
   # Email Configuration
   SMTP_HOST=smtp.gmail.com
   SMTP_PORT=587
   SMTP_EMAIL=your_email@gmail.com
   SMTP_PASSWORD=your_app_password
   
   FRONTEND_URL=http://localhost:3000
   ```

5. **Start Development Servers**
   
   Backend (from server directory):
   ```bash
   npm run dev
   ```
   
   Frontend (from client directory):
   ```bash
   npm run dev
   ```

6. **Access the Application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:5000

## 📋 Available Scripts

### Backend Scripts
- `npm start` - Start production server
- `npm run dev` - Start development server with nodemon

### Frontend Scripts
- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build

## 🔧 Configuration

### Database Setup
1. Install MongoDB locally or use MongoDB Atlas
2. Update `MONGO_URI` in `.env` file

### Email Setup (Gmail)
1. Enable 2-factor authentication on Gmail
2. Generate an app-specific password
3. Update email configuration in `.env`

### Cloudinary Setup
1. Create a Cloudinary account
2. Get your cloud name, API key, and API secret
3. Update Cloudinary configuration in `.env`

## 🌟 Key Features Implementation

### Authentication System
- JWT-based authentication with refresh tokens
- Password hashing with bcryptjs
- Protected routes for users and admins
- Email verification system

### Product Management
- CRUD operations for products
- Image upload with Cloudinary
- Category-based organization
- Search and filter functionality

### Shopping Cart
- Add/remove products
- Quantity management
- Local storage persistence
- Real-time cart updates

### Order Processing
- Secure checkout process
- Order status tracking
- Email notifications
- Payment integration ready

### Admin Panel
- Dashboard with analytics
- Product management
- Order management
- User management

## 🔐 Security Features

- JWT token authentication
- Password hashing
- Input validation and sanitization
- CORS configuration
- Rate limiting (ready for implementation)
- SQL injection protection
- XSS protection

## 📱 Responsive Design

- Mobile-first approach
- Tailwind CSS responsive utilities
- Touch-friendly interface
- Progressive Web App ready

## 🚀 Deployment Ready

### Frontend Deployment (Vercel/Netlify)
1. Build the project: `npm run build`
2. Deploy the `dist` folder

### Backend Deployment (Heroku/Railway)
1. Set environment variables
2. Deploy from the server directory

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 👨‍💻 Author

Built with ❤️ using the MERN stack

## 🆘 Support

For support, email support@mernstore.com or join our community Discord.

---

**Happy Coding! 🎉**#   m e r n - e c o m m e r c e .  
 
=======
# mern-ecommerce
MERN Stack E-commerce App
>>>>>>> 7b51b04d088b79136fe4efa4cd005a520fb96955
