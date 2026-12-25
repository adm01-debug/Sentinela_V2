import * as React from "react";

import { Lightbox } from "./Lightbox";
import { cn } from "@/utils/cn";

interface GalleryImage {
  src: string;
  alt?: string;
  title?: string;
  thumbnail?: string;
}

interface GridImage extends GalleryImage {
  id?: string;
}

interface ImageGalleryProps {
  images: GridImage[];
  columns?: 2 | 3 | 4 | 5 | 6;
  gap?: "sm" | "md" | "lg";
  className?: string;
  /** Quando presente, o clique abre a captura (ex.: página de detalhe) em vez do lightbox. */
  onSelect?: (index: number) => void;
}

const columnClasses = {
  2: "grid-cols-2",
  3: "grid-cols-3",
  4: "grid-cols-4",
  5: "grid-cols-5",
  6: "grid-cols-6",
};
const gapClasses = { sm: "gap-2", md: "gap-4", lg: "gap-6" };

export function ImageGallery({
  images,
  columns = 4,
  gap = "md",
  className,
  onSelect,
}: ImageGalleryProps) {
  const [lightboxOpen, setLightboxOpen] = React.useState(false);
  const [selectedIndex, setSelectedIndex] = React.useState(0);

  const openLightbox = (index: number) => {
    if (onSelect) {
      onSelect(index);
      return;
    }
    setSelectedIndex(index);
    setLightboxOpen(true);
  };

  return (
    <>
      <div className={cn("grid", columnClasses[columns], gapClasses[gap], className)}>
        {images.map((image, index) => (
          <button
            key={index}
            onClick={() => openLightbox(index)}
            className="group focus:ring-ring relative aspect-video overflow-hidden rounded-lg focus:ring-2 focus:ring-offset-2 focus:outline-none"
          >
            <img
              src={image.thumbnail || image.src}
              alt={image.alt || ""}
              className="h-full w-full object-cover transition-transform group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-black/0 transition-colors group-hover:bg-black/20" />
            {image.title && (
              <span
                className="absolute inset-x-0 bottom-0 truncate bg-black/60 px-2 py-1 text-left text-xs text-white"
                title={image.title}
              >
                {image.title}
              </span>
            )}
          </button>
        ))}
      </div>
      {!onSelect && (
        <Lightbox
          images={images.map(({ src, alt, title }) => ({ src, alt, title }))}
          initialIndex={selectedIndex}
          open={lightboxOpen}
          onOpenChange={setLightboxOpen}
        />
      )}
    </>
  );
}
