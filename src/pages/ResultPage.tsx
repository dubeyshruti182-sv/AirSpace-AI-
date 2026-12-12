import React, { useState } from 'react';
import {
  MessageSquare,
  RefreshCw,
  Download,
  PlusCircle,
  SlidersHorizontal,
  ArrowLeft,
  Share2,
  Check,
  CheckCircle2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { imageService } from '../services/imageService';
import { roomService } from '../services/roomService';

export const ResultPage: React.FC = () => {
  const {
    currentDesignSession,
    setCurrentPage,
    setActiveUpload,
    setSelectedRoomType,
  } = useApp();

  const [viewMode, setViewMode] = useState<'transformed' | 'original' | 'split'>('transformed');
  const [sliderPosition, setSliderPosition] = useState(50);
  const [copiedLink, setCopiedLink] = useState(false);

  if (!currentDesignSession) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center space-y-4">
        <h2 className="font-serif text-2xl font-bold text-[#1E1B18]">No Active Design</h2>
        <p className="text-xs text-[#797167]">Please upload a photo of your space to generate a real AI interior redesign.</p>
        <button
          onClick={() => setCurrentPage('design_upload')}
          className="px-5 py-2.5 rounded-xl bg-[#1E1B18] text-white text-xs font-semibold"
        >
          Design Your Room
        </button>
      </div>
    );
  }

  // BEFORE is the actual image uploaded by user; AFTER is the actual image returned by Gemini
  const originalImg = currentDesignSession.originalImageUrl;
  const transformedImg = currentDesignSession.currentImageUrl;
  const roomType = currentDesignSession.roomType;

  const handleDownload = () => {
    imageService.downloadImage(
      transformedImg,
      `airspace-${roomType}-${new Date().toISOString().slice(0, 10)}.jpg`
    );
  };

  const handleStartNewDesign = () => {
    setActiveUpload(null);
    setSelectedRoomType(null);
    setCurrentPage('design_upload');
  };

  const handleGenerateAgain = () => {
    setCurrentPage('ai_generating');
  };

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-12 pb-24 md:pb-16 space-y-8 animate-in fade-in duration-300">
      {/* Top Header / Back */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <button
            type="button"
            onClick={() => setCurrentPage('home')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#797167] hover:text-[#1E1B18] transition-colors mb-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Home</span>
          </button>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold tracking-tight text-[#1E1B18]">
            Your new space
          </h1>
          <p className="text-xs sm:text-sm text-[#797167]">
            {roomService.getRoomTypeLabel(roomType)} · Architectural redesign preserving room proportions and structure
          </p>
        </div>

        {/* View Mode Switcher */}
        <div className="flex items-center gap-1 p-1 bg-[#F4EFEB] rounded-xl border border-[#E6DFD5] self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setViewMode('transformed')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${
              viewMode === 'transformed'
                ? 'bg-white text-[#1E1B18] shadow-xs'
                : 'text-[#797167] hover:text-[#1E1B18]'
            }`}
          >
            After (Redesign)
          </button>
          <button
            type="button"
            onClick={() => setViewMode('split')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${
              viewMode === 'split'
                ? 'bg-white text-[#1E1B18] shadow-xs'
                : 'text-[#797167] hover:text-[#1E1B18]'
            }`}
          >
            Before / After
          </button>
          <button
            type="button"
            onClick={() => setViewMode('original')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${
              viewMode === 'original'
                ? 'bg-white text-[#1E1B18] shadow-xs'
                : 'text-[#797167] hover:text-[#1E1B18]'
            }`}
          >
            Before (Original)
          </button>
        </div>
      </div>

      {/* Preview Container */}
      <div className="relative rounded-3xl overflow-hidden border border-[#E2D9CE] bg-[#1E1B18] shadow-2xl group">
        {/* VIEW MODE: Single Image (Transformed or Original) */}
        {viewMode !== 'split' && (
          <div className="relative aspect-4/3 sm:aspect-16/10 w-full overflow-hidden flex items-center justify-center">
            <img
              src={viewMode === 'transformed' ? transformedImg : originalImg}
              alt={viewMode === 'transformed' ? 'Redesigned room' : 'Original room uploaded'}
              className="w-full h-full object-cover"
            />
            {/* Tag badge */}
            <div className="absolute top-4 left-4">
              <span className="px-3 py-1.5 rounded-lg bg-black/60 backdrop-blur-md text-white text-xs font-medium tracking-wide">
                {viewMode === 'transformed' ? 'Gemini AI Redesign' : 'Original Uploaded Room'}
              </span>
            </div>
          </div>
        )}

        {/* VIEW MODE: Interactive Before/After Split Comparison */}
        {viewMode === 'split' && (
          <div className="relative aspect-4/3 sm:aspect-16/10 w-full select-none overflow-hidden">
            {/* After Image (Background) */}
            <img
              src={transformedImg}
              alt="Redesigned room result"
              className="absolute inset-0 w-full h-full object-cover"
            />
            <div className="absolute top-4 right-4 pointer-events-none">
              <span className="px-3 py-1.5 rounded-lg bg-black/60 backdrop-blur-md text-white text-xs font-medium">
                AFTER: Redesign
              </span>
            </div>

            {/* Before Image (Clipped Overlay) */}
            <div
              className="absolute inset-0 overflow-hidden"
              style={{ width: `${sliderPosition}%` }}
            >
              <img
                src={originalImg}
                alt="Original room uploaded"
                className="absolute inset-0 w-full h-full object-cover max-w-none"
                style={{ width: '100%', height: '100%' }}
              />
              <div className="absolute top-4 left-4">
                <span className="px-3 py-1.5 rounded-lg bg-black/60 backdrop-blur-md text-white text-xs font-medium">
                  BEFORE: Original
                </span>
              </div>
            </div>

            {/* Draggable Divider Handle */}
            <div
              className="absolute top-0 bottom-0 w-1 bg-white cursor-ew-resize flex items-center justify-center shadow-2xl"
              style={{ left: `${sliderPosition}%` }}
            >
              <div className="w-8 h-8 rounded-full bg-white text-[#1E1B18] shadow-xl flex items-center justify-center border border-[#E6DFD5]">
                <SlidersHorizontal className="w-4 h-4 text-[#1E1B18]" />
              </div>
            </div>

            {/* Range Input for Accessible Control */}
            <input
              type="range"
              min="0"
              max="100"
              value={sliderPosition}
              onChange={(e) => setSliderPosition(Number(e.target.value))}
              aria-label="Before and after split comparison slider"
              className="absolute inset-0 opacity-0 cursor-ew-resize w-full h-full z-10"
            />
          </div>
        )}

        {/* Status bar inside preview */}
        <div className="p-4 bg-[#FAF8F5]/95 backdrop-blur-md border-t border-[#E6DFD5] flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-xs font-medium text-[#1E1B18]">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>Preserved room perspective, camera angle, and architectural openings</span>
          </div>

          <div className="text-xs text-[#797167]">
            {roomService.getRoomTypeLabel(roomType)}
          </div>
        </div>
      </div>

      {/* Primary Actions Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2">
        {/* 1. Modify Design (Primary CTA) */}
        <button
          type="button"
          onClick={() => setCurrentPage('modify_chat')}
          className="px-5 py-3.5 rounded-xl bg-[#1E1B18] text-white text-xs sm:text-sm font-semibold hover:bg-[#332F2A] active:scale-[0.98] transition-all shadow-md inline-flex items-center justify-center gap-2"
        >
          <MessageSquare className="w-4 h-4 text-[#B28B67]" />
          <span>Modify Design</span>
        </button>

        {/* 2. Generate Again */}
        <button
          type="button"
          onClick={handleGenerateAgain}
          className="px-5 py-3.5 rounded-xl bg-[#FAF8F5] border border-[#D5C9BC] text-[#1E1B18] text-xs sm:text-sm font-semibold hover:bg-[#F4EFEB] active:scale-[0.98] transition-all inline-flex items-center justify-center gap-2"
        >
          <RefreshCw className="w-4 h-4 text-[#797167]" />
          <span>Generate Again</span>
        </button>

        {/* 3. Download */}
        <button
          type="button"
          onClick={handleDownload}
          className="px-5 py-3.5 rounded-xl bg-[#FAF8F5] border border-[#D5C9BC] text-[#1E1B18] text-xs sm:text-sm font-semibold hover:bg-[#F4EFEB] active:scale-[0.98] transition-all inline-flex items-center justify-center gap-2"
        >
          <Download className="w-4 h-4 text-[#797167]" />
          <span>Download</span>
        </button>

        {/* 4. Start New Design */}
        <button
          type="button"
          onClick={handleStartNewDesign}
          className="px-5 py-3.5 rounded-xl bg-[#FAF8F5] border border-[#D5C9BC] text-[#1E1B18] text-xs sm:text-sm font-semibold hover:bg-[#F4EFEB] active:scale-[0.98] transition-all inline-flex items-center justify-center gap-2"
        >
          <PlusCircle className="w-4 h-4 text-[#797167]" />
          <span>Start New Design</span>
        </button>
      </div>

      {/* Share / Copy feedback */}
      <div className="pt-2 flex justify-end">
        <button
          type="button"
          onClick={handleShare}
          className="inline-flex items-center gap-1.5 text-xs text-[#797167] hover:text-[#1E1B18] transition-colors"
        >
          {copiedLink ? (
            <>
              <Check className="w-3.5 h-3.5 text-emerald-600" />
              <span>Link copied to clipboard</span>
            </>
          ) : (
            <>
              <Share2 className="w-3.5 h-3.5" />
              <span>Share design preview</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
};
