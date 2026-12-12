import React, { useState, useEffect, useRef } from 'react';
import { Sparkles, CheckCircle2, Clock, AlertCircle, RefreshCw, ArrowLeft } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { aiDesignService } from '../services/aiDesignService';
import { roomService } from '../services/roomService';
import { notificationService } from '../services/notificationService';
import { DesignSession } from '../types';

const GENERATION_STEPS = [
  { id: 1, label: 'Analyzing your room', description: 'Detecting spatial architecture, windows, doors, and viewpoint perspective' },
  { id: 2, label: 'Planning the interior', description: 'Aligning room geometry, functional zones, and traffic flow' },
  { id: 3, label: 'Adding furniture and decor', description: 'Selecting appropriate furnishings, lighting, wall finishes, and textiles' },
  { id: 4, label: 'Generating your design', description: 'Rendering photorealistic interior redesign preserving your exact room structure' },
];

export const AIGenerationPage: React.FC = () => {
  const {
    activeUpload,
    selectedRoomType,
    designPrompt,
    setCurrentDesignSession,
    setCurrentPage,
    refreshNotifications,
  } = useApp();

  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isRetrying, setIsRetrying] = useState(false);

  const isGeneratingRef = useRef(false);

  const roomType = selectedRoomType || 'living_room';

  const triggerGeneration = async () => {
    if (!activeUpload || !activeUpload.file) {
      setCurrentPage('design_upload');
      return;
    }

    setErrorMessage(null);
    setCurrentStepIndex(0);
    isGeneratingRef.current = true;

    // Step progression timer
    const stepInterval = setInterval(() => {
      setCurrentStepIndex((prev) => (prev < 3 ? prev + 1 : prev));
    }, 2800);

    try {
      // Real API call sending the actual user image bytes to the backend
      const result = await aiDesignService.generateRoomDesign(
        activeUpload.file,
        roomType,
        designPrompt
      );

      clearInterval(stepInterval);
      setCurrentStepIndex(3);

      const newSession: DesignSession = {
        id: result.designId,
        designId: result.designId,
        title: `${roomService.getRoomTypeLabel(roomType)} Redesign`,
        roomType: roomType,
        originalImageUrl: activeUpload.previewUrl,
        currentImageUrl: result.generatedImageUrl,
        history: [],
        messages: [
          {
            id: 'msg_welcome_' + Date.now(),
            sender: 'ai',
            text: `Here is your photorealistic redesign for your ${roomService.getRoomTypeLabel(
              roomType
            )}, preserving your room's structural layout and perspective. ${result.designNotes} Tell me what adjustments or styling choices you'd like to make!`,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            imageUrl: result.generatedImageUrl,
          },
        ],
        createdAt: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        updatedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      // Persist this actual generated design
      roomService.saveRecentDesign(newSession);

      notificationService.addNotification({
        title: 'Design Ready',
        message: `Your ${roomService.getRoomTypeLabel(roomType)} redesign is complete.`,
        type: 'design',
      });
      refreshNotifications();

      setCurrentDesignSession(newSession);
      setCurrentPage('design_result');
    } catch (err: unknown) {
      clearInterval(stepInterval);
      console.error('[AirSpace AI] Design generation error:', err);
      const msg = err instanceof Error ? err.message : 'Unable to generate the design.';
      setErrorMessage(msg);
    } finally {
      isGeneratingRef.current = false;
      setIsRetrying(false);
    }
  };

  useEffect(() => {
    triggerGeneration();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleRetry = () => {
    setIsRetrying(true);
    triggerGeneration();
  };

  if (!activeUpload) {
    return (
      <div className="max-w-md mx-auto px-4 py-16 text-center space-y-4">
        <p className="text-sm text-[#797167]">No room photo found.</p>
        <button
          onClick={() => setCurrentPage('design_upload')}
          className="px-5 py-2.5 rounded-xl bg-[#1E1B18] text-white text-xs font-semibold"
        >
          Upload Room Photo
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-10 sm:py-16 pb-24 md:pb-16 text-center space-y-8 animate-in fade-in duration-300">
      {/* Title */}
      <div className="space-y-2">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EFE9E2] text-xs font-semibold text-[#B28B67]">
          {errorMessage ? (
            <AlertCircle className="w-3.5 h-3.5 text-rose-600" />
          ) : (
            <Sparkles className="w-3.5 h-3.5 animate-spin" />
          )}
          <span>{errorMessage ? 'Generation Status' : 'Real Image-to-Image Processing'}</span>
        </div>
        <h1 className="font-serif text-3xl sm:text-4xl font-bold tracking-tight text-[#1E1B18]">
          {errorMessage ? 'Design Generation Error' : 'Designing your room...'}
        </h1>
        <p className="text-xs sm:text-sm text-[#797167]">
          {errorMessage
            ? 'We encountered an issue while generating your interior redesign.'
            : `Redesigning your uploaded space as a ${roomService.getRoomTypeLabel(roomType).toLowerCase()} while preserving room architecture.`}
        </p>
      </div>

      {/* Actual user's uploaded room image during loading */}
      <div className="relative mx-auto max-w-sm rounded-3xl overflow-hidden border border-[#E2D9CE] shadow-xl bg-black">
        <img
          src={activeUpload.previewUrl}
          alt="Your uploaded room"
          className="w-full aspect-4/3 object-cover opacity-85"
        />

        {/* Overlay while generating */}
        {!errorMessage && (
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#B28B67]/20 to-black/60 flex flex-col justify-end p-4">
            <span className="text-white text-xs font-semibold tracking-wide bg-black/60 backdrop-blur-md px-3 py-1 rounded-full self-start">
              Your Uploaded Reference Room
            </span>
          </div>
        )}
      </div>

      {/* Error state display */}
      {errorMessage ? (
        <div className="max-w-md mx-auto p-6 rounded-2xl bg-rose-50 border border-rose-200 text-left space-y-4">
          <div className="flex items-start gap-3 text-rose-800">
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 text-rose-600" />
            <div>
              <h3 className="text-sm font-bold">
                {errorMessage}
              </h3>
              <p className="text-xs text-rose-700 mt-1 leading-relaxed">
                {errorMessage.includes('not configured')
                  ? 'AI image generation requires a configured Gemini API key in server-side environment secrets. Please check the AI Studio Secrets panel.'
                  : 'The AI model could not process this image redesign at this time. Please check your network or try again with a clear photo.'}
              </p>
            </div>
          </div>

          <div className="pt-2 flex flex-col sm:flex-row gap-2">
            <button
              type="button"
              onClick={handleRetry}
              disabled={isRetrying}
              className="flex-1 py-2.5 px-4 rounded-xl bg-[#1E1B18] text-white text-xs font-semibold hover:bg-[#332F2A] active:scale-95 disabled:opacity-50 transition-all inline-flex items-center justify-center gap-2"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isRetrying ? 'animate-spin' : ''}`} />
              <span>{isRetrying ? 'Retrying...' : 'Try again'}</span>
            </button>
            <button
              type="button"
              onClick={() => setCurrentPage('design_upload')}
              className="py-2.5 px-4 rounded-xl bg-white border border-[#D5C9BC] text-[#1E1B18] text-xs font-semibold hover:bg-[#FAF8F5] transition-all inline-flex items-center justify-center gap-1.5"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Upload</span>
            </button>
          </div>
        </div>
      ) : (
        /* Progress Steps List */
        <div className="max-w-md mx-auto text-left space-y-3 pt-2">
          {GENERATION_STEPS.map((step, idx) => {
            const isDone = idx < currentStepIndex;
            const isCurrent = idx === currentStepIndex;

            return (
              <div
                key={step.id}
                className={`p-3.5 rounded-2xl border transition-all duration-300 flex items-start gap-3 ${
                  isCurrent
                    ? 'bg-white border-[#B28B67] shadow-sm'
                    : isDone
                    ? 'bg-[#F4EFEB] border-[#E6DFD5] opacity-90'
                    : 'bg-[#FAF8F5] border-transparent opacity-40'
                }`}
              >
                <div className="mt-0.5 shrink-0">
                  {isDone ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  ) : isCurrent ? (
                    <div className="w-4 h-4 rounded-full border-2 border-[#B28B67] border-t-transparent animate-spin" />
                  ) : (
                    <Clock className="w-4 h-4 text-[#A0988E]" />
                  )}
                </div>

                <div>
                  <h4
                    className={`text-xs font-semibold ${
                      isCurrent ? 'text-[#1E1B18]' : isDone ? 'text-[#413B34]' : 'text-[#797167]'
                    }`}
                  >
                    {step.label}
                  </h4>
                  <p className="text-[11px] text-[#797167] leading-relaxed mt-0.5">
                    {step.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
