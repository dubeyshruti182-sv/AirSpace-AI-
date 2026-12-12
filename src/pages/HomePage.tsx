import React, { useState, useEffect } from 'react';
import {
  ArrowUpRight,
  Sparkles,
  Clock,
  ChevronRight,
  Trash2,
  Armchair,
  Compass,
  ArrowRight,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { roomService } from '../services/roomService';
import { furnitureService } from '../services/furnitureService';
import { designerService } from '../services/designerService';
import { DesignSession, Furniture, Designer } from '../types';
import { ASSETS } from '../assets';
import { FurnitureCard } from '../components/FurnitureCard';
import { DesignerCard } from '../components/DesignerCard';

export const HomePage: React.FC = () => {
  const {
    setCurrentPage,
    setCurrentDesignSession,
    setActiveUpload,
    setSelectedRoomType,
  } = useApp();
  const [recentDesigns, setRecentDesigns] = useState<DesignSession[]>([]);
  const [featuredFurniture, setFeaturedFurniture] = useState<Furniture[]>([]);
  const [featuredDesigners, setFeaturedDesigners] = useState<Designer[]>([]);

  useEffect(() => {
    setRecentDesigns(roomService.getRecentDesigns());

    const loadFeatured = async () => {
      const items = await furnitureService.getFurnitureList();
      setFeaturedFurniture(items.slice(0, 6));
      const designers = await designerService.getDesigners();
      setFeaturedDesigners(designers.slice(0, 2));
    };

    loadFeatured();
  }, []);

  const handleStartDesigning = () => {
    setActiveUpload(null);
    setSelectedRoomType(null);
    setCurrentPage('design_upload');
  };

  const handleOpenDesign = (design: DesignSession) => {
    setCurrentDesignSession(design);
    setCurrentPage('design_result');
  };

  const handleDeleteDesign = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    roomService.deleteDesign(id);
    setRecentDesigns(roomService.getRecentDesigns());
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-12 pb-24 md:pb-16 space-y-14">
      {/* Hero Intro */}
      <div className="text-center max-w-2xl mx-auto space-y-3">
        <div className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider text-[#B28B67] uppercase">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Spatial AI Studio</span>
        </div>
        <h1 className="font-serif text-3xl sm:text-5xl font-bold tracking-tight text-[#1E1B18] text-balance">
          Design your room
        </h1>
        <p className="text-sm sm:text-base text-[#797167] font-normal leading-relaxed text-balance">
          Upload a photo of your space and let AI transform it with refined architectural aesthetics, natural illumination, and bespoke material palettes.
        </p>
      </div>

      {/* Primary Hero Card / CTA */}
      <div
        onClick={handleStartDesigning}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => e.key === 'Enter' && handleStartDesigning()}
        className="group relative cursor-pointer overflow-hidden rounded-3xl bg-[#F4EFEB] border border-[#E6DFD5] transition-all duration-300 hover:shadow-2xl hover:border-[#D8CCBE] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#B28B67]"
      >
        <div className="relative aspect-16/9 sm:aspect-21/9 w-full overflow-hidden">
          <img
            src={ASSETS.heroInterior}
            alt="Interior design transformation preview"
            className="w-full h-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-103"
          />
          {/* Subtle gradient scrim */}
          <div className="absolute inset-0 bg-gradient-to-t from-[#1E1B18]/85 via-[#1E1B18]/40 to-transparent" />

          {/* Floating card content */}
          <div className="absolute inset-0 p-6 sm:p-10 flex flex-col justify-end">
            <div className="max-w-xl">
              <span className="text-[11px] font-sans font-semibold tracking-widest text-[#D8CCBE] uppercase">
                Studio Camera & Real Image Redesign
              </span>
              <h2 className="font-serif text-2xl sm:text-4xl font-bold text-white mt-1 mb-2 tracking-tight">
                Design Your Room
              </h2>
              <p className="text-xs sm:text-sm text-[#E2D9CE] leading-relaxed hidden sm:block mb-4">
                Capture any living area, bedroom, or office to generate high-fidelity spatial transformations preserving your room's geometry.
              </p>

              <div className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white text-[#1E1B18] text-xs sm:text-sm font-semibold shadow-lg group-hover:bg-[#FAF8F5] transition-all">
                <span>Begin Transformation</span>
                <ArrowUpRight className="w-4 h-4 text-[#B28B67] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Prominent Sections Grid: Furniture & Designers Entries */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        {/* Prominent Furniture Entry Card */}
        <div
          onClick={() => {
            setCurrentPage('furniture');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => e.key === 'Enter' && setCurrentPage('furniture')}
          className="group relative cursor-pointer overflow-hidden rounded-3xl bg-[#FAF8F5] border border-[#E6DFD5] hover:border-[#D5C9BC] transition-all duration-300 hover:shadow-xl p-6 sm:p-7 flex flex-col justify-between"
        >
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="w-12 h-12 rounded-2xl bg-[#F4EFEB] border border-[#E6DFD5] flex items-center justify-center text-[#B28B67] group-hover:bg-[#1E1B18] group-hover:text-white transition-colors duration-300">
                <Armchair className="w-6 h-6" />
              </div>
              <span className="text-[11px] font-semibold text-[#B28B67] uppercase tracking-wider bg-[#F4EFEB] px-2.5 py-1 rounded-full border border-[#E6DFD5]">
                10 Categories
              </span>
            </div>

            <div className="space-y-1.5">
              <h3 className="font-serif text-2xl font-bold text-[#1E1B18] group-hover:text-[#B28B67] transition-colors">
                Furniture Catalogue
              </h3>
              <p className="text-xs sm:text-sm text-[#797167] leading-relaxed">
                Discover architectural sofas, beds, travertine tables, statement lighting, and curated decor designed for quiet luxury interiors.
              </p>
            </div>
          </div>

          <div className="pt-6">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#1E1B18] group-hover:text-[#B28B67] transition-colors">
              <span>Explore Collection</span>
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </div>
          </div>
        </div>

        {/* Prominent Designers Entry Card */}
        <div
          onClick={() => {
            setCurrentPage('designers');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => e.key === 'Enter' && setCurrentPage('designers')}
          className="group relative cursor-pointer overflow-hidden rounded-3xl bg-[#FAF8F5] border border-[#E6DFD5] hover:border-[#D5C9BC] transition-all duration-300 hover:shadow-xl p-6 sm:p-7 flex flex-col justify-between"
        >
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="w-12 h-12 rounded-2xl bg-[#F4EFEB] border border-[#E6DFD5] flex items-center justify-center text-[#B28B67] group-hover:bg-[#1E1B18] group-hover:text-white transition-colors duration-300">
                <Compass className="w-6 h-6" />
              </div>
              <span className="text-[11px] font-semibold text-[#B28B67] uppercase tracking-wider bg-[#F4EFEB] px-2.5 py-1 rounded-full border border-[#E6DFD5]">
                Verified Architects
              </span>
            </div>

            <div className="space-y-1.5">
              <h3 className="font-serif text-2xl font-bold text-[#1E1B18] group-hover:text-[#B28B67] transition-colors">
                Interior Designers
              </h3>
              <p className="text-xs sm:text-sm text-[#797167] leading-relaxed">
                Collaborate with distinguished spatial stylists and residential architects specializing in modern, minimalist, and luxury environments.
              </p>
            </div>
          </div>

          <div className="pt-6">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#1E1B18] group-hover:text-[#B28B67] transition-colors">
              <span>View Designer Network</span>
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </div>
          </div>
        </div>
      </div>

      {/* Featured Furniture Horizontal Carousel */}
      {featuredFurniture.length > 0 && (
        <div className="space-y-5">
          <div className="flex items-center justify-between border-b border-[#E6DFD5] pb-3">
            <div>
              <h3 className="font-serif text-xl sm:text-2xl font-bold text-[#1E1B18] tracking-tight">
                Shop Furniture for Your Space
              </h3>
              <p className="text-xs text-[#797167]">
                Architectural pieces available in the AirSpace catalogue
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setCurrentPage('furniture');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1E1B18] hover:text-[#B28B67] transition-colors"
            >
              <span>View All Furniture</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* Horizontal product carousel */}
          <div className="flex gap-6 overflow-x-auto pb-4 scrollbar-none snap-x snap-mandatory -mx-4 px-4 sm:mx-0 sm:px-0">
            {featuredFurniture.map((item) => (
              <div
                key={item.id}
                className="w-[280px] sm:w-[320px] shrink-0 snap-start"
              >
                <FurnitureCard furniture={item} />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Featured Designers Preview */}
      {featuredDesigners.length > 0 && (
        <div className="space-y-5">
          <div className="flex items-center justify-between border-b border-[#E6DFD5] pb-3">
            <div>
              <h3 className="font-serif text-xl sm:text-2xl font-bold text-[#1E1B18] tracking-tight">
                Top Designers
              </h3>
              <p className="text-xs text-[#797167]">
                Verified spatial architects ready for consultations
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setCurrentPage('designers');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1E1B18] hover:text-[#B28B67] transition-colors"
            >
              <span>View All Designers</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {featuredDesigners.map((designer) => (
              <DesignerCard key={designer.id} designer={designer} />
            ))}
          </div>
        </div>
      )}

      {/* Recent Designs Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between border-b border-[#E6DFD5] pb-3">
          <div>
            <h3 className="font-serif text-xl sm:text-2xl font-bold text-[#1E1B18] tracking-tight">
              Recent Designs
            </h3>
            <p className="text-xs text-[#797167]">
              Saved architectural concepts and conversation revisions
            </p>
          </div>

          {recentDesigns.length > 0 && (
            <span className="text-xs text-[#797167]">
              {recentDesigns.length} {recentDesigns.length === 1 ? 'Design' : 'Designs'}
            </span>
          )}
        </div>

        {recentDesigns.length === 0 ? (
          /* Empty state as mandated by user spec */
          <div className="text-center py-16 px-4 rounded-3xl border border-dashed border-[#D8CCBE] bg-[#F4EFEB]/40">
            <div className="w-12 h-12 rounded-2xl bg-[#EFE9E2] border border-[#E6DFD5] mx-auto flex items-center justify-center text-[#797167] mb-3">
              <Clock className="w-5 h-5 text-[#B28B67]" />
            </div>
            <p className="text-sm font-semibold text-[#1E1B18]">
              No designs yet
            </p>
            <p className="text-xs text-[#797167] mt-1 max-w-xs mx-auto leading-relaxed">
              Upload a room photo to create your first AI design.
            </p>
            <button
              type="button"
              onClick={handleStartDesigning}
              className="mt-4 px-4 py-2 rounded-xl bg-[#1E1B18] text-white text-xs font-medium hover:bg-[#332F2A] transition-colors"
            >
              Create New Design
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {recentDesigns.map((design) => (
              <div
                key={design.id}
                onClick={() => handleOpenDesign(design)}
                className="group relative rounded-2xl bg-[#FAF8F5] border border-[#E6DFD5] overflow-hidden hover:shadow-lg transition-all cursor-pointer"
              >
                <div className="aspect-4/3 relative overflow-hidden bg-[#E2D9CE]">
                  <img
                    src={design.currentImageUrl || design.originalImageUrl}
                    alt={design.title}
                    className="w-full h-full object-cover group-hover:scale-103 transition-transform duration-500"
                  />
                  <div className="absolute top-3 right-3 flex items-center gap-1">
                    <button
                      type="button"
                      onClick={(e) => handleDeleteDesign(e, design.id)}
                      className="p-1.5 rounded-lg bg-black/40 hover:bg-black/60 text-white backdrop-blur-xs transition-colors"
                      title="Delete design"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="absolute bottom-2.5 left-2.5">
                    <span className="px-2.5 py-1 rounded-md bg-black/60 backdrop-blur-xs text-white text-[10px] font-medium tracking-wide">
                      {roomService.getRoomTypeLabel(design.roomType)}
                    </span>
                  </div>
                </div>

                <div className="p-4 flex items-center justify-between">
                  <div>
                    <h4 className="text-sm font-semibold text-[#1E1B18] group-hover:text-[#B28B67] transition-colors truncate">
                      {design.title}
                    </h4>
                    <p className="text-[11px] text-[#797167]">
                      {design.history.length > 0
                        ? `${design.history.length} revision${design.history.length > 1 ? 's' : ''}`
                        : 'Initial concept'} · {design.createdAt}
                    </p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-[#B5A99B] group-hover:translate-x-0.5 transition-transform" />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
