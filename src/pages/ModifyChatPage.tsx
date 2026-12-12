import React, { useState, useRef, useEffect } from 'react';
import {
  Send,
  ArrowLeft,
  Sparkles,
  ChevronDown,
  ChevronUp,
  Download,
  Maximize2,
  RefreshCw,
  History,
  AlertCircle,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { aiDesignService } from '../services/aiDesignService';
import { roomService } from '../services/roomService';
import { imageService } from '../services/imageService';
import { ChatMessage, DesignSession } from '../types';

const SUGGESTION_CHIPS = [
  'Change the sofa color',
  'Add indoor plants',
  'Make the room brighter',
  'Use wooden flooring',
  'Make it more modern',
];

export const ModifyChatPage: React.FC = () => {
  const { currentDesignSession, setCurrentDesignSession, setCurrentPage } = useApp();

  const [inputPrompt, setInputPrompt] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [imageExpanded, setImageExpanded] = useState(true);
  const [activeHistoryIndex, setActiveHistoryIndex] = useState<number | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  if (!currentDesignSession) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center space-y-4">
        <h2 className="font-serif text-2xl font-bold text-[#1E1B18]">No Active Design Session</h2>
        <p className="text-xs text-[#797167]">
          Please upload and generate a design first before modifying.
        </p>
        <button
          onClick={() => setCurrentPage('design_upload')}
          className="px-5 py-2.5 rounded-xl bg-[#1E1B18] text-white text-xs font-semibold"
        >
          Design Your Room
        </button>
      </div>
    );
  }

  const session = currentDesignSession;
  const messages = session.messages || [];

  const currentImage =
    activeHistoryIndex !== null && session.history[activeHistoryIndex]
      ? session.history[activeHistoryIndex].imageUrl
      : session.currentImageUrl;

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isProcessing]);

  const handleSendMessage = async (instructionText?: string) => {
    const textToSend = instructionText || inputPrompt;
    if (!textToSend.trim() || isProcessing) return;

    setInputPrompt('');
    setErrorMessage(null);
    setIsProcessing(true);

    const userMessage: ChatMessage = {
      id: 'msg_' + Date.now(),
      sender: 'user',
      text: textToSend.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    const updatedMessages = [...messages, userMessage];

    // Optimistically update session with user's instruction
    const updatedSession: DesignSession = {
      ...session,
      messages: updatedMessages,
      updatedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    setCurrentDesignSession(updatedSession);

    try {
      // Call real backend endpoint for image modification
      const result = await aiDesignService.modifyRoomDesign(
        session.designId || session.id,
        session.currentImageUrl,
        textToSend.trim(),
        session.roomType,
        updatedMessages
      );

      const aiMessage: ChatMessage = {
        id: 'msg_ai_' + Date.now(),
        sender: 'ai',
        text: result.responseText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        imageUrl: result.generatedImageUrl,
      };

      const newHistoryEntry = {
        id: 'hist_' + Date.now(),
        imageUrl: result.generatedImageUrl,
        instruction: textToSend.trim(),
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      const finalSession: DesignSession = {
        ...updatedSession,
        currentImageUrl: result.generatedImageUrl,
        history: [...session.history, newHistoryEntry],
        messages: [...updatedMessages, aiMessage],
      };

      setCurrentDesignSession(finalSession);
      roomService.saveRecentDesign(finalSession);
      setActiveHistoryIndex(null);
    } catch (err: unknown) {
      console.error('[AirSpace AI] Design modification error:', err);
      const errText = err instanceof Error ? err.message : 'Unable to modify the design.';
      setErrorMessage(errText);

      const aiErrorMessage: ChatMessage = {
        id: 'msg_ai_err_' + Date.now(),
        sender: 'ai',
        text: `Unable to apply change "${textToSend.trim()}": ${errText}`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      const withErrorSession: DesignSession = {
        ...updatedSession,
        messages: [...updatedMessages, aiErrorMessage],
      };
      setCurrentDesignSession(withErrorSession);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDownload = () => {
    imageService.downloadImage(
      currentImage,
      `airspace-revision-${session.roomType}.jpg`
    );
  };

  return (
    <div className="max-w-4xl mx-auto px-3 sm:px-6 py-4 sm:py-6 pb-36 md:pb-32 flex flex-col min-h-[calc(100vh-64px)]">
      {/* Top Header */}
      <div className="flex items-center justify-between pb-3 border-b border-[#E6DFD5] mb-4">
        <button
          type="button"
          onClick={() => setCurrentPage('design_result')}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#797167] hover:text-[#1E1B18] transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Result</span>
        </button>

        <div className="text-center">
          <h2 className="font-serif text-base sm:text-lg font-bold text-[#1E1B18]">
            Conversational Design Editor
          </h2>
          <span className="text-[11px] text-[#797167]">
            {roomService.getRoomTypeLabel(session.roomType)} · Multi-Turn
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleDownload}
            aria-label="Download image"
            className="w-8 h-8 rounded-lg border border-[#D5C9BC] flex items-center justify-center text-[#797167] hover:text-[#1E1B18] hover:bg-[#F4EFEB] transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setImageExpanded(!imageExpanded)}
            aria-label={imageExpanded ? 'Collapse preview' : 'Expand preview'}
            className="w-8 h-8 rounded-lg border border-[#D5C9BC] flex items-center justify-center text-[#797167] hover:text-[#1E1B18] hover:bg-[#F4EFEB] transition-colors"
          >
            {imageExpanded ? (
              <ChevronUp className="w-4 h-4" />
            ) : (
              <ChevronDown className="w-4 h-4" />
            )}
          </button>
        </div>
      </div>

      {/* Generated Room Image at Top (Expandable / Collapsible) */}
      <div
        className={`relative rounded-2xl overflow-hidden border border-[#E2D9CE] bg-[#1E1B18] transition-all duration-300 shadow-md mb-4 shrink-0 ${
          imageExpanded ? 'h-52 sm:h-80' : 'h-24'
        }`}
      >
        <img
          src={currentImage}
          alt="Current design concept"
          className="w-full h-full object-cover"
        />

        {/* Overlay bar */}
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-3 flex items-center justify-between text-white">
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-semibold bg-white/20 backdrop-blur-xs px-2.5 py-0.5 rounded-full">
              {activeHistoryIndex !== null
                ? `Revision ${activeHistoryIndex + 1}`
                : `Latest Iteration (${session.history.length})`}
            </span>
            {activeHistoryIndex !== null && (
              <button
                type="button"
                onClick={() => setActiveHistoryIndex(null)}
                className="text-[10px] text-[#D8CCBE] underline hover:text-white"
              >
                Jump to latest
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => setCurrentPage('design_result')}
            className="inline-flex items-center gap-1 text-[11px] font-medium text-white/90 hover:text-white bg-black/40 hover:bg-black/60 px-2.5 py-1 rounded-lg backdrop-blur-xs transition-colors"
          >
            <Maximize2 className="w-3 h-3" />
            <span>Full View</span>
          </button>
        </div>
      </div>

      {/* Revision History Carousel (if more than 1 history entry) */}
      {session.history.length > 0 && (
        <div className="mb-4 flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
          <div className="flex items-center gap-1 text-xs text-[#797167] shrink-0 pl-1">
            <History className="w-3.5 h-3.5" />
            <span>Revisions:</span>
          </div>
          <button
            type="button"
            onClick={() => setActiveHistoryIndex(null)}
            className={`px-3 py-1 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
              activeHistoryIndex === null
                ? 'bg-[#1E1B18] text-white'
                : 'bg-[#F4EFEB] text-[#1E1B18] hover:bg-[#EFE9E2]'
            }`}
          >
            Current Concept
          </button>
          {session.history.map((hist, idx) => (
            <button
              key={hist.id}
              type="button"
              onClick={() => setActiveHistoryIndex(idx)}
              className={`px-3 py-1 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
                activeHistoryIndex === idx
                  ? 'bg-[#1E1B18] text-white'
                  : 'bg-[#F4EFEB] text-[#1E1B18] hover:bg-[#EFE9E2]'
              }`}
            >
              #{idx + 1} {hist.instruction.slice(0, 16)}...
            </button>
          ))}
        </div>
      )}

      {/* Chat Messages Conversation Stream */}
      <div className="flex-1 space-y-4 mb-4 overflow-y-auto px-1">
        {messages.map((msg) => {
          const isAi = msg.sender === 'ai';
          return (
            <div
              key={msg.id}
              className={`flex flex-col ${isAi ? 'items-start' : 'items-end'}`}
            >
              <div
                className={`max-w-[85%] sm:max-w-[75%] rounded-2xl p-4 space-y-2 ${
                  isAi
                    ? 'bg-[#F4EFEB] text-[#1E1B18] border border-[#E6DFD5]'
                    : 'bg-[#1E1B18] text-white shadow-sm'
                }`}
              >
                <div className="flex items-center justify-between gap-4 text-[10px] opacity-70">
                  <span className="font-semibold uppercase tracking-wider">
                    {isAi ? 'AirSpace AI' : 'You'}
                  </span>
                  <span>{msg.timestamp}</span>
                </div>

                <p className="text-xs sm:text-sm leading-relaxed whitespace-pre-line">
                  {msg.text}
                </p>

                {isAi && msg.imageUrl && (
                  <div className="pt-2">
                    <img
                      src={msg.imageUrl}
                      alt="Transformed concept"
                      className="rounded-xl w-full max-h-44 object-cover border border-[#D5C9BC]"
                    />
                  </div>
                )}
              </div>
            </div>
          );
        })}

        {/* Processing State */}
        {isProcessing && (
          <div className="flex flex-col items-start animate-in fade-in duration-200">
            <div className="max-w-[85%] rounded-2xl p-4 bg-[#F4EFEB] text-[#1E1B18] border border-[#E6DFD5] space-y-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#B28B67]">
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                <span>Updating your design...</span>
              </div>
              <p className="text-xs text-[#797167]">
                Gemini is applying your requested modification while preserving room geometry.
              </p>
            </div>
          </div>
        )}

        {errorMessage && !isProcessing && (
          <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
            <span>{errorMessage}</span>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Suggestion Chips & Floating Input fixed near bottom */}
      <div className="fixed bottom-0 left-0 right-0 z-30 bg-[#FAF8F5]/95 backdrop-blur-md border-t border-[#E6DFD5] px-4 py-3 shadow-lg">
        <div className="max-w-4xl mx-auto space-y-2.5">
          {/* Suggestion Chips */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
            <span className="text-[11px] font-semibold text-[#797167] shrink-0">
              Suggestions:
            </span>
            {SUGGESTION_CHIPS.map((chip) => (
              <button
                key={chip}
                type="button"
                disabled={isProcessing}
                onClick={() => handleSendMessage(chip)}
                className="px-3 py-1 rounded-full bg-[#F4EFEB] hover:bg-[#EFE9E2] border border-[#E2D9CE] text-[11px] font-medium text-[#1E1B18] whitespace-nowrap active:scale-95 disabled:opacity-50 transition-all shadow-2xs"
              >
                {chip}
              </button>
            ))}
          </div>

          {/* Input Box */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
            className="relative flex items-center gap-2"
          >
            <input
              ref={inputRef}
              type="text"
              value={inputPrompt}
              onChange={(e) => setInputPrompt(e.target.value)}
              disabled={isProcessing}
              placeholder="Tell AI what you'd like to change..."
              className="w-full pl-4 pr-12 py-3 rounded-xl bg-white border border-[#D5C9BC] text-xs sm:text-sm text-[#1E1B18] placeholder-[#A0988E] focus:outline-none focus:ring-2 focus:ring-[#B28B67] focus:border-transparent transition-all shadow-xs"
            />
            <button
              type="submit"
              disabled={!inputPrompt.trim() || isProcessing}
              aria-label="Send design instruction"
              className="absolute right-2 p-2 rounded-lg bg-[#1E1B18] text-white hover:bg-[#332F2A] active:scale-95 disabled:opacity-30 disabled:pointer-events-none transition-all shadow-xs"
            >
              {isProcessing ? (
                <Sparkles className="w-4 h-4 animate-spin text-[#B28B67]" />
              ) : (
                <Send className="w-4 h-4" />
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
