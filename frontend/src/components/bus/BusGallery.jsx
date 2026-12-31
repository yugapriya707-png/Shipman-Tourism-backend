import React, { useState } from 'react';
import { FiChevronLeft, FiChevronRight } from 'react-icons/fi';

export default function BusGallery({ mainImage, images = [], busName }) {
  const allSlides = React.useMemo(() => {
    const list = images.length
      ? images.map((img) => ({ url: img.imageUrl, caption: img.caption || busName }))
      : [];
    if (!list.length && mainImage) {
      list.push({ url: mainImage, caption: busName });
    }
    return list;
  }, [images, mainImage, busName]);

  const [active, setActive] = useState(0);

  if (!allSlides.length) return null;

  const prev = () => setActive((i) => (i - 1 + allSlides.length) % allSlides.length);
  const next = () => setActive((i) => (i + 1) % allSlides.length);

  return (
    <div className="space-y-3">
      <div className="relative h-[340px] w-full overflow-hidden rounded-2xl bg-slate-900 shadow-card sm:h-[440px]">
        <img
          src={allSlides[active].url}
          alt={allSlides[active].caption}
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-navy-950/70 to-transparent p-4">
          <p className="text-sm font-medium text-white">{allSlides[active].caption}</p>
        </div>

        {allSlides.length > 1 && (
          <>
            <button
              type="button"
              onClick={prev}
              className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-white/90 p-2 text-navy-900 shadow transition hover:bg-white"
              aria-label="Previous Image"
            >
              <FiChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={next}
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-white/90 p-2 text-navy-900 shadow transition hover:bg-white"
              aria-label="Next Image"
            >
              <FiChevronRight className="h-5 w-5" />
            </button>
          </>
        )}
      </div>

      {allSlides.length > 1 && (
        <div className="flex gap-2.5 overflow-x-auto pb-1">
          {allSlides.map((slide, idx) => (
            <button
              key={slide.url + idx}
              type="button"
              onClick={() => setActive(idx)}
              className={`relative h-20 w-28 shrink-0 overflow-hidden rounded-xl border-2 transition ${
                idx === active ? 'border-brandOrange-500 ring-2 ring-brandOrange-300' : 'border-transparent opacity-75 hover:opacity-100'
              }`}
            >
              <img src={slide.url} alt={slide.caption} className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
