import React from 'react';
import { Product, Vendor } from '../../types';
import { Plus, Minus, Check, Leaf, HeartHandshake, Lock } from 'lucide-react';

interface ProductCardProps {
  product: Product;
  vendor?: Vendor;
  quantityInCart: number;
  onAddToCart: (product: Product) => void;
  onRemoveFromCart: (productId: string) => void;
  isLoggedIn?: boolean;
  onRequireLogin?: () => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  vendor,
  quantityInCart,
  onAddToCart,
  onRemoveFromCart,
  isLoggedIn = false,
  onRequireLogin,
}) => {
  const percentReserved = Math.min(
    100,
    Math.round((product.currentReservedKg / product.harvestLimitKg) * 100)
  );

  return (
    <div
      id={`product-card-${product.id}`}
      className="bg-white rounded-2xl border border-stone-200/90 shadow-2xs hover:shadow-xs transition-all flex flex-col justify-between overflow-hidden group hover:border-stone-300"
    >
      <div className="p-4 sm:p-5">
        {/* Header: Produce Icon + Quiet Unboxed Metadata */}
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="w-13 h-13 rounded-2xl bg-[#FAF8F5] border border-stone-200/70 flex items-center justify-center text-3xl group-hover:scale-105 transition-transform shrink-0 shadow-2xs">
            {product.imageEmoji}
          </div>

          <div className="text-right text-xs space-y-0.5">
            {product.isOrganic && (
              <div className="text-emerald-800 font-semibold flex items-center justify-end gap-1 text-[11px]">
                <Leaf className="w-3 h-3 text-emerald-600" />
                <span>Orgânico</span>
              </div>
            )}
            {product.isFamilyFarm && (
              <div className="text-stone-500 font-medium text-[10px]">
                Agricultura familiar
              </div>
            )}
          </div>
        </div>

        {/* Product Title and Vendor */}
        <h3 className="font-serif font-bold text-stone-900 text-base leading-snug group-hover:text-emerald-950 transition-colors">
          {product.name}
        </h3>

        {vendor && (
          <p className="text-xs text-stone-600 font-medium mt-1 flex items-center gap-1.5">
            <span className="text-stone-400">por</span>
            <span className="font-semibold text-stone-800 truncate">{vendor.name}</span>
            <span className="text-stone-300">·</span>
            <span className="text-stone-500 text-[11px] truncate">{vendor.community.split('-')[0].trim()}</span>
          </p>
        )}

        <p className="text-xs text-stone-500 mt-2 line-clamp-2 leading-relaxed">
          {product.description}
        </p>

        {product.harvestNotice && (
          <div className="mt-3 text-[11px] text-stone-600 bg-[#FAF8F5] px-2.5 py-1.5 rounded-lg border border-stone-200/60 flex items-center gap-1.5">
            <span className="text-emerald-700 font-bold">🌿</span>
            <span className="truncate">{product.harvestNotice}</span>
          </div>
        )}

        {percentReserved > 80 && (
          <div className="mt-2.5 text-[11px] text-amber-800 font-medium">
            ⚠️ Poucas unidades restantes para colheita
          </div>
        )}
      </div>

      {/* Footer: Price & Add to Cart Controls */}
      <div className="p-4 sm:p-5 pt-3.5 border-t border-stone-100 bg-[#FCFBF8] flex items-center justify-between">
        <div>
          <span className="text-[11px] text-stone-500 block">Preço do feirante:</span>
          <div className="font-serif font-bold text-stone-900 text-lg tabular-nums">
            R$ {product.price.toFixed(2).replace('.', ',')}
            <span className="text-xs font-sans font-normal text-stone-500"> / {product.unit}</span>
          </div>
        </div>

        {!isLoggedIn ? (
          <button
            id={`add-to-cart-btn-${product.id}`}
            onClick={onRequireLogin || (() => onAddToCart(product))}
            className="flex items-center gap-1.5 bg-stone-100 hover:bg-emerald-50 text-stone-700 hover:text-emerald-900 border border-stone-200 hover:border-emerald-300 px-3 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer shadow-2xs"
            title="Faça login para reservar este alimento fresco"
          >
            <Lock className="w-3.5 h-3.5 text-stone-500" />
            <span>Entrar p/ Reservar</span>
          </button>
        ) : quantityInCart === 0 ? (
          <button
            id={`add-to-cart-btn-${product.id}`}
            onClick={() => onAddToCart(product)}
            className="flex items-center gap-1.5 bg-emerald-800 hover:bg-emerald-900 text-white px-3.5 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer shadow-2xs"
          >
            <Plus className="w-4 h-4" />
            <span>Reservar</span>
          </button>
        ) : (
          <div className="flex items-center gap-1.5 bg-emerald-50 text-emerald-900 rounded-xl p-1 border border-emerald-300">
            <button
              id={`remove-cart-btn-${product.id}`}
              onClick={() => onRemoveFromCart(product.id)}
              className="w-7 h-7 rounded-lg flex items-center justify-center hover:bg-emerald-100 text-emerald-900 transition cursor-pointer"
              title="Diminuir"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>
            <span className="text-xs font-black px-1.5 min-w-5 text-center tabular-nums">
              {quantityInCart}
            </span>
            <button
              id={`increment-cart-btn-${product.id}`}
              onClick={() => onAddToCart(product)}
              className="w-7 h-7 rounded-lg flex items-center justify-center bg-emerald-800 hover:bg-emerald-900 text-white transition cursor-pointer"
              title="Aumentar"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
