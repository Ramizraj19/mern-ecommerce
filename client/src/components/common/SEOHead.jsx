import React from 'react'
import { Helmet } from 'react-helmet-async'
import { useLocation } from 'react-router-dom'

const SEOHead = ({ 
  title, 
  description, 
  keywords,
  image,
  type = 'website',
  author = 'MERN Ecommerce',
  canonical,
  noindex = false,
  children
}) => {
  const location = useLocation()
  const currentUrl = `${window.location.origin}${location.pathname}`
  
  const siteTitle = 'MERN Ecommerce Store'
  const fullTitle = title ? `${title} | ${siteTitle}` : siteTitle
  const defaultDescription = 'Premium ecommerce store built with MERN stack. Shop the latest products with secure checkout and fast delivery.'
  const defaultImage = '/images/og-image.jpg'
  const defaultKeywords = 'ecommerce, online shopping, MERN stack, React, Node.js, MongoDB, premium products'

  return (
    <Helmet>
      {/* Basic Meta Tags */}
      <title>{fullTitle}</title>
      <meta name="description" content={description || defaultDescription} />
      <meta name="keywords" content={keywords || defaultKeywords} />
      <meta name="author" content={author} />
      <link rel="canonical" href={canonical || currentUrl} />
      
      {/* Viewport and Character Set */}
      <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      <meta charSet="utf-8" />
      
      {/* Robots */}
      {noindex && <meta name="robots" content="noindex, nofollow" />}
      
      {/* Open Graph */}
      <meta property="og:type" content={type} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description || defaultDescription} />
      <meta property="og:image" content={image || defaultImage} />
      <meta property="og:url" content={canonical || currentUrl} />
      <meta property="og:site_name" content={siteTitle} />
      
      {/* Twitter Card */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={description || defaultDescription} />
      <meta name="twitter:image" content={image || defaultImage} />
      
      {/* Additional Tags */}
      <meta name="theme-color" content="#3B82F6" />
      <meta name="msapplication-TileColor" content="#3B82F6" />
      
      {/* Structured Data for Ecommerce */}
      <script type="application/ld+json">
        {JSON.stringify({
          "@context": "https://schema.org",
          "@type": "WebSite",
          "name": siteTitle,
          "url": window.location.origin,
          "description": defaultDescription,
          "potentialAction": {
            "@type": "SearchAction",
            "target": `${window.location.origin}/search?q={search_term_string}`,
            "query-input": "required name=search_term_string"
          }
        })}
      </script>
      
      {children}
    </Helmet>
  )
}

// Product-specific SEO component
export const ProductSEO = ({ product }) => {
  if (!product) return null

  const structuredData = {
    "@context": "https://schema.org",
    "@type": "Product",
    "name": product.title,
    "description": product.description,
    "image": product.images?.map(img => img.url) || [],
    "brand": {
      "@type": "Brand",
      "name": product.brand || "MERN Ecommerce"
    },
    "offers": {
      "@type": "Offer",
      "price": product.discountPrice || product.price,
      "priceCurrency": "USD",
      "availability": product.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      "seller": {
        "@type": "Organization",
        "name": "MERN Ecommerce Store"
      }
    },
    "aggregateRating": product.rating && {
      "@type": "AggregateRating",
      "ratingValue": product.rating,
      "reviewCount": product.numReviews || 0
    }
  }

  return (
    <SEOHead
      title={product.title}
      description={product.description?.substring(0, 160)}
      keywords={`${product.title}, ${product.category}, ${product.brand || ''}, online shopping`}
      image={product.images?.[0]?.url}
      type="product"
    >
      <script type="application/ld+json">
        {JSON.stringify(structuredData)}
      </script>
    </SEOHead>
  )
}

// Category-specific SEO component
export const CategorySEO = ({ category, products }) => {
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "name": `${category} Products`,
    "description": `Browse our collection of ${category.toLowerCase()} products`,
    "url": `${window.location.origin}/category/${category}`,
    "mainEntity": {
      "@type": "ItemList",
      "numberOfItems": products?.length || 0,
      "itemListElement": products?.slice(0, 10).map((product, index) => ({
        "@type": "ListItem",
        "position": index + 1,
        "item": {
          "@type": "Product",
          "name": product.title,
          "url": `${window.location.origin}/product/${product._id}`,
          "image": product.images?.[0]?.url
        }
      })) || []
    }
  }

  return (
    <SEOHead
      title={`${category} Products`}
      description={`Shop our premium collection of ${category.toLowerCase()} products. Find the best deals and latest trends with fast delivery.`}
      keywords={`${category}, ${category.toLowerCase()} products, online shopping, ecommerce`}
      type="website"
    >
      <script type="application/ld+json">
        {JSON.stringify(structuredData)}
      </script>
    </SEOHead>
  )
}

export default SEOHead