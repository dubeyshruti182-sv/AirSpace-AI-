import React, { useState, useEffect } from 'react';
import {
  ArrowLeft,
  Sparkles,
  Search,
  SlidersHorizontal,
  X,
  ShoppingBag,
  ArrowRight,
  TrendingDown,
  TrendingUp,
  Star,
  Clock,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { furnitureService, FURNITURE_CATEGORIES } from '../services/furnitureService';
import { Product, FurnitureCategory } from '../types';
import { FurnitureCard } from '../components/FurnitureCard';

export const FurniturePage: React.FC = () => {
  const { setCurrentPage, cartItemCount, navigateToCart } = useApp();

  // Filter States
  const [selectedCategory, setSelectedCategory] = useState<FurnitureCategory | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortOption, setSortOption] = useState<'featured' | 'price_asc' | 'price_desc' | 'rating' | 'newest'>('featured');
  const [minPrice, setMinPrice] = useState<number | undefined>(undefined);
  const [maxPrice, setMaxPrice] = useState<number | undefined>(undefined);
  const [showFiltersModal, setShowFiltersModal] = useState(false);

  // Data States
  const [furnitureList, setFurnitureList] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    setIsLoading(true);

    const loadData = async () => {
      const items = await furnitureService.getFurnitureList({
        category: selectedCategory === 'all' ? undefined : selectedCategory,
        search: searchQuery.trim() || undefined,
        sort: sortOption === 'featured' ? undefined : sortOption,
        minPrice,
        maxPrice,
      });

      if (isMounted) {
        setFurnitureList(items);
        setIsLoading(false);
      }
    };

    const debounceTimer = setTimeout(() => {
      loadData();
    }, 150);

    return () => {
      isMounted = false;
      clearTimeout(debounceTimer);
    };
  }, [selectedCategory, searchQuery, sortOption, minPrice, maxPrice]);

  const handlePricePreset = (min?: number, max?: number) => {
    setMinPrice(min);
    setMaxPrice(max);
  };

  const clearAllFilters = () => {
    setSelectedCategory('all');
    setSearchQuery('');
    setSortOption('featured');
    setMinPrice(undefined);
    setMaxPrice(undefined);
  };

  const hasActiveFilters =
    selectedCategory !== 'all' ||
    searchQuery.trim() !== '' ||
    sortOption !== 'featured' ||
    minPrice !== undefined ||
    maxPrice !== undefined;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12 pb-28 md:pb-20 space-y-8 animate-in fade-in duration-300">
      {/* Header */}
      <div className="space-y-4">
        <button
          type="button"
          onClick={() => setCurrentPage('home')}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#797167] hover:text-[#1E1B18] transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Home</span>
        </button>

        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider text-[#B28B67] uppercase mb-1">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Architectural Marketplace</span>
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl font-bold tracking-tight text-[#1E1B18]">
              Furniture Collection
            </h1>
            <p className="text-xs sm:text-sm text-[#797167] mt-1 max-w-xl leading-relaxed">
              Curated architectural pieces, tactile textiles, and organic accents crafted for modern minimalist sanctuaries.
            </p>
          </div>

          {/* Quick Cart button if items in cart */}
          {cartItemCount > 0 && (
            <button
              type="button"
              onClick={navigateToCart}
              className="inline-flex items-center gap-2.5 px-4 py-2.5 rounded-2xl bg-[#1E1B18] text-white text-xs font-semibold hover:bg-[#332F2A] transition-all shadow-md active:scale-98 self-start sm:self-auto shrink-0"
            >
              <ShoppingBag className="w-4 h-4 text-[#B28B67]" />
              <span>Cart ({cartItemCount})</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Search & Sort Controls Bar */}
      <div className="p-4 rounded-3xl bg-[#F4EFEB] border border-[#E6DFD5] space-y-4 shadow-2xs">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          {/* Search Input */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#797167] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search sofas, travertine, oak tables, floor lamps..."
              className="w-full pl-10 pr-9 py-2.5 rounded-xl bg-white border border-[#E6DFD5] text-xs sm:text-sm text-[#1E1B18] placeholder:text-[#A0988E] focus:outline-none focus:border-[#B28B67] focus:ring-1 focus:ring-[#B28B67] transition-all"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#797167] hover:text-[#1E1B18]"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Sort Dropdown */}
          <div className="flex items-center gap-2 shrink-0">
            <span className="text-xs text-[#797167] font-medium hidden sm:inline-block">
              Sort by:
            </span>
            <select
              value={sortOption}
              onChange={(e) => setSortOption(e.target.value as any)}
              className="py-2.5 px-3 rounded-xl bg-white border border-[#E6DFD5] text-xs font-semibold text-[#1E1B18] focus:outline-none focus:border-[#B28B67] cursor-pointer"
            >
              <option value="featured">Featured Collection</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="rating">Highest Rated</option>
              <option value="newest">Newest Arrivals</option>
            </select>

            <button
              type="button"
              onClick={() => setShowFiltersModal(!showFiltersModal)}
              className={`p-2.5 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 transition-colors ${
                minPrice !== undefined || maxPrice !== undefined
                  ? 'bg-[#1E1B18] text-white border-[#1E1B18]'
                  : 'bg-white text-[#1E1B18] border-[#E6DFD5] hover:bg-[#EFE9E2]'
              }`}
            >
              <SlidersHorizontal className="w-4 h-4" />
              <span className="hidden sm:inline">Price Filter</span>
            </button>
          </div>
        </div>

        {/* Collapsible Price Filter Tray */}
        {showFiltersModal && (
          <div className="pt-3 border-t border-[#E6DFD5] flex flex-wrap items-center justify-between gap-3 animate-in fade-in duration-200">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs text-[#797167] font-medium mr-1">Price Range:</span>
              <button
                type="button"
                onClick={() => handlePricePreset(undefined, 10000)}
                className={`px-3 py-1 rounded-lg text-xs font-medium border transition-colors ${
                  maxPrice === 10000 && minPrice === undefined
                    ? 'bg-[#1E1B18] text-white border-[#1E1B18]'
                    : 'bg-white text-[#797167] border-[#E6DFD5] hover:text-[#1E1B18]'
                }`}
              >
                Under ₹10k
              </button>
              <button
                type="button"
                onClick={() => handlePricePreset(10000, 25000)}
                className={`px-3 py-1 rounded-lg text-xs font-medium border transition-colors ${
                  minPrice === 10000 && maxPrice === 25000
                    ? 'bg-[#1E1B18] text-white border-[#1E1B18]'
                    : 'bg-white text-[#797167] border-[#E6DFD5] hover:text-[#1E1B18]'
                }`}
              >
                ₹10k - ₹25k
              </button>
              <button
                type="button"
                onClick={() => handlePricePreset(25000, 50000)}
                className={`px-3 py-1 rounded-lg text-xs font-medium border transition-colors ${
                  minPrice === 25000 && maxPrice === 50000
                    ? 'bg-[#1E1B18] text-white border-[#1E1B18]'
                    : 'bg-white text-[#797167] border-[#E6DFD5] hover:text-[#1E1B18]'
                }`}
              >
                ₹25k - ₹50k
              </button>
              <button
                type="button"
                onClick={() => handlePricePreset(50000, undefined)}
                className={`px-3 py-1 rounded-lg text-xs font-medium border transition-colors ${
                  minPrice === 50000 && maxPrice === undefined
                    ? 'bg-[#1E1B18] text-white border-[#1E1B18]'
                    : 'bg-white text-[#797167] border-[#E6DFD5] hover:text-[#1E1B18]'
                }`}
              >
                ₹50k+
              </button>
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearAllFilters}
                className="text-xs text-red-600 hover:text-red-700 font-medium underline"
              >
                Reset All Filters
              </button>
            )}
          </div>
        )}
      </div>

      {/* Category Filter Pills (All 12 Categories) */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        <button
          type="button"
          onClick={() => setSelectedCategory('all')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
            selectedCategory === 'all'
              ? 'bg-[#1E1B18] text-white shadow-sm'
              : 'bg-[#F4EFEB] hover:bg-[#EFE9E2] text-[#1E1B18] border border-[#E6DFD5]'
          }`}
        >
          All Items
        </button>
        {FURNITURE_CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setSelectedCategory(cat.id)}
            className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
              selectedCategory === cat.id
                ? 'bg-[#1E1B18] text-white shadow-sm'
                : 'bg-[#F4EFEB] hover:bg-[#EFE9E2] text-[#1E1B18] border border-[#E6DFD5]'
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Furniture Grid & Count */}
      <div className="space-y-4">
        <div className="flex items-center justify-between text-xs text-[#797167]">
          <span>
            Showing <strong className="text-[#1E1B18] font-semibold">{furnitureList.length}</strong> architectural pieces
          </span>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearAllFilters}
              className="text-[#B28B67] hover:underline font-medium"
            >
              Clear filters
            </button>
          )}
        </div>

        {isLoading ? (
          <div className="py-24 flex flex-col items-center justify-center gap-3">
            <div className="w-8 h-8 border-2 border-[#1E1B18] border-t-transparent rounded-full animate-spin" />
            <span className="text-xs font-medium text-[#797167]">Retrieving verified inventory...</span>
          </div>
        ) : furnitureList.length === 0 ? (
          <div className="py-20 text-center rounded-3xl border border-dashed border-[#D8CCBE] bg-[#F4EFEB]/40 space-y-3">
            <p className="text-base font-serif font-bold text-[#1E1B18]">No products match your selection</p>
            <p className="text-xs text-[#797167] max-w-sm mx-auto">
              Try adjusting your search keywords, price thresholds, or category filter to discover other pieces.
            </p>
            <button
              type="button"
              onClick={clearAllFilters}
              className="mt-2 px-4 py-2 rounded-xl bg-[#1E1B18] text-white text-xs font-medium hover:bg-[#332F2A] transition-colors"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {furnitureList.map((item) => (
              <FurnitureCard key={item.id} furniture={item} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
