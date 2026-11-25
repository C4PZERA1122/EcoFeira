import React from 'react';
import { Vendor } from '../../types';
import { Store, Star, Award } from 'lucide-react';

interface VendorSelectorProps {
  vendors: Vendor[];
  selectedVendorId: string | 'all';
  onSelectVendor: (vendorId: string | 'all') => void;
}

export const VendorSelector: React.FC<VendorSelectorProps> = ({
  vendors,
  selectedVendorId,
  onSelectVendor,
}) => {
  return (
    <div id="bancas-section" className="mb-6 scroll-mt-20">
      <div className="flex items-center justify-between mb-2.5">
        <span className="text-xs font-semibold text-stone-700 flex items-center gap-1.5">
          <Store className="w-3.5 h-3.5 text-emerald-800" />
          <span>Bancas e feirantes locais:</span>
        </span>
        <span className="text-xs text-stone-400">
          {vendors.length} bancas
        </span>
      </div>

      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none w-full max-w-full">
        {/* All Stalls Pill */}
        <button
          id="vendor-filter-all"
          type="button"
          onClick={() => onSelectVendor('all')}
          className={`shrink-0 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer flex items-center gap-2 ${
            selectedVendorId === 'all'
              ? 'bg-emerald-900 text-white shadow-2xs'
              : 'bg-white border border-stone-200/90 text-stone-700 hover:bg-stone-50'
          }`}
        >
          <span>🧺</span>
          <span>Todas as Bancas</span>
        </button>

        {vendors.map((vendor) => {
          const isSelected = selectedVendorId === vendor.id;
          return (
            <button
              key={vendor.id}
              id={`vendor-filter-${vendor.id}`}
              type="button"
              onClick={() => onSelectVendor(vendor.id)}
              className={`shrink-0 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer flex items-center gap-2 ${
                isSelected
                  ? 'bg-emerald-900 text-white shadow-2xs'
                  : 'bg-white border border-stone-200/90 text-stone-700 hover:bg-stone-50'
              }`}
            >
              <span>{vendor.avatarEmoji}</span>
              <span>{vendor.name}</span>
              <span className={`text-[11px] font-normal ${isSelected ? 'text-emerald-200' : 'text-stone-400'}`}>
                ({vendor.stallNumber.split('-')[0].trim()})
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
