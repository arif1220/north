import React, { useState } from 'react';

export const DEFAULT_BRAND_LOGO_URL = '/assets/aistudio/93232c16-a26e-4271-a8f8-1c6e49fb4e04__1__2692e7aa.png';

interface BrandLogoProps {
  brandName?: string;
  tagline?: string;
  logoImageUrl?: string;
  compact?: boolean;
  align?: 'left' | 'center';
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  brandName = 'NORTH HAVEN',
  tagline = 'Dream in Luxury, Sleep in Comfort.',
  logoImageUrl,
  compact = false,
  align = 'left'
}) => {
  const [imgError, setImgError] = useState(false);
  const resolvedLogoUrl =
    logoImageUrl && logoImageUrl.trim() !== '' && !logoImageUrl.includes('image_59b37dc8.png')
      ? logoImageUrl.trim()
      : DEFAULT_BRAND_LOGO_URL;

  if (!imgError && resolvedLogoUrl) {
    return (
      <img
        src={resolvedLogoUrl}
        alt={tagline ? `${brandName} — ${tagline}` : brandName}
        onError={() => setImgError(true)}
        className={`${
          compact ? 'h-12 sm:h-[60px]' : 'h-16 sm:h-20'
        } w-auto object-contain mix-blend-multiply select-none`}
      />
    );
  }

  return (
    <div className={`inline-flex flex-col ${align === 'center' ? 'items-center text-center' : 'items-center text-center'} select-none`}>
      <svg
        viewBox="0 0 220 82"
        className={compact ? 'w-32 h-auto text-[#2F2D2A]' : 'w-36 sm:w-44 h-auto text-[#2F2D2A]'}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        {/* 4-point North Star */}
        <path
          d="M167 13L169.4 20.6L177 23L169.4 25.4L167 33L164.6 25.4L157 23L164.6 20.6L167 13Z"
          fill="#2F2D2A"
        />
        {/* Sleeping Polar Bear Silhouette */}
        <path
          d="M36 53C46 47 57 38 69 29C81 20 97 15 113 17C126 19 135 25 142 32C146 31 151 32 154 35C157 38 159 42 158 46C156 50 151 52 146 53C152 54 159 56 164 59C152 58 139 58 124 60C106 62 84 65 62 67C49 68 34 71 22 76C25 66 30 57 36 53Z"
          fill="#2F2D2A"
          opacity="0.12"
        />
        <path
          d="M20 75C46 60 88 53 136 53C161 53 182 56 198 61"
          stroke="#2F2D2A"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <path
          d="M44 54C52 46 66 31 82 23C97 16 116 15 129 22C136 26 141 31 144 36C149 35 154 37 157 41C160 44 164 47 166 49C167 51 163 54 157 54C151 54 146 52 141 50C138 54 132 56 125 56C116 56 108 53 103 48C94 49 85 51 79 54C75 56 68 57 60 57C53 57 48 56 44 54Z"
          stroke="#2F2D2A"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="#FAF8F4"
        />
        {/* Gentle Bear Ear & Closed Eye Accent */}
        <path
          d="M140 34C140 30 144 29 146 32"
          stroke="#2F2D2A"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="M150 43C152 44.5 154.5 44.5 156 43"
          stroke="#2F2D2A"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        {/* Subtle Horizon / Shadow Lines */}
        <path
          d="M52 61C78 55 110 53 145 55"
          stroke="#B4925A"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
      </svg>

      <span className={`font-serif font-bold tracking-[0.12em] uppercase text-[#2F2D2A] leading-none ${compact ? 'text-[14px]' : 'text-[17px] sm:text-[19px]'}`}>
        {brandName}
      </span>
      {tagline && (
        <span className={`font-serif italic text-[#5C554C] tracking-tight mt-0.5 leading-none ${compact ? 'text-[9px]' : 'text-[10px]'}`}>
          {tagline}
        </span>
      )}
    </div>
  );
};
