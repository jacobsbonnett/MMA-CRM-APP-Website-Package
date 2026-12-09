"use client";
import Image, { type ImageProps } from "next/image";
import { useState } from "react";
export function SafeImage(props: ImageProps) {
  const [failed, setFailed] = useState(false);
  return failed ? (
    <div className="image-fallback" role="img" aria-label={props.alt}>
      <span>CAMPO MMA</span>
      <small>Photo unavailable</small>
    </div>
  ) : (
    <Image {...props} alt={props.alt} onError={() => setFailed(true)} />
  );
}
