"use client";

import { useEffect, useState } from "react";

export default function SmartImage({
  src,
  alt = "",
  className = "",
  fallback = "/images/placeholder.svg",
  loading = "lazy",
  sizes,
}) {
  const [current, setCurrent] = useState(src || fallback);

  useEffect(() => {
    setCurrent(src || fallback);
  }, [src, fallback]);

  return (
    <img
      src={current}
      alt={alt}
      loading={loading}
      decoding="async"
      sizes={sizes}
      onError={() => {
        if (current !== fallback) setCurrent(fallback);
      }}
      className={className}
    />
  );
}
