import { useState } from 'react';
import { cn } from '@/lib/utils'; 
type ImageFit = 'cover' | 'contain' | 'fill' | 'none' | 'scale-down';

interface ImageProps {
  src: string;
  alt: string;
  width?: number;
  height?: number;
  aspectRatio?: string;
  fit?: ImageFit;
  sizes?: string;
  priority?: boolean;
  eager?: boolean;
  placeholder?: 'blur' | 'empty';
  fallbackSrc?: string;
  className?: string;
  imgClassName?: string;
  objectPosition?: string;
  onLoad?: () => void;
  onError?: () => void;
}

const FIT_CLASS: Record<ImageFit, string> = {
  cover: 'object-cover',
  contain: 'object-contain',
  fill: 'object-fill',
  none: 'object-none',
  'scale-down': 'object-scale-down',
};

export function Image({
  src, alt, width, height, aspectRatio, fit = 'cover',
  sizes = '100vw', priority = false, eager = false,
  placeholder = 'empty', fallbackSrc, className, imgClassName,
  objectPosition, onLoad, onError,
}: ImageProps) {
  const [loaded, setLoaded] = useState(false);
  const [errored, setErrored] = useState(false);
  const isPriority = priority || eager;
  const finalSrc = errored && fallbackSrc ? fallbackSrc : src;

  return (
    <span
      className={cn('relative block overflow-hidden', aspectRatio && 'w-full', className)}
      style={aspectRatio ? { aspectRatio } : undefined}
    >
      {placeholder === 'blur' && !loaded && (
        <span aria-hidden="true" className="absolute inset-0 bg-gray-200 animate-pulse" />
      )}
      <img
        src={finalSrc}
        alt={alt}
        width={width}
        height={height}
        sizes={sizes}
        loading={isPriority ? 'eager' : 'lazy'}
        decoding={isPriority ? 'sync' : 'async'}
        fetchPriority={isPriority ? 'high' : 'auto'}
        draggable={false}
        onLoad={() => { setLoaded(true); onLoad?.(); }}
        onError={() => {
          if (!errored && fallbackSrc) { setErrored(true); return; }
          onError?.();
        }}
        style={{ objectPosition }}
        className={cn(
          'h-full w-full transition-opacity duration-500',
          FIT_CLASS[fit],
          loaded ? 'opacity-100' : 'opacity-0',
          imgClassName,
        )}
      />
    </span>
  );
}