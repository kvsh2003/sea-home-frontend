import React, { useState, useRef, useEffect } from 'react';
import { Spin } from 'antd';

interface OptimizedImageProps {
  src: string;
  alt: string;
  className?: string;
  style?: React.CSSProperties;
  placeholder?: string;
  onError?: (e: React.SyntheticEvent<HTMLImageElement, Event>) => void;
  onLoad?: () => void;
  onClick?: () => void;
  loading?: 'lazy' | 'eager';
  width?: number | string;
  height?: number | string;
  objectFit?: 'cover' | 'contain' | 'fill' | 'none' | 'scale-down';
  quality?: number; // For future WebP conversion
}

/**
 * Optimized Image Component with:
 * - Lazy loading
 * - Placeholder while loading
 * - Error handling
 * - Intersection Observer for performance
 * - Responsive image support
 */
const OptimizedImage: React.FC<OptimizedImageProps> = ({
  src,
  alt,
  className = '',
  style = {},
  placeholder,
  onError,
  onLoad,
  onClick,
  loading = 'lazy',
  width,
  height,
  objectFit = 'cover',
  quality = 80
}) => {
  const [imageSrc, setImageSrc] = useState<string>(placeholder || '');
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [hasError, setHasError] = useState<boolean>(false);
  const [isInView, setIsInView] = useState<boolean>(loading === 'eager');
  const imgRef = useRef<HTMLImageElement>(null);
  const observerRef = useRef<IntersectionObserver | null>(null);

  useEffect(() => {
    // If eager loading, load immediately
    if (loading === 'eager') {
      setImageSrc(src);
      return;
    }

    // Set up Intersection Observer for lazy loading
    if (!isInView && imgRef.current) {
      observerRef.current = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              setIsInView(true);
              setImageSrc(src);
              if (observerRef.current && imgRef.current) {
                observerRef.current.unobserve(imgRef.current);
              }
            }
          });
        },
        {
          rootMargin: '50px', // Start loading 50px before image enters viewport
          threshold: 0.01
        }
      );

      observerRef.current.observe(imgRef.current);
    }

    return () => {
      if (observerRef.current && imgRef.current) {
        observerRef.current.unobserve(imgRef.current);
      }
    };
  }, [src, loading, isInView]);

  const handleLoad = () => {
    setIsLoading(false);
    if (onLoad) {
      onLoad();
    }
  };

  const handleError = (e: React.SyntheticEvent<HTMLImageElement, Event>) => {
    setIsLoading(false);
    setHasError(true);
    
    // Fallback to placeholder if error occurs
    if (!imageSrc.includes('placeholder') && placeholder) {
      setImageSrc(placeholder);
    } else if (!imageSrc.includes('placeholder')) {
      setImageSrc('https://via.placeholder.com/600x400?text=No+Image+Available');
    }
    
    if (onError) {
      onError(e);
    }
  };

  const imageStyle: React.CSSProperties = {
    width: width || '100%',
    height: height || 'auto',
    objectFit,
    transition: 'opacity 0.3s ease',
    opacity: isLoading ? 0.5 : 1,
    ...style
  };

  return (
    <div
      style={{
        position: 'relative',
        width: width || '100%',
        height: height || 'auto',
        overflow: 'hidden',
        backgroundColor: '#f0f0f0'
      }}
      className={className}
    >
      {isLoading && !hasError && (
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: '#f0f0f0',
            zIndex: 1
          }}
        >
          <Spin size="small" />
        </div>
      )}
      {isInView && (
        <img
          ref={imgRef}
          src={imageSrc}
          alt={alt}
          style={imageStyle}
          onLoad={handleLoad}
          onError={handleError}
          onClick={onClick}
          loading={loading}
          decoding="async"
          // Add fetchpriority for above-the-fold images
          fetchPriority={loading === 'eager' ? 'high' : 'auto'}
        />
      )}
      {!isInView && placeholder && (
        <img
          src={placeholder}
          alt={alt}
          style={{
            ...imageStyle,
            filter: 'blur(10px)',
            transform: 'scale(1.1)'
          }}
          aria-hidden="true"
        />
      )}
    </div>
  );
};

export default OptimizedImage;
