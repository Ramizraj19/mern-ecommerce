import React, { useState } from 'react'
import { useInView } from 'react-intersection-observer'

const LazyImage = ({ 
  src, 
  alt, 
  className = '', 
  placeholder = '/images/placeholder.jpg',
  threshold = 0.1,
  ...props 
}) => {
  const [imageSrc, setImageSrc] = useState(placeholder)
  const [isLoaded, setIsLoaded] = useState(false)
  const [hasError, setHasError] = useState(false)
  
  const { ref, inView } = useInView({
    threshold,
    triggerOnce: true
  })

  React.useEffect(() => {
    if (inView && src && imageSrc === placeholder) {
      setImageSrc(src)
    }
  }, [inView, src, imageSrc, placeholder])

  const handleLoad = () => {
    setIsLoaded(true)
  }

  const handleError = () => {
    setHasError(true)
    setImageSrc(placeholder)
  }

  return (
    <div ref={ref} className={`relative overflow-hidden ${className}`}>
      <img
        src={imageSrc}
        alt={alt}
        onLoad={handleLoad}
        onError={handleError}
        className={`
          transition-all duration-300 
          ${isLoaded ? 'opacity-100' : 'opacity-70'} 
          ${hasError ? 'filter grayscale' : ''}
          w-full h-full object-cover
        `}
        loading="lazy"
        decoding="async"
        {...props}
      />
      
      {!isLoaded && imageSrc !== placeholder && (
        <div className="absolute inset-0 bg-gray-200 animate-pulse flex items-center justify-center">
          <div className="w-8 h-8 border-2 border-gray-400 border-t-transparent rounded-full animate-spin" />
        </div>
      )}
    </div>
  )
}

// Responsive image component with WebP support
export const ResponsiveImage = ({ 
  images, 
  alt, 
  className = '',
  sizes = '(max-width: 300px) 300px, (max-width: 600px) 600px, (max-width: 1200px) 1200px, 100vw'
}) => {
  if (!images || images.length === 0) {
    return <LazyImage src="/images/placeholder.jpg" alt={alt} className={className} />
  }

  const webpImages = images.filter(img => !img.format || img.format !== 'jpeg')
  const fallbackImage = images.find(img => img.format === 'jpeg') || images[0]

  if (webpImages.length === 0) {
    return <LazyImage src={fallbackImage.url} alt={alt} className={className} />
  }

  const srcSet = webpImages
    .map(img => `${img.url} ${img.width}w`)
    .join(', ')

  return (
    <picture className={className}>
      <source 
        srcSet={srcSet}
        sizes={sizes}
        type="image/webp"
      />
      <LazyImage 
        src={fallbackImage.url}
        alt={alt}
        className="w-full h-full"
      />
    </picture>
  )
}

export default LazyImage