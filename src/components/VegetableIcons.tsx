import React from 'react';
import { VegetableId } from '../types/prep';

interface VegetableIconProps {
  id: VegetableId;
  className?: string;
}

export const VegetableIcon: React.FC<VegetableIconProps> = ({
  id,
  className = 'w-9 h-9',
}) => {
  switch (id) {
    case 'tomato':
      return (
        <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
          <circle cx="20" cy="22" r="12" fill="#FEE2E2" stroke="#DC2626" strokeWidth="2" />
          <path
            d="M20 10C18 8 15 8 13.5 10.5M20 10C22 8 25 8 26.5 10.5M20 10V6.5M20 10C18.5 12 16 12.5 14 12M20 10C21.5 12 24 12.5 26 12"
            stroke="#15803D"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M14 18C13.2 20 13.2 22.5 14 24.5"
            stroke="#FCA5A5"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'potato':
      return (
        <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
          <path
            d="M9.5 21.5C8.5 15.5 13.5 10.5 20.5 10.5C27.5 10.5 32 14.5 31.5 20.5C31 26.5 26 30 19 29.5C12.5 29 10.2 25.8 9.5 21.5Z"
            fill="#FEF3C7"
            stroke="#B45309"
            strokeWidth="2"
          />
          <circle cx="16" cy="18" r="1.2" fill="#B45309" />
          <circle cx="24" cy="17" r="1.2" fill="#B45309" />
          <circle cx="21" cy="23.5" r="1.2" fill="#B45309" />
        </svg>
      );
    case 'onion':
      return (
        <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
          <path
            d="M20 7.5C20 7.5 22 11 25.5 13.5C29 16 31 19 31 23C31 28.5 26 32.5 20 32.5C14 32.5 9 28.5 9 23C9 19 11 16 14.5 13.5C18 11 20 7.5 20 7.5Z"
            fill="#FCE7F3"
            stroke="#BE185D"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d="M20 12C16.5 15 14.5 18.5 14.5 23C14.5 27 17 30.5 20 32.5M20 12C23.5 15 25.5 18.5 25.5 23C25.5 27 23 30.5 20 32.5"
            stroke="#F472B6"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <path
            d="M18.5 7.5L20 5L21.5 7.5"
            stroke="#15803D"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'carrot':
      return (
        <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
          <path
            d="M27.5 12.5C29.5 14.5 29.5 17.5 27.5 19.5L14.5 31.5C13 33 10.5 33 9.5 31.5C8.5 30 8.5 27.8 10 26.5L21 13C23 11 25.5 10.5 27.5 12.5Z"
            fill="#FFEDD5"
            stroke="#EA580C"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d="M27 12.5L31 7M27 12.5L33 11M27 12.5L27 6.5"
            stroke="#15803D"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d="M20 18L22.5 20.5M15.5 22.5L18 25"
            stroke="#FB923C"
            strokeWidth="1.75"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'mushroom':
      return (
        <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
          <path
            d="M8.5 21.5C8.5 14.5 13.5 9.5 20 9.5C26.5 9.5 31.5 14.5 31.5 21.5C31.5 22.6 30.6 23.5 29.5 23.5H10.5C9.4 23.5 8.5 22.6 8.5 21.5Z"
            fill="#F1F5F9"
            stroke="#475569"
            strokeWidth="2"
          />
          <path
            d="M16.5 23.5V29.5C16.5 31 17.7 32 19.2 32H20.8C22.3 32 23.5 31 23.5 29.5V23.5"
            fill="#FFFFFF"
            stroke="#475569"
            strokeWidth="2"
          />
          <circle cx="15" cy="16" r="1.5" fill="#94A3B8" />
          <circle cx="24" cy="17.5" r="1.2" fill="#94A3B8" />
        </svg>
      );
    case 'cauliflower':
      return (
        <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
          <path
            d="M13 24C10 23.5 8.5 20.5 9.5 17.8C10.2 15.8 12 14.8 13.5 14.8C14 11.8 16.8 9.5 20 9.5C23.2 9.5 26 11.8 26.5 14.8C28 14.8 29.8 15.8 30.5 17.8C31.5 20.5 30 23.5 27 24"
            fill="#F8FAFC"
            stroke="#475569"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M12.5 23.5C13 27.5 16 31 20 31C24 31 27 27.5 27.5 23.5C25 25.5 22.5 25.5 20 24.5C17.5 25.5 15 25.5 12.5 23.5Z"
            fill="#DCFCE7"
            stroke="#15803D"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d="M16.5 17.5C17.5 16.5 19.5 16.5 20.5 17.5M20.5 15C21.5 14 23 14.5 23.5 15.5"
            stroke="#94A3B8"
            strokeWidth="1.75"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'ginger':
      return (
        <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
          <path
            d="M11 26.5C8.5 24.5 9 20.5 11.8 19.2C14.2 18 16.5 18.5 18 16.5C19.5 14.5 19.5 11.5 22 10.2C24.5 9 27.5 10.5 27.8 13.2C28 15 27 16.8 28.5 17.5C31 18.5 32.5 21 31.2 23.5C30 25.8 27 25.5 25 26.8C23.5 27.8 22.5 30 19.8 30.2C16.8 30.5 13.5 28.5 11 26.5Z"
            fill="#FEF3C7"
            stroke="#A16207"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d="M16.5 22C18 22.5 19.5 22 20.5 21M23.5 15.5C24.5 15.8 25.2 16.5 25.5 17.5"
            stroke="#CA8A04"
            strokeWidth="1.75"
            strokeLinecap="round"
          />
        </svg>
      );
  }
};
