import sharp from 'sharp'
import multer from 'multer'
import path from 'path'
import { fileURLToPath } from 'url'
import fs from 'fs'
import logger from '../config/logger.js'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

// Create uploads directory if it doesn't exist
const uploadsDir = path.join(__dirname, '../uploads')
const tempDir = path.join(uploadsDir, 'temp')
const optimizedDir = path.join(uploadsDir, 'optimized')

// Ensure directories exist
[uploadsDir, tempDir, optimizedDir].forEach(dir => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true })
  }
})

// Multer configuration for temporary file storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, tempDir)
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9)
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname))
  }
})

// File filter for images only
const fileFilter = (req, file, cb) => {
  if (file.mimetype.startsWith('image/')) {
    cb(null, true)
  } else {
    cb(new Error('Only image files are allowed!'), false)
  }
}

// Multer upload middleware
export const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB limit
  }
})

// Image optimization middleware
export const optimizeImage = async (req, res, next) => {
  try {
    if (!req.file && !req.files) {
      return next()
    }

    const files = req.files ? Object.values(req.files).flat() : [req.file]
    const optimizedFiles = []

    for (const file of files) {
      if (!file) continue

      const tempFilePath = file.path
      const filename = `optimized-${Date.now()}-${Math.round(Math.random() * 1E9)}`
      
      // Generate multiple sizes for responsive images
      const sizes = [
        { suffix: '-thumbnail', width: 150, height: 150 },
        { suffix: '-small', width: 300, height: 300 },
        { suffix: '-medium', width: 600, height: 600 },
        { suffix: '-large', width: 1200, height: 1200 }
      ]

      const processedImages = []

      for (const size of sizes) {
        const outputPath = path.join(optimizedDir, `${filename}${size.suffix}.webp`)
        
        await sharp(tempFilePath)
          .resize(size.width, size.height, {
            fit: 'inside',
            withoutEnlargement: true
          })
          .webp({ 
            quality: 80,
            effort: 6
          })
          .toFile(outputPath)

        processedImages.push({
          size: size.suffix.replace('-', ''),
          path: outputPath,
          url: `/uploads/optimized/${filename}${size.suffix}.webp`,
          width: size.width,
          height: size.height
        })
      }

      // Also create a fallback JPEG for older browsers
      const jpegPath = path.join(optimizedDir, `${filename}.jpg`)
      await sharp(tempFilePath)
        .resize(600, 600, {
          fit: 'inside',
          withoutEnlargement: true
        })
        .jpeg({ quality: 80 })
        .toFile(jpegPath)

      processedImages.push({
        size: 'fallback',
        path: jpegPath,
        url: `/uploads/optimized/${filename}.jpg`,
        width: 600,
        height: 600,
        format: 'jpeg'
      })

      optimizedFiles.push({
        originalName: file.originalname,
        originalSize: file.size,
        processedImages,
        mainImage: processedImages.find(img => img.size === 'medium') || processedImages[0]
      })

      // Clean up temporary file
      try {
        fs.unlinkSync(tempFilePath)
      } catch (error) {
        logger.warn(`Failed to delete temp file: ${tempFilePath}`, error)
      }

      logger.info(`Image optimized: ${file.originalname} -> ${processedImages.length} variants`)
    }

    // Attach optimized files to request
    req.optimizedFiles = optimizedFiles
    req.optimizedFile = optimizedFiles[0] // For single file uploads

    next()
  } catch (error) {
    logger.error('Image optimization failed:', error)
    
    // Clean up any temporary files
    if (req.file) {
      try {
        fs.unlinkSync(req.file.path)
      } catch {}
    }
    
    if (req.files) {
      Object.values(req.files).flat().forEach(file => {
        try {
          fs.unlinkSync(file.path)
        } catch {}
      })
    }

    return res.status(500).json({
      success: false,
      message: 'Image processing failed'
    })
  }
}

// Middleware to generate responsive image HTML
export const generateResponsiveImageHTML = (images, alt = '', className = '') => {
  if (!images || images.length === 0) return ''

  const webpImages = images.filter(img => !img.format || img.format !== 'jpeg')
  const fallbackImage = images.find(img => img.format === 'jpeg') || images[0]

  const srcSet = webpImages
    .map(img => `${img.url} ${img.width}w`)
    .join(', ')

  const sizes = '(max-width: 300px) 300px, (max-width: 600px) 600px, (max-width: 1200px) 1200px, 100vw'

  return `
    <picture>
      <source 
        srcset="${srcSet}" 
        sizes="${sizes}"
        type="image/webp"
      />
      <img 
        src="${fallbackImage.url}"
        alt="${alt}"
        class="${className}"
        loading="lazy"
        decoding="async"
      />
    </picture>
  `.trim()
}

// Cleanup old files (should be run periodically)
export const cleanupOldFiles = (maxAgeHours = 24) => {
  const maxAge = maxAgeHours * 60 * 60 * 1000 // Convert to milliseconds
  
  try {
    const files = fs.readdirSync(tempDir)
    
    files.forEach(file => {
      const filePath = path.join(tempDir, file)
      const stats = fs.statSync(filePath)
      
      if (Date.now() - stats.mtime.getTime() > maxAge) {
        fs.unlinkSync(filePath)
        logger.info(`Cleaned up old temp file: ${file}`)
      }
    })
  } catch (error) {
    logger.error('File cleanup failed:', error)
  }
}