import React, { useState, useRef } from 'react';
import {
  Camera,
  UploadCloud,
  X,
  ArrowRight,
  ArrowLeft,
  Check,
  Armchair,
  Bed,
  UtensilsCrossed,
  Wine,
  Bath,
  Briefcase,
  Trees,
  Sparkles,
  Layers,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { roomService } from '../services/roomService';
import { imageService } from '../services/imageService';
import { RoomTypeId } from '../types';
import { CameraCaptureModal } from '../components/CameraCaptureModal';

export const DesignRoomPage: React.FC = () => {
  const {
    activeUpload,
    setActiveUpload,
    selectedRoomType,
    setSelectedRoomType,
    designPrompt,
    setDesignPrompt,
    setCurrentPage,
  } = useApp();

  const [step, setStep] = useState<'upload' | 'room_type'>('upload');
  const [isCameraModalOpen, setIsCameraModalOpen] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const roomTypes = roomService.getRoomTypes();

  // Handle file selection with real File object
  const handleFile = (file: File) => {
    setUploadError(null);
    const validation = imageService.validateImageFile(file);
    if (!validation.valid) {
      setUploadError(validation.error || 'Please upload a valid JPG, JPEG, PNG or WEBP image.');
      return;
    }

    const previewUrl = URL.createObjectURL(file);
    setActiveUpload({
      file,
      previewUrl,
      fileName: file.name,
      fileSize: imageService.formatFileSize(file.size),
    });
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleRemoveImage = () => {
    if (activeUpload?.previewUrl && activeUpload.previewUrl.startsWith('blob:')) {
      URL.revokeObjectURL(activeUpload.previewUrl);
    }
    setActiveUpload(null);
    setUploadError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // Room Type Icon Mapping
  const getRoomIcon = (id: RoomTypeId) => {
    switch (id) {
      case 'living_room':
        return <Armchair className="w-5 h-5 text-[#B28B67]" />;
      case 'bedroom':
        return <Bed className="w-5 h-5 text-[#B28B67]" />;
      case 'kitchen':
        return <UtensilsCrossed className="w-5 h-5 text-[#B28B67]" />;
      case 'dining_room':
        return <Wine className="w-5 h-5 text-[#B28B67]" />;
      case 'bathroom':
        return <Bath className="w-5 h-5 text-[#B28B67]" />;
      case 'home_office':
        return <Briefcase className="w-5 h-5 text-[#B28B67]" />;
      case 'outdoor':
        return <Trees className="w-5 h-5 text-[#B28B67]" />;
      case 'other':
      default:
        return <Layers className="w-5 h-5 text-[#B28B67]" />;
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-12 pb-24 md:pb-16 space-y-8">
      {/* Navigation & Progress Breadcrumb */}
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => {
            if (step === 'room_type') {
              setStep('upload');
            } else {
              setCurrentPage('home');
            }
          }}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#797167] hover:text-[#1E1B18] transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>{step === 'room_type' ? 'Change Photo' : 'Back to Home'}</span>
        </button>

        <div className="flex items-center gap-2">
          <div
            className={`w-7 h-1.5 rounded-full transition-colors ${
              step === 'upload' ? 'bg-[#1E1B18]' : 'bg-[#D8CCBE]'
            }`}
          />
          <div
            className={`w-7 h-1.5 rounded-full transition-colors ${
              step === 'room_type' ? 'bg-[#1E1B18]' : 'bg-[#E6DFD5]'
            }`}
          />
        </div>
      </div>

      {/* ======================================================= */}
      {/* STEP 1: ROOM IMAGE UPLOAD / CAMERA */}
      {/* ======================================================= */}
      {step === 'upload' && (
        <div className="space-y-8 animate-in fade-in duration-300">
          <div className="text-center max-w-xl mx-auto space-y-2">
            <h1 className="font-serif text-3xl sm:text-4xl font-bold tracking-tight text-[#1E1B18]">
              Start with your room
            </h1>
            <p className="text-sm text-[#797167] leading-relaxed">
              Upload a photo or take a picture of your space.
            </p>
          </div>

          {uploadError && (
            <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs text-center font-medium">
              {uploadError}
            </div>
          )}

          {!activeUpload ? (
            <div className="space-y-6">
              {/* Two large options: Take a Photo & Upload from Files */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                {/* 1. Take a Photo Option */}
                <div
                  onClick={() => setIsCameraModalOpen(true)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => e.key === 'Enter' && setIsCameraModalOpen(true)}
                  className="group cursor-pointer p-8 rounded-3xl bg-[#F4EFEB] border-2 border-transparent hover:border-[#D5C9BC] hover:bg-[#EFE9E2] active:scale-[0.99] transition-all flex flex-col items-center text-center shadow-xs"
                >
                  <div className="w-16 h-16 rounded-2xl bg-white border border-[#E2D9CE] shadow-xs flex items-center justify-center mb-5 group-hover:scale-105 transition-transform">
                    <Camera className="w-7 h-7 text-[#B28B67]" strokeWidth={1.8} />
                  </div>
                  <h3 className="font-serif text-xl font-bold text-[#1E1B18] tracking-tight">
                    Take a Photo
                  </h3>
                  <p className="text-xs text-[#797167] mt-1.5 leading-relaxed max-w-xs">
                    Use your mobile camera or webcam to capture your current room directly.
                  </p>
                  <span className="mt-5 text-xs font-semibold text-[#1E1B18] group-hover:text-[#B28B67] inline-flex items-center gap-1 transition-colors">
                    Open Camera <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>

                {/* 2. Upload from Files Option */}
                <div
                  onDragEnter={handleDrag}
                  onDragLeave={handleDrag}
                  onDragOver={handleDrag}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => e.key === 'Enter' && fileInputRef.current?.click()}
                  className={`group cursor-pointer p-8 rounded-3xl border-2 transition-all flex flex-col items-center text-center shadow-xs ${
                    dragActive
                      ? 'border-[#B28B67] bg-[#EFE9E2]'
                      : 'border-dashed border-[#D5C9BC] bg-[#FAF8F5] hover:bg-[#F4EFEB] hover:border-[#B5A99B]'
                  }`}
                >
                  <div className="w-16 h-16 rounded-2xl bg-white border border-[#E2D9CE] shadow-xs flex items-center justify-center mb-5 group-hover:scale-105 transition-transform">
                    <UploadCloud className="w-7 h-7 text-[#B28B67]" strokeWidth={1.8} />
                  </div>
                  <h3 className="font-serif text-xl font-bold text-[#1E1B18] tracking-tight">
                    Upload from Files
                  </h3>
                  <p className="text-xs text-[#797167] mt-1.5 leading-relaxed max-w-xs">
                    Supports JPG, JPEG, PNG, or WEBP images up to 25MB.
                  </p>
                  <span className="mt-5 text-xs font-semibold text-[#1E1B18] group-hover:text-[#B28B67] inline-flex items-center gap-1 transition-colors">
                    Browse Files <ArrowRight className="w-3.5 h-3.5" />
                  </span>

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                    className="hidden"
                    onChange={(e) => {
                      if (e.target.files && e.target.files[0]) {
                        handleFile(e.target.files[0]);
                      }
                    }}
                  />
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-[#F4EFEB]/60 border border-[#E6DFD5] text-center text-xs text-[#797167]">
                Your uploaded photo acts as the structural baseline for AI redesign, preserving existing walls, windows, and angles.
              </div>
            </div>
          ) : (
            /* Selected Image Preview Area */
            <div className="space-y-6">
              <div className="relative rounded-3xl overflow-hidden border border-[#E2D9CE] bg-[#1E1B18] max-h-[460px] flex items-center justify-center shadow-lg">
                <img
                  src={activeUpload.previewUrl}
                  alt="Selected room preview"
                  className="w-full h-full object-contain max-h-[460px]"
                />
                {/* Floating Remove Button */}
                <button
                  type="button"
                  onClick={handleRemoveImage}
                  className="absolute top-4 right-4 p-2 rounded-full bg-black/60 hover:bg-black/80 text-white backdrop-blur-md transition-colors"
                  aria-label="Remove image"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* File details bar */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl bg-[#F4EFEB] border border-[#E6DFD5]">
                <div className="truncate">
                  <div className="text-xs font-semibold text-[#1E1B18] truncate">
                    {activeUpload.fileName}
                  </div>
                  <div className="text-[11px] text-[#797167]">
                    {activeUpload.fileSize} · Real image file ready for Gemini architectural redesign
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      handleRemoveImage();
                      setTimeout(() => fileInputRef.current?.click(), 100);
                    }}
                    className="px-3.5 py-2 rounded-xl text-xs font-medium text-[#1E1B18] hover:bg-[#EFE9E2] border border-[#D5C9BC] transition-colors"
                  >
                    Replace Image
                  </button>
                  <button
                    type="button"
                    onClick={handleRemoveImage}
                    className="px-3.5 py-2 rounded-xl text-xs font-medium text-rose-700 hover:bg-rose-50 transition-colors"
                  >
                    Remove
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Continue button */}
          <div className="pt-4 flex justify-end">
            <button
              type="button"
              disabled={!activeUpload}
              onClick={() => setStep('room_type')}
              className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-[#1E1B18] text-white text-sm font-semibold hover:bg-[#332F2A] active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed transition-all shadow-md inline-flex items-center justify-center gap-2"
            >
              <span>Continue to Room Selection</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* ======================================================= */}
      {/* STEP 2: ROOM TYPE SELECTION */}
      {/* ======================================================= */}
      {step === 'room_type' && (
        <div className="space-y-8 animate-in fade-in duration-300">
          <div className="text-center max-w-xl mx-auto space-y-2">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wider text-[#B28B67] uppercase">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Step 2 of 2</span>
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl font-bold tracking-tight text-[#1E1B18]">
              What would you like to design?
            </h1>
            <p className="text-sm text-[#797167] leading-relaxed">
              Select the room classification. Gemini will redesign your actual uploaded space into this room type.
            </p>
          </div>

          {/* Room Type Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {roomTypes.map((type) => {
              const isSelected = selectedRoomType === type.id;
              return (
                <div
                  key={type.id}
                  onClick={() => setSelectedRoomType(type.id)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => e.key === 'Enter' && setSelectedRoomType(type.id)}
                  className={`group relative p-5 rounded-2xl cursor-pointer transition-all duration-200 flex flex-col justify-between text-left ${
                    isSelected
                      ? 'bg-[#1E1B18] text-white shadow-xl ring-2 ring-[#B28B67]'
                      : 'bg-[#F4EFEB] hover:bg-[#EFE9E2] text-[#1E1B18] border border-[#E6DFD5]'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors ${
                          isSelected ? 'bg-white/10' : 'bg-white border border-[#E2D9CE]'
                        }`}
                      >
                        {getRoomIcon(type.id)}
                      </div>

                      <div
                        className={`w-5 h-5 rounded-full flex items-center justify-center transition-all ${
                          isSelected
                            ? 'bg-[#B28B67] text-white'
                            : 'border border-[#D5C9BC] group-hover:border-[#B5A99B]'
                        }`}
                      >
                        {isSelected && <Check className="w-3 h-3" />}
                      </div>
                    </div>

                    <h3
                      className={`text-base font-semibold tracking-tight ${
                        isSelected ? 'text-white' : 'text-[#1E1B18]'
                      }`}
                    >
                      {type.label}
                    </h3>
                    <p
                      className={`text-xs mt-1 leading-relaxed ${
                        isSelected ? 'text-slate-300' : 'text-[#797167]'
                      }`}
                    >
                      {type.description}
                    </p>
                  </div>

                  <div
                    className={`mt-4 pt-3 border-t text-[11px] font-medium ${
                      isSelected ? 'border-white/10 text-[#D8CCBE]' : 'border-[#E6DFD5] text-[#A0988E]'
                    }`}
                  >
                    {type.tagline}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Optional Design Instructions / Requirements */}
          <div className="p-5 rounded-2xl bg-[#F4EFEB] border border-[#E6DFD5] space-y-2">
            <label className="block text-xs font-semibold text-[#1E1B18]">
              Design Requirements & Preferences (Optional)
            </label>
            <input
              type="text"
              value={designPrompt}
              onChange={(e) => setDesignPrompt(e.target.value)}
              placeholder="e.g. Dark wood furniture, neutral linen curtains, warm layered lighting, subtle indoor plants"
              className="w-full px-4 py-2.5 rounded-xl bg-white border border-[#D5C9BC] text-xs sm:text-sm text-[#1E1B18] placeholder-[#A0988E] focus:outline-none focus:ring-2 focus:ring-[#B28B67]"
            />
            <p className="text-[11px] text-[#797167]">
              Specify any custom color palettes, furnishings, or styling preferences to accompany the room redesign.
            </p>
          </div>

          {/* Continue button */}
          <div className="pt-4 flex flex-col sm:flex-row items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => setStep('upload')}
              className="text-xs font-semibold text-[#797167] hover:text-[#1E1B18] transition-colors order-2 sm:order-1"
            >
              Back to image
            </button>

            <button
              type="button"
              disabled={!selectedRoomType || !activeUpload}
              onClick={() => setCurrentPage('ai_generating')}
              className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-[#1E1B18] text-white text-sm font-semibold hover:bg-[#332F2A] active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed transition-all shadow-md inline-flex items-center justify-center gap-2 order-1 sm:order-2"
            >
              <span>Redesign My Room with AI</span>
              <Sparkles className="w-4 h-4 text-[#B28B67]" />
            </button>
          </div>
        </div>
      )}

      {/* Camera Capture Modal */}
      <CameraCaptureModal
        isOpen={isCameraModalOpen}
        onClose={() => setIsCameraModalOpen(false)}
        onCapture={(img) => {
          setActiveUpload(img);
          setIsCameraModalOpen(false);
        }}
      />
    </div>
  );
};
