'use client';

import Image from 'next/image';
import { useEffect, useState } from 'react';

import FALLBACK_IMAGE from '@/public/No_Image_Available.jpg';
import toast from 'react-hot-toast';

export default function CardCoverImage({ imageUrl, altText }) {
  const [coverImage, setCoverImage] = useState(imageUrl || FALLBACK_IMAGE);

  useEffect(() => {
    setCoverImage(imageUrl && imageUrl?.length > 0 ? imageUrl : FALLBACK_IMAGE);
  }, [imageUrl]);

  return (
    <>
      <Image
        src={coverImage}
        alt={
          altText && altText.length >= 0
            ? altText
            : `Vendor Cover Image-${crypto.randomUUID()}`
        }
        fill
        className='rounded-lg w-full h-full object-cover'
        onError={() => {
          if (coverImage !== FALLBACK_IMAGE) {
            setCoverImage(FALLBACK_IMAGE);
            toast.error('Failed to load vendor image');
          }
        }}
        sizes='(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw'
        priority={true} // Load this image immediately
      />
    </>
  );
}
