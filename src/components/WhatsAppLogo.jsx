import React from 'react';

export default function WhatsAppLogo({ className = 'w-4 h-4' }) {
  return (
    <img
      src="/icons/payments/whatsapp.jpg"
      alt=""
      aria-hidden="true"
      className={`${className} object-cover rounded-full shrink-0`}
    />
  );
}
