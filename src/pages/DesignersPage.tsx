import React, { useState, useEffect } from 'react';
import { ArrowLeft, Sparkles, Compass } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { designerService } from '../services/designerService';
import { Designer } from '../types';
import { DesignerCard } from '../components/DesignerCard';

export const DesignersPage: React.FC = () => {
  const { setCurrentPage } = useApp();
  const [designers, setDesigners] = useState<Designer[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    setIsLoading(true);

    const loadData = async () => {
      const list = await designerService.getDesigners();
      if (isMounted) {
        setDesigners(list);
        setIsLoading(false);
      }
    };

    loadData();
    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12 pb-24 md:pb-16 space-y-8 animate-in fade-in duration-300">
      {/* Header */}
      <div className="space-y-3">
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
              <span>Studio Network</span>
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl font-bold tracking-tight text-[#1E1B18]">
              Interior Designers
            </h1>
            <p className="text-xs sm:text-sm text-[#797167] mt-1 max-w-xl">
              Collaborate with seasoned residential architects and interior stylists specializing in minimalist luxury and bespoke spatial planning.
            </p>
          </div>

          <div className="text-xs text-[#797167] font-medium shrink-0 flex items-center gap-1.5 bg-[#F4EFEB] px-3.5 py-2 rounded-xl border border-[#E6DFD5]">
            <Compass className="w-3.5 h-3.5 text-[#B28B67]" />
            <span>Verified Spatial Architects</span>
          </div>
        </div>
      </div>

      {/* Designers Grid */}
      {isLoading ? (
        <div className="py-20 flex flex-col items-center justify-center gap-3">
          <div className="w-7 h-7 border-2 border-[#1E1B18] border-t-transparent rounded-full animate-spin" />
          <span className="text-xs font-medium text-[#797167]">Loading designers...</span>
        </div>
      ) : designers.length === 0 ? (
        <div className="py-20 text-center rounded-3xl border border-dashed border-[#D8CCBE] bg-[#F4EFEB]/40 space-y-2">
          <p className="text-sm font-semibold text-[#1E1B18]">No designers listed yet</p>
          <p className="text-xs text-[#797167]">Check back soon for new resident architects.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {designers.map((designer) => (
            <DesignerCard key={designer.id} designer={designer} />
          ))}
        </div>
      )}
    </div>
  );
};
