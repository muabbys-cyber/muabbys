import React, { useState } from 'react';

/**
 * Progressive image wrapper: shows a clean Material shimmer skeleton
 * until the actual photo finishes decoding over the network, then fades in crisply.
 */
export function ImageWithSkeleton({ src, alt, className = '', wrapperClassName = '', ...rest }) {
  const [loaded, setLoaded] = useState(false);

  return (
    <div className={`relative overflow-hidden ${wrapperClassName}`}>
      {!loaded && (
        <div
          aria-hidden="true"
          className="absolute inset-0 skeleton-shimmer"
        />
      )}
      <img
        src={src}
        alt={alt}
        onLoad={() => setLoaded(true)}
        onError={() => setLoaded(true)}
        className={`${className} transition-opacity duration-300 ${loaded ? 'opacity-100' : 'opacity-0'}`}
        {...rest}
      />
    </div>
  );
}

/**
 * Exact 1:1 Material Skeleton Card matching ProductGrid's 2-col mobile / 4-col desktop cards.
 */
export function ProductCardSkeleton() {
  return (
    <div className="bg-white border border-slate-200 flex flex-col overflow-hidden" aria-hidden="true">
      <div className="aspect-square w-full skeleton-shimmer border-b border-slate-100" />
      <div className="p-2.5 sm:p-4 flex-1 flex flex-col justify-between gap-2.5 sm:gap-3">
        <div className="space-y-2">
          <div className="h-2.5 w-1/2 skeleton-shimmer" />
          <div className="h-3.5 w-11/12 skeleton-shimmer" />
          <div className="h-3.5 w-2/3 skeleton-shimmer" />
          <div className="flex items-center gap-2 pt-1">
            <div className="h-4 w-16 skeleton-shimmer" />
            <div className="h-3 w-12 skeleton-shimmer" />
          </div>
        </div>
        <div className="space-y-2 pt-1">
          <div className="grid grid-cols-5 gap-1">
            {[0, 1, 2, 3, 4].map((i) => (
              <div key={i} className="h-5 skeleton-shimmer" />
            ))}
          </div>
          <div className="h-8 sm:h-9 w-full skeleton-shimmer" />
        </div>
      </div>
    </div>
  );
}

export function ProductGridSkeleton({ count = 8 }) {
  return (
    <div
      role="status"
      aria-label="Loading footwear catalog"
      className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2.5 sm:gap-5"
    >
      {Array.from({ length: count }).map((_, idx) => (
        <ProductCardSkeleton key={idx} />
      ))}
    </div>
  );
}

export function AdminTableSkeleton({ rows = 6 }) {
  return (
    <div role="status" aria-label="Loading shop data" className="divide-y divide-slate-100 bg-white">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="px-4 py-3.5 flex items-center gap-4">
          <div className="w-12 h-12 shrink-0 skeleton-shimmer rounded" />
          <div className="flex-1 space-y-2">
            <div className="h-3.5 w-1/3 skeleton-shimmer rounded-xs" />
            <div className="h-2.5 w-1/5 skeleton-shimmer rounded-xs" />
          </div>
          <div className="hidden sm:block h-4 w-20 skeleton-shimmer rounded-xs" />
          <div className="h-4 w-16 skeleton-shimmer rounded-xs" />
        </div>
      ))}
    </div>
  );
}
