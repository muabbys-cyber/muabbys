import React from 'react';

const ROOMS = [
  { id: 'top', name: 'Lookbook' },
  { id: 'shoe-rack', name: 'Shoe Rack' },
  { id: 'occasions', name: 'Occasions' },
  { id: 'collection', name: 'Catalog' },
  { id: 'craft', name: 'Retail / Bulk' },
  { id: 'wholesale', name: 'Wholesale' },
  { id: 'lookbook', name: 'Reviews' },
  { id: 'house', name: 'Contact' },
];

export default function RoomGuide({ activeRoom, onJumpTo }) {
  return (
    <aside
      aria-label="Storefront Section Guide"
      className="fixed right-5 top-1/2 -translate-y-1/2 z-40 hidden xl:flex flex-col items-end gap-3"
    >
      {ROOMS.map((room) => {
        const active = activeRoom === room.id;
        return (
          <button
            key={room.id}
            onClick={() => onJumpTo(room.id)}
            className="group flex items-center gap-2.5 cursor-pointer py-0.5"
          >
            <span
              className={`text-[11px] font-semibold tracking-wide transition-all duration-300 px-2 py-0.5 rounded-sm ${
                active
                  ? 'opacity-100 bg-white/95 text-[#0C4A6E] border border-slate-200 shadow-xs translate-x-0'
                  : 'opacity-0 group-hover:opacity-95 bg-white/90 text-slate-700 border border-slate-200 translate-x-2 group-hover:translate-x-0'
              }`}
            >
              {room.name}
            </span>
            <span
              className={`block rounded-full transition-all duration-300 ${
                active
                  ? 'w-2.5 h-2.5 bg-[#FFD400] ring-2 ring-[#0B2E52]/50'
                  : 'w-1.5 h-1.5 bg-[#0C4A6E]/35 group-hover:bg-[#2B9FD9]'
              }`}
            />
          </button>
        );
      })}
    </aside>
  );
}
