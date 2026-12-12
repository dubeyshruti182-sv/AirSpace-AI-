import React, { useState } from 'react';
import { Furniture } from '../types';
import { ArrowUpRight, Star, ShoppingBag, Check } from 'lucide-react';
import { useApp } from '../context/AppContext';

interface FurnitureCardProps {
  furniture: Furniture;
}

export const FurnitureCard: React.FC<FurnitureCardProps> = ({ furniture }) => {
  const { navigateToFurnitureDetails, addToCart } = useApp();
  const [isAdding, setIsAdding] = useState(false);
  const [justAdded, setJustAdded] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleAddToCart = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isAdding) return;

    try {
      setIsAdding(true);
      setErrorMsg(null);
      await addToCart(furniture.id, 1);
      setJustAdded(true);
      setTimeout(() => setJustAdded(false), 2000);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Could not add to cart');
      setTimeout(() => setErrorMsg(null), 3000);
    } finally {
      setIsAdding(false);
    }
  };

  const isOutOfStock = furniture.stock <= 0;

  return (
    <div
      onClick={() => navigateToFurnitureDetails(furniture.id)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === 'Enter' && navigateToFurnitureDetails(furniture.id)}
      className="group bg-[#FAF8F5] border border-[#E6DFD5] hover:border-[#D5C9BC] rounded-3xl overflow-hidden transition-all duration-300 hover:shadow-xl flex flex-col justify-between cursor-pointer text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#B28B67]"
    >
      <div>
        {/* Product Image */}
        <div className="aspect-4/3 w-full bg-[#EFE9E2] overflow-hidden relative">
          <img
            src={furniture.imageUrl}
            alt={furniture.name}
            className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
            loading="lazy"
          />
          <div className="absolute top-3 left-3 flex items-center gap-1.5">
            <span className="px-2.5 py-1 rounded-full bg-white/95 backdrop-blur-xs text-[10px] font-semibold text-[#1E1B18] uppercase tracking-wider shadow-2xs">
              {furniture.category.replace('_', ' ')}
            </span>
          </div>

          <div className="absolute top-3 right-3">
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-xs text-[11px] font-semibold text-white">
              <Star className="w-3 h-3 fill-[#F4B400] text-[#F4B400]" />
              <span>{furniture.rating.toFixed(1)}</span>
            </span>
          </div>

          {furniture.stock <= 5 && !isOutOfStock && (
            <div className="absolute bottom-2.5 left-2.5">
              <span className="px-2 py-0.5 rounded-md bg-amber-600/90 backdrop-blur-xs text-white text-[10px] font-medium tracking-wide">
                Only {furniture.stock} left
              </span>
            </div>
          )}

          {isOutOfStock && (
            <div className="absolute inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center">
              <span className="px-3 py-1 rounded-full bg-red-600 text-white text-xs font-semibold tracking-wider uppercase">
                Out of Stock
              </span>
            </div>
          )}
        </div>

        {/* Product Info */}
        <div className="p-5 space-y-2">
          <div className="text-[11px] font-medium text-[#797167] tracking-wide truncate">
            {furniture.style || 'Architectural Modern'}
          </div>
          <h3 className="font-serif text-lg font-bold text-[#1E1B18] group-hover:text-[#B28B67] transition-colors leading-snug line-clamp-1">
            {furniture.name}
          </h3>
          <div className="flex items-baseline justify-between pt-1">
            <div className="text-base font-semibold text-[#1E1B18]">
              {furniture.formattedPrice || `₹${furniture.price.toLocaleString('en-IN')}`}
            </div>
            <span className="text-[11px] text-[#797167]">
              {furniture.stock > 0 ? `${furniture.stock} in stock` : 'Out of stock'}
            </span>
          </div>

          {errorMsg && (
            <p className="text-[11px] text-red-600 font-medium pt-1 animate-in fade-in duration-200">
              {errorMsg}
            </p>
          )}
        </div>
      </div>

      {/* Buttons */}
      <div className="px-5 pb-5 pt-0 grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={handleAddToCart}
          disabled={isAdding || isOutOfStock}
          className={`py-2.5 px-3 rounded-xl text-xs font-semibold transition-all duration-200 inline-flex items-center justify-center gap-1.5 shadow-2xs ${
            justAdded
              ? 'bg-emerald-600 text-white'
              : isOutOfStock
              ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
              : 'bg-[#1E1B18] hover:bg-[#332F2A] text-white active:scale-98'
          }`}
        >
          {isAdding ? (
            <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
          ) : justAdded ? (
            <>
              <Check className="w-3.5 h-3.5" />
              <span>Added</span>
            </>
          ) : (
            <>
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>Add to Cart</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            navigateToFurnitureDetails(furniture.id);
          }}
          className="py-2.5 px-3 rounded-xl bg-[#F4EFEB] hover:bg-[#EAE2D8] text-[#1E1B18] text-xs font-semibold transition-all duration-200 inline-flex items-center justify-center gap-1 shadow-2xs group/btn"
        >
          <span>View Details</span>
          <ArrowUpRight className="w-3.5 h-3.5 transition-transform group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5" />
        </button>
      </div>
    </div>
  );
};
