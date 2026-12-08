"use client";

import { useState } from "react";
import Image from "next/image";
import { Play } from "lucide-react";

type ProductVideoDemoProps = {
  title: string;
  videoSrc?: string;
  ytVideoId?: string;
  posterImage?: string;
  caption?: string;
};

export default function ProductVideoDemo({
  title,
  videoSrc = "/videos/all-in-one-english.mp4",
  ytVideoId,
  posterImage,
  caption,
}: ProductVideoDemoProps) {
  const [playYoutube, setPlayYoutube] = useState(false);

  if (ytVideoId) {
    return (
      <div className="overflow-hidden rounded-xl border border-stone-200 bg-stone-950">
        <div className="relative aspect-[9/16] max-h-[540px] w-full mx-auto bg-stone-950">
          {playYoutube ? (
            <iframe
              src={`https://www.youtube.com/embed/${ytVideoId}?autoplay=1&rel=0`}
              title={title}
              className="h-full w-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          ) : (
            <button
              type="button"
              onClick={() => setPlayYoutube(true)}
              className="group relative flex h-full w-full flex-col items-center justify-center bg-stone-900 text-white"
              aria-label={`Play ${title}`}
            >
              {posterImage && (
                <Image
                  src={posterImage}
                  alt={title}
                  fill
                  sizes="(max-width: 1024px) 100vw, 40vw"
                  className="object-cover opacity-50 transition-opacity group-hover:opacity-65"
                />
              )}
              <span className="relative z-10 flex h-16 w-16 items-center justify-center rounded-full bg-orange-600 text-white shadow-lg transition-transform group-hover:scale-105">
                <Play className="h-7 w-7 fill-current ml-0.5" />
              </span>
              <span className="relative z-10 mt-3 rounded-full bg-black/60 px-4 py-1.5 text-xs font-semibold tracking-wide">
                Watch Product Demo
              </span>
            </button>
          )}
        </div>
        {caption && (
          <p className="border-t border-stone-800 bg-stone-950 px-4 py-2.5 text-xs text-stone-300">
            {caption}
          </p>
        )}
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-stone-200 bg-stone-950">
      <video
        src={videoSrc}
        poster={posterImage}
        controls
        playsInline
        preload="metadata"
        className="w-full max-h-[480px] object-contain bg-black"
      >
        Your browser does not support the video tag.
      </video>
      {caption && (
        <p className="border-t border-stone-800 bg-stone-950 px-4 py-2.5 text-xs text-stone-300">
          {caption}
        </p>
      )}
    </div>
  );
}
