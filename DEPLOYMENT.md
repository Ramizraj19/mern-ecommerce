# 🚀 MERN E-commerce Deployment Guide

## Overview
Complete deployment guide for the MERN E-commerce application with optimization features including code splitting, lazy loading, logging, rate limiting, image optimization, and SEO setup.

## 📋 Prerequisites

- Node.js 18+ installed
- MongoDB Atlas account
- Cloudinary account (for image storage)
- Stripe account (for payments)
- Gmail account (for email services)

## 🎯 Architecture

```
Frontend (React + Vite) → Vercel/Netlify
Backend (Node.js + Express) → Render/Railway
Database → MongoDB Atlas
Images → Cloudinary
```

## 🔧 Environment Variables

### Frontend (.env)
```bash
VITE_API_URL=https://your-api-domain.com
VITE_STRIPE_PUBLISHABLE_KEY=pk_test_...
VITE_CLOUDINARY_CLOUD_NAME=your-cloud-name
VITE_GOOGLE_ANALYTICS_ID=G-XXXXXXXXXX
```

### Backend (.env)
```bash
# Server Configuration
NODE_ENV=production
PORT=5000

# Database
MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/ecommerce?retryWrites=true&w=majority

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key
JWT_EXPIRE=30d
COOKIE_EXPIRE=7

# Session Secret
SESSION_SECRET=your-session-secret-key

# Cloudinary Configuration
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret

# Email Configuration
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_EMAIL=your-email@gmail.com
SMTP_PASSWORD=your-app-password

# Payment Configuration
STRIPE_SECRET_KEY=sk_test_...

# Frontend URL
FRONTEND_URL=https://your-frontend-domain.com

# Logging
LOG_LEVEL=info
```

## 🌐 Frontend Deployment

### Option 1: Vercel (Recommended)

1. **Push code to GitHub**
   ```bash
   git add .
   git commit -m "Deploy to production"
   git push origin main
   ```

2. **Deploy to Vercel**
   - Go to [vercel.com](https://vercel.com)
   - Import your GitHub repository
   - Configure build settings:
     - Framework: Vite
     - Root Directory: `client`
     - Build Command: `npm run build`
     - Output Directory: `dist`

3. **Environment Variables**
   Add all `VITE_*` variables in Vercel dashboard

4. **Custom Domain** (Optional)
   - Add your domain in Vercel dashboard
   - Update DNS records

### Option 2: Netlify

1. **Build Configuration**
   - Use the included `netlify.toml` file
   - Build command: `npm run build`
   - Publish directory: `dist`

2. **Deploy**
   ```bash
   # Install Netlify CLI
   npm install -g netlify-cli

   # Login and deploy
   netlify login
   netlify deploy --prod --dir=dist
   ```

## 🖥️ Backend Deployment

### Option 1: Render (Recommended)

1. **Create Render Account**
   - Sign up at [render.com](https://render.com)
   - Connect your GitHub repository

2. **Create Web Service**
   - Choose "Web Service"
   - Select your repository
   - Configure:
     - Root Directory: `server`
     - Environment: Node
     - Build Command: `npm install`
     - Start Command: `npm start`

3. **Environment Variables**
   Add all backend environment variables in Render dashboard

4. **Database Setup**
   - Use MongoDB Atlas (recommended)
   - Or create Render PostgreSQL database

### Option 2: Railway

1. **Deploy with Railway**
   ```bash
   # Install Railway CLI
   npm install -g @railway/cli

   # Login and deploy
   railway login
   railway link
   railway up
   ```

2. **Configuration**
   - Use the included `railway.json` file
   - Add environment variables in Railway dashboard

## 🗄️ Database Setup (MongoDB Atlas)

1. **Create Cluster**
   - Go to [mongodb.com/atlas](https://www.mongodb.com/atlas)
   - Create free cluster
   - Choose cloud provider and region

2. **Database Access**
   - Create database user
   - Set username and password
   - Grant read/write access

3. **Network Access**
   - Add IP address: `0.0.0.0/0` (allow all)
   - Or whitelist your deployment platform IPs

4. **Connection String**
   - Get connection string from Atlas
   - Replace `<username>`, `<password>`, and `<database>`
   - Add to `MONGO_URI` environment variable

## 🔐 Security Configurations

### HTTPS/SSL
- Vercel/Netlify provide automatic HTTPS
- Render provides automatic HTTPS
- Railway provides automatic HTTPS

### CORS Configuration
```javascript
// Already configured in server.js
app.use(cors({
  origin: process.env.FRONTEND_URL,
  credentials: true,
  optionsSuccessStatus: 200
}));
```

### Rate Limiting
- Basic: 100 requests per 15 minutes
- Auth endpoints: 5 attempts per 15 minutes
- API endpoints: 300 requests per 15 minutes

### Security Headers
- Helmet.js configured
- CSP (Content Security Policy)
- HSTS (HTTP Strict Transport Security)
- X-Frame-Options: DENY

## 📊 Monitoring & Logging

### Winston Logging
- Logs stored in `/logs` directory
- Daily rotation with 14-day retention
- Different log levels: error, warn, info, debug

### Health Checks
- `GET /api/health` - Basic health check
- `GET /api/status` - Detailed system status

### Performance Monitoring
- Response time monitoring
- Memory usage tracking
- Database connection status

## 🎨 Optimization Features

### Frontend Optimizations
- ✅ Code splitting with React.lazy()
- ✅ Lazy loading with Intersection Observer
- ✅ Image optimization with WebP support
- ✅ SEO optimization with React Helmet
- ✅ Error boundaries for better UX
- ✅ Loading states and fallbacks

### Backend Optimizations
- ✅ Image optimization with Sharp
- ✅ Compression middleware
- ✅ Rate limiting
- ✅ Winston logging
- ✅ Global error handling
- ✅ Security headers with Helmet

## 🚀 Deployment Checklist

### Before Deployment
- [ ] Update environment variables
- [ ] Test all features locally
- [ ] Run build process without errors
- [ ] Configure MongoDB Atlas
- [ ] Set up Cloudinary
- [ ] Configure Stripe keys
- [ ] Set up email credentials

### Frontend Deployment
- [ ] Build passes successfully
- [ ] Environment variables configured
- [ ] Domain configured (if custom)
- [ ] HTTPS enabled
- [ ] Performance optimizations active

### Backend Deployment
- [ ] Server starts without errors
- [ ] Database connection established
- [ ] All environment variables set
- [ ] Health checks responding
- [ ] Logging system active
- [ ] Rate limiting configured

### Post-Deployment Testing
- [ ] Frontend loads correctly
- [ ] API endpoints responding
- [ ] Database operations working
- [ ] File uploads functioning
- [ ] Email notifications working
- [ ] Payment processing active
- [ ] Error handling proper
- [ ] Performance metrics acceptable

## 🐛 Troubleshooting

### Common Issues

1. **Build Failures**
   - Check Node.js version compatibility
   - Verify all dependencies installed
   - Check environment variables

2. **Database Connection**
   - Verify MongoDB URI format
   - Check IP whitelist in Atlas
   - Confirm username/password

3. **CORS Errors**
   - Update FRONTEND_URL in backend
   - Check domain configuration
   - Verify credentials setting

4. **Image Upload Issues**
   - Check Cloudinary credentials
   - Verify upload folder permissions
   - Check file size limits

5. **Payment Processing**
   - Verify Stripe keys (test vs live)
   - Check webhook endpoints
   - Confirm currency settings

### Performance Optimization

1. **Frontend**
   - Enable Vite build optimizations
   - Use React.memo for heavy components
   - Implement virtual scrolling for long lists
   - Optimize images (WebP format)

2. **Backend**
   - Add database indexes
   - Implement Redis caching
   - Use CDN for static assets
   - Optimize database queries

## 📈 Scaling Considerations

### Horizontal Scaling
- Use load balancers
- Implement session clustering
- Use Redis for session storage
- Scale database with replica sets

### Performance Monitoring
- Set up APM (Application Performance Monitoring)
- Monitor error rates and response times
- Track user analytics
- Set up alerts for critical issues

## 🔄 CI/CD Pipeline (Optional)

### GitHub Actions Example
```yaml
name: Deploy to Production
on:
  push:
    branches: [main]

jobs:
  deploy-frontend:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - uses: actions/setup-node@v2
      - run: cd client && npm ci && npm run build
      - uses: vercel/vercel-action@v2
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}

  deploy-backend:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - uses: actions/setup-node@v2
      - run: cd server && npm ci
      - uses: railway/cli-action@v1
        with:
          railway-token: ${{ secrets.RAILWAY_TOKEN }}
```

## 📞 Support

For deployment issues or questions:
1. Check the troubleshooting section
2. Review deployment platform documentation
3. Check application logs
4. Monitor health check endpoints

---

**🎉 Congratulations! Your MERN E-commerce application is now optimized and ready for production deployment!**