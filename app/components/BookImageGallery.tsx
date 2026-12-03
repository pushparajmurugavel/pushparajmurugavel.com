"use client";

import Image from "next/image";
import { useState } from "react";

type BookImage = { src: string; alt: string };

export default function BookImageGallery({ images, title }: { images: BookImage[]; title: string }) {
  const [active, setActive] = useState(0);
  const image = images[active];

  return (
    <div className="product-gallery">
      <div className="product-gallery-main">
        {image ? (
          <Image src={image.src} alt={image.alt} fill priority unoptimized sizes="(max-width: 900px) 100vw, 52vw" />
        ) : (
          <div className="product-gallery-placeholder"><span>{title}</span></div>
        )}
        <span className="product-gallery-label">Official edition</span>
      </div>
      {images.length > 1 && (
        <div className="product-gallery-thumbnails" aria-label="Book images">
          {images.map((item, index) => (
            <button
              key={item.src}
              type="button"
              className={active === index ? "is-active" : ""}
              aria-label={`View ${index === 0 ? "front" : "back"} cover`}
              aria-pressed={active === index}
              onClick={() => setActive(index)}
            >
              <Image src={item.src} alt="" fill unoptimized sizes="90px" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
