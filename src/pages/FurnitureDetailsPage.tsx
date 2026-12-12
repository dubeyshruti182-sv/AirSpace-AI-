import React, { useState, useEffect } from 'react';
import {
  ArrowLeft,
  Sparkles,
  Ruler,
  Layers,
  Palette,
  Eye,
  Check,
  Info,
  Star,
  Truck,
  Plus,
  Minus,
  ShoppingBag,
  Zap,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { furnitureService } from '../services/furnitureService';
import { Product } from '../types';

export const FurnitureDetailsPage: React.FC = () => {
  const {
    selectedFurnitureId,
    setCurrentPage,
    currentDesignSession,
    addToCart,
    navigateToCheckout,
    navigateToCart,
  } = useApp();

  const [furniture, setFurniture] = useState<Product | null>(null);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [selectedQuantity, setSelectedQuantity] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [isAdding, setIsAdding] = useState(false);
  const [justAdded, setJustAdded] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [aiPlacementNotice, setAiPlacementNotice] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;
    setIsLoading(true);
    setSelectedQuantity(1);
    setJustAdded(false);
    setErrorMessage(null);
    setAiPlacementNotice(null);

    const loadItem = async () => {
      if (!selectedFurnitureId) {
        setIsLoading(false);
        return;
      }
      const item = await furnitureService.getFurnitureById(selectedFurnitureId);
      if (isMounted) {
        setFurniture(item);
        setIsLoading(false);
      }
    };

    loadItem();
    return () => {
      isMounted = false;
    };
  }, [selectedFurnitureId]);

  const handleIncrement = () => {
    if (!furniture) return;
    if (selectedQuantity < furniture.stock) {
      setSelectedQuantity((prev) => prev + 1);
    }
  };

  const handleDecrement = () => {
    if (selectedQuantity > 1) {
      setSelectedQuantity((prev) => prev - 1);
    }
  };

  const handleAddToCart = async () => {
    if (!furniture || isAdding || furniture.stock <= 0) return;
    try {
      setIsAdding(true);
      setErrorMessage(null);
      await addToCart(furniture.id, selectedQuantity);
      setJustAdded(true);
      setTimeout(() => setJustAdded(false), 3000);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Could not add to cart.');
    } finally {
      setIsAdding(false);
    }
  };

  const handleBuyNow = async () => {
    if (!furniture || isAdding || furniture.stock <= 0) return;
    try {
      setIsAdding(true);
      setErrorMessage(null);
      await addToCart(furniture.id, selectedQuantity);
      navigateToCheckout();
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Could not proceed to checkout.');
      setIsAdding(false);
    }
  };

  const handleAddToMyRoomDesign = () => {
    if (!furniture) return;
    const res = furnitureService.prepareAddToDesign(
      furniture.id,
      currentDesignSession?.title
    );
    setAiPlacementNotice(res.message);
  };

  if (isLoading) {
    return (
      <div className="py-24 flex flex-col items-center justify-center gap-3">
        <div className="w-8 h-8 border-2 border-[#1E1B18] border-t-transparent rounded-full animate-spin" />
        <span className="text-xs font-medium text-[#797167]">Loading product specifications...</span>
      </div>
    );
  }

  if (!furniture) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center space-y-4">
        <h2 className="font-serif text-2xl font-bold text-[#1E1B18]">Product Not Found</h2>
        <p className="text-xs text-[#797167]">The requested furniture item could not be retrieved from catalogue.</p>
        <button
          onClick={() => setCurrentPage('furniture')}
          className="px-5 py-2.5 rounded-xl bg-[#1E1B18] text-white text-xs font-semibold"
        >
          Back to Catalogue
        </button>
      </div>
    );
  }

  const galleryImages = furniture.images && furniture.images.length > 0
    ? furniture.images
    : [furniture.imageUrl];
  const currentImage = galleryImages[activeImageIndex] || furniture.imageUrl;
  const isOutOfStock = furniture.stock <= 0;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-12 pb-28 md:pb-20 space-y-10 animate-in fade-in duration-300">
      {/* Navigation Breadcrumb */}
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => setCurrentPage('furniture')}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#797167] hover:text-[#1E1B18] transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Furniture Catalogue</span>
        </button>

        <span className="text-xs text-[#797167] uppercase tracking-wider font-semibold">
          {furniture.category.replace('_', ' ')}
        </span>
      </div>

      {/* Main Product Showcase Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12 items-start">
        {/* Large Product Image Gallery */}
        <div className="space-y-4 sticky top-20">
          <div className="rounded-3xl overflow-hidden bg-[#EFE9E2] border border-[#E6DFD5] shadow-lg relative aspect-4/3 sm:aspect-square w-full">
            <img
              src={currentImage}
              alt={furniture.name}
              className="w-full h-full object-cover transition-all duration-300"
            />
            <div className="absolute top-4 left-4">
              <span className="px-3 py-1.5 rounded-full bg-white/95 backdrop-blur-xs text-xs font-semibold text-[#1E1B18] uppercase tracking-wider shadow-sm">
                {furniture.category.replace('_', ' ')}
              </span>
            </div>

            <div className="absolute top-4 right-4">
              <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-black/60 backdrop-blur-xs text-xs font-semibold text-white shadow-sm">
                <Star className="w-3.5 h-3.5 fill-[#F4B400] text-[#F4B400]" />
                <span>{furniture.rating.toFixed(1)}</span>
                <span className="text-white/80">({furniture.reviewCount})</span>
              </span>
            </div>
          </div>

          {/* Thumbnails if multiple images */}
          {galleryImages.length > 1 && (
            <div className="flex items-center gap-3 overflow-x-auto pb-1">
              {galleryImages.map((img, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setActiveImageIndex(idx)}
                  className={`w-18 h-18 rounded-2xl overflow-hidden border-2 transition-all shrink-0 ${
                    activeImageIndex === idx
                      ? 'border-[#B28B67] shadow-sm scale-102'
                      : 'border-transparent opacity-70 hover:opacity-100'
                  }`}
                >
                  <img src={img} alt={`View ${idx + 1}`} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product Details & Purchase Actions */}
        <div className="space-y-6">
          <div className="space-y-2">
            <div className="text-xs font-semibold text-[#B28B67] uppercase tracking-wider">
              {furniture.style}
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl font-bold tracking-tight text-[#1E1B18]">
              {furniture.name}
            </h1>
            <div className="flex items-baseline gap-4 pt-1">
              <div className="text-3xl font-bold text-[#1E1B18]">
                {furniture.formattedPrice || `₹${furniture.price.toLocaleString('en-IN')}`}
              </div>
              <span className="text-xs text-[#797167]">Inclusive of all taxes</span>
            </div>
          </div>

          {/* Stock & Rating Status */}
          <div className="flex items-center gap-3">
            <span
              className={`px-3 py-1 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 ${
                isOutOfStock
                  ? 'bg-red-50 text-red-700 border border-red-200'
                  : furniture.stock <= 5
                  ? 'bg-amber-50 text-amber-800 border border-amber-200'
                  : 'bg-emerald-50 text-emerald-800 border border-emerald-200'
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  isOutOfStock ? 'bg-red-500' : furniture.stock <= 5 ? 'bg-amber-500' : 'bg-emerald-500'
                }`}
              />
              <span>
                {isOutOfStock
                  ? 'Out of Stock'
                  : furniture.stock <= 5
                  ? `Low Stock • Only ${furniture.stock} left`
                  : `In Stock • ${furniture.stock} units available`}
              </span>
            </span>

            <span className="text-xs text-[#797167]">
              ⭐ {furniture.rating.toFixed(1)} rating ({furniture.reviewCount} customer reviews)
            </span>
          </div>

          <p className="text-sm text-[#797167] leading-relaxed">
            {furniture.description}
          </p>

          {/* Specifications Card */}
          <div className="space-y-3 pt-1">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#1E1B18]">
              Architectural Specifications
            </h3>

            <div className="rounded-2xl bg-[#F4EFEB] border border-[#E6DFD5] divide-y divide-[#E6DFD5] text-xs">
              <div className="p-3.5 flex items-center justify-between">
                <span className="text-[#797167] flex items-center gap-2">
                  <Ruler className="w-3.5 h-3.5 text-[#B28B67]" />
                  Dimensions
                </span>
                <span className="font-medium text-[#1E1B18] text-right">{furniture.dimensions}</span>
              </div>

              <div className="p-3.5 flex items-center justify-between">
                <span className="text-[#797167] flex items-center gap-2">
                  <Layers className="w-3.5 h-3.5 text-[#B28B67]" />
                  Material
                </span>
                <span className="font-medium text-[#1E1B18] text-right">{furniture.material}</span>
              </div>

              <div className="p-3.5 flex items-center justify-between">
                <span className="text-[#797167] flex items-center gap-2">
                  <Palette className="w-3.5 h-3.5 text-[#B28B67]" />
                  Color Tone
                </span>
                <span className="font-medium text-[#1E1B18] text-right">{furniture.color}</span>
              </div>

              <div className="p-3.5 flex items-center justify-between">
                <span className="text-[#797167] flex items-center gap-2">
                  <Truck className="w-3.5 h-3.5 text-[#B28B67]" />
                  Delivery Info
                </span>
                <span className="font-medium text-[#1E1B18] text-right max-w-xs truncate">
                  {furniture.deliveryInfo || 'White-glove delivery within 3-5 business days'}
                </span>
              </div>
            </div>
          </div>

          {/* Quantity Selector */}
          {!isOutOfStock && (
            <div className="pt-2 flex items-center gap-4">
              <span className="text-xs font-semibold text-[#1E1B18] uppercase tracking-wider">
                Quantity:
              </span>
              <div className="inline-flex items-center rounded-xl bg-[#F4EFEB] border border-[#E6DFD5] p-1">
                <button
                  type="button"
                  onClick={handleDecrement}
                  disabled={selectedQuantity <= 1}
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-[#1E1B18] hover:bg-white disabled:opacity-30 transition-colors"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="w-10 text-center text-sm font-semibold text-[#1E1B18]">
                  {selectedQuantity}
                </span>
                <button
                  type="button"
                  onClick={handleIncrement}
                  disabled={selectedQuantity >= furniture.stock}
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-[#1E1B18] hover:bg-white disabled:opacity-30 transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
              <span className="text-xs text-[#797167]">
                Max {furniture.stock} units
              </span>
            </div>
          )}

          {errorMessage && (
            <div className="p-3.5 rounded-2xl bg-red-50 border border-red-200 text-red-800 text-xs font-medium">
              {errorMessage}
            </div>
          )}

          {/* Primary Action Buttons: Add to Cart & Buy Now */}
          <div className="pt-2 space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={handleAddToCart}
                disabled={isAdding || isOutOfStock}
                className={`py-3.5 px-5 rounded-2xl text-xs sm:text-sm font-semibold transition-all inline-flex items-center justify-center gap-2 shadow-sm ${
                  justAdded
                    ? 'bg-emerald-600 text-white'
                    : isOutOfStock
                    ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                    : 'bg-[#FAF8F5] hover:bg-[#F4EFEB] text-[#1E1B18] border border-[#E6DFD5] active:scale-98'
                }`}
              >
                {isAdding ? (
                  <div className="w-4 h-4 border-2 border-[#1E1B18] border-t-transparent rounded-full animate-spin" />
                ) : justAdded ? (
                  <>
                    <Check className="w-4 h-4" />
                    <span>Added to Cart!</span>
                  </>
                ) : (
                  <>
                    <ShoppingBag className="w-4 h-4 text-[#B28B67]" />
                    <span>Add to Cart</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleBuyNow}
                disabled={isAdding || isOutOfStock}
                className={`py-3.5 px-5 rounded-2xl text-xs sm:text-sm font-semibold transition-all inline-flex items-center justify-center gap-2 shadow-md ${
                  isOutOfStock
                    ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                    : 'bg-[#1E1B18] hover:bg-[#332F2A] text-white active:scale-98'
                }`}
              >
                <Zap className="w-4 h-4 text-[#B28B67]" />
                <span>Buy Now</span>
              </button>
            </div>

            {/* "Add to My Room Design" Future Feature Button */}
            <button
              type="button"
              onClick={handleAddToMyRoomDesign}
              className="w-full py-3.5 px-5 rounded-2xl bg-[#F4EFEB] hover:bg-[#EAE2D8] text-[#1E1B18] text-xs sm:text-sm font-semibold transition-all inline-flex items-center justify-center gap-2 border border-[#E6DFD5]"
            >
              <Sparkles className="w-4 h-4 text-[#B28B67]" />
              <span>Add to My Room Design</span>
            </button>

            {/* AI Placement Status Notice */}
            {aiPlacementNotice && (
              <div className="p-4 rounded-2xl bg-[#FAF8F5] border border-[#D8CCBE] text-xs text-[#1E1B18] space-y-1 animate-in fade-in duration-200">
                <div className="flex items-center gap-1.5 font-semibold text-[#B28B67]">
                  <Info className="w-4 h-4 shrink-0" />
                  <span>AI Spatial Feature Notice</span>
                </div>
                <p className="text-[#797167] leading-relaxed">
                  {aiPlacementNotice}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
