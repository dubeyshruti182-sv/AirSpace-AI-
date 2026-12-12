import React, { useState, useEffect } from 'react';
import {
  ArrowLeft,
  Star,
  MapPin,
  Briefcase,
  Sparkles,
  Calendar,
  Layers,
  CheckCircle2,
  X,
  Info,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { designerService } from '../services/designerService';
import { Designer } from '../types';

export const DesignerProfilePage: React.FC = () => {
  const { selectedDesignerId, setCurrentPage } = useApp();
  const [designer, setDesigner] = useState<Designer | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showComingSoonModal, setShowComingSoonModal] = useState(false);

  useEffect(() => {
    let isMounted = true;
    setIsLoading(true);

    const loadData = async () => {
      if (!selectedDesignerId) {
        setIsLoading(false);
        return;
      }
      const data = await designerService.getDesignerById(selectedDesignerId);
      if (isMounted) {
        setDesigner(data);
        setIsLoading(false);
      }
    };

    loadData();
    return () => {
      isMounted = false;
    };
  }, [selectedDesignerId]);

  if (isLoading) {
    return (
      <div className="py-24 flex flex-col items-center justify-center gap-3">
        <div className="w-8 h-8 border-2 border-[#1E1B18] border-t-transparent rounded-full animate-spin" />
        <span className="text-xs font-medium text-[#797167]">Loading designer portfolio...</span>
      </div>
    );
  }

  if (!designer) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center space-y-4">
        <h2 className="font-serif text-2xl font-bold text-[#1E1B18]">Designer Not Found</h2>
        <p className="text-xs text-[#797167]">The requested designer profile could not be found.</p>
        <button
          onClick={() => setCurrentPage('designers')}
          className="px-5 py-2.5 rounded-xl bg-[#1E1B18] text-white text-xs font-semibold"
        >
          Back to Designers
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-12 pb-24 md:pb-16 space-y-10 animate-in fade-in duration-300">
      {/* Navigation Breadcrumb */}
      <div>
        <button
          type="button"
          onClick={() => setCurrentPage('designers')}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#797167] hover:text-[#1E1B18] transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Designers</span>
        </button>
      </div>

      {/* Header Profile Card */}
      <div className="p-6 sm:p-8 rounded-3xl bg-[#F4EFEB] border border-[#E6DFD5] shadow-xs">
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6 justify-between">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
            {/* Profile Avatar */}
            <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-3xl overflow-hidden bg-[#E2D9CE] border-2 border-white shadow-md shrink-0">
              <img
                src={designer.profileImageUrl}
                alt={designer.name}
                className="w-full h-full object-cover"
              />
            </div>

            {/* Information */}
            <div className="space-y-1.5">
              <div className="flex items-center gap-2">
                <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#1E1B18] tracking-tight">
                  {designer.name}
                </h1>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white border border-[#D5C9BC] text-xs font-semibold text-[#1E1B18]">
                  <Star className="w-3.5 h-3.5 fill-[#B28B67] text-[#B28B67]" />
                  <span>{designer.rating.toFixed(1)}</span>
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#797167]">
                <span className="flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-[#B28B67]" />
                  {designer.location}
                </span>
                <span className="flex items-center gap-1">
                  <Briefcase className="w-3.5 h-3.5 text-[#B28B67]" />
                  {designer.experience}
                </span>
              </div>

              <div className="pt-1 flex flex-wrap gap-1.5">
                {designer.specializations.map((spec) => (
                  <span
                    key={spec}
                    className="px-2.5 py-0.5 rounded-full bg-white/80 border border-[#E2D9CE] text-[11px] font-medium text-[#1E1B18]"
                  >
                    {spec}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Book Designer CTA with Coming Soon state */}
          <div className="w-full sm:w-auto pt-2 sm:pt-0">
            <button
              type="button"
              onClick={() => setShowComingSoonModal(true)}
              className="w-full sm:w-auto px-6 py-3.5 rounded-2xl bg-[#1E1B18] hover:bg-[#332F2A] text-white text-xs sm:text-sm font-semibold transition-all inline-flex items-center justify-center gap-2 shadow-md active:scale-95"
            >
              <Calendar className="w-4 h-4 text-[#B28B67]" />
              <span>Book Designer</span>
            </button>
          </div>
        </div>
      </div>

      {/* About Section */}
      <div className="space-y-3">
        <h2 className="font-serif text-xl sm:text-2xl font-bold text-[#1E1B18]">
          About the Designer
        </h2>
        <p className="text-sm text-[#797167] leading-relaxed max-w-3xl">
          {designer.about}
        </p>
      </div>

      {/* Portfolio / Previous Projects Gallery */}
      <div className="space-y-4">
        <div className="flex items-center justify-between border-b border-[#E6DFD5] pb-3">
          <div>
            <h2 className="font-serif text-xl sm:text-2xl font-bold text-[#1E1B18]">
              Selected Portfolio & Previous Projects
            </h2>
            <p className="text-xs text-[#797167]">
              Executed residential transformations and spatial concepts
            </p>
          </div>

          <span className="text-xs text-[#797167]">
            {designer.portfolio.length} Projects
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {designer.portfolio.map((proj) => (
            <div
              key={proj.id}
              className="group rounded-3xl overflow-hidden bg-[#FAF8F5] border border-[#E6DFD5] hover:border-[#D5C9BC] hover:shadow-lg transition-all"
            >
              <div className="aspect-16/10 w-full overflow-hidden bg-[#E2D9CE] relative">
                <img
                  src={proj.imageUrl}
                  alt={proj.title}
                  className="w-full h-full object-cover group-hover:scale-103 transition-transform duration-500"
                />
                <div className="absolute top-3 left-3">
                  <span className="px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-xs text-[10px] font-semibold text-white uppercase tracking-wider">
                    {proj.category}
                  </span>
                </div>
              </div>

              <div className="p-5 space-y-1.5">
                <h3 className="font-serif text-lg font-bold text-[#1E1B18] group-hover:text-[#B28B67] transition-colors">
                  {proj.title}
                </h3>
                {proj.description && (
                  <p className="text-xs text-[#797167] leading-relaxed">
                    {proj.description}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Coming Soon Modal for "Book Designer" */}
      {showComingSoonModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1E1B18]/50 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="w-full max-w-md bg-[#FAF8F5] border border-[#E6DFD5] rounded-3xl p-6 sm:p-8 shadow-2xl relative space-y-4">
            <button
              type="button"
              onClick={() => setShowComingSoonModal(false)}
              className="absolute top-5 right-5 text-[#797167] hover:text-[#1E1B18]"
              aria-label="Close"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="w-12 h-12 rounded-2xl bg-[#F4EFEB] border border-[#E6DFD5] flex items-center justify-center text-[#B28B67]">
              <Sparkles className="w-6 h-6" />
            </div>

            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-[#B28B67] mb-1">
                Coming Soon
              </div>
              <h3 className="font-serif text-2xl font-bold text-[#1E1B18]">
                Designer Booking Service
              </h3>
            </div>

            <p className="text-xs sm:text-sm text-[#797167] leading-relaxed">
              Direct booking and spatial consultations with <strong className="text-[#1E1B18]">{designer.name}</strong> will be launched in the next platform release. You will be able to share your AI room redesigns directly with resident designers for technical architectural execution.
            </p>

            <div className="pt-2">
              <button
                type="button"
                onClick={() => setShowComingSoonModal(false)}
                className="w-full py-3 px-4 rounded-xl bg-[#1E1B18] text-white text-xs font-semibold hover:bg-[#332F2A] transition-all"
              >
                Understood
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
