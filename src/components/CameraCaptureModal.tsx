import React, { useRef, useState, useEffect } from 'react';
import { Camera, X, RefreshCw, AlertCircle, UploadCloud } from 'lucide-react';
import { UploadedImage } from '../types';

interface CameraCaptureModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCapture: (image: UploadedImage) => void;
}

export const CameraCaptureModal: React.FC<CameraCaptureModalProps> = ({
  isOpen,
  onClose,
  onCapture,
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [stream, setStream] = useState<MediaStream | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');
  const [isInitializing, setIsInitializing] = useState(true);

  useEffect(() => {
    if (!isOpen) {
      stopCamera();
      return;
    }
    startCamera();

    return () => {
      stopCamera();
    };
  }, [isOpen, facingMode]);

  const startCamera = async () => {
    setIsInitializing(true);
    setError(null);

    // Check if mediaDevices exists
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setError('Live camera preview is not supported by your current browser.');
      setIsInitializing(false);
      return;
    }

    try {
      if (stream) {
        stream.getTracks().forEach((track) => track.stop());
      }

      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: { ideal: facingMode },
          width: { ideal: 1920 },
          height: { ideal: 1080 },
        },
        audio: false,
      });

      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
        await videoRef.current.play();
      }
      setIsInitializing(false);
    } catch (err: unknown) {
      console.warn('Camera access error:', err);
      const errName = err instanceof Error ? err.name : 'UnknownError';
      if (errName === 'NotAllowedError' || errName === 'PermissionDeniedError') {
        setError('Camera permission was denied. You can select a photo or take one using your device camera below.');
      } else {
        setError('Unable to activate camera stream. Use device file/camera capture below.');
      }
      setIsInitializing(false);
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach((track) => track.stop());
      setStream(null);
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  };

  const handleCapture = () => {
    if (!videoRef.current || !canvasRef.current) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;

    canvas.width = video.videoWidth || 1280;
    canvas.height = video.videoHeight || 720;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    canvas.toBlob(
      (blob) => {
        if (!blob) return;
        const capturedFile = new File(
          [blob],
          `room_capture_${Date.now()}.jpg`,
          { type: 'image/jpeg' }
        );
        const previewUrl = URL.createObjectURL(capturedFile);

        stopCamera();
        onCapture({
          file: capturedFile,
          previewUrl,
          fileName: capturedFile.name,
          fileSize: `${(capturedFile.size / (1024 * 1024)).toFixed(1)} MB (Captured)`,
        });
        onClose();
      },
      'image/jpeg',
      0.95
    );
  };

  const toggleFacingMode = () => {
    setFacingMode((prev) => (prev === 'environment' ? 'user' : 'environment'));
  };

  const handleNativeCameraFallback = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const previewUrl = URL.createObjectURL(file);
      onCapture({
        file,
        previewUrl,
        fileName: file.name,
        fileSize: `${(file.size / (1024 * 1024)).toFixed(1)} MB`,
      });
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1E1B18]/70 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-xl bg-[#FAF8F5] border border-[#E6DFD5] rounded-3xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#E6DFD5]">
          <div>
            <h3 className="font-serif text-xl font-bold text-[#1E1B18]">
              Take Room Photo
            </h3>
            <p className="text-xs text-[#797167]">
              Frame your space with good natural lighting
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              stopCamera();
              onClose();
            }}
            className="w-9 h-9 flex items-center justify-center rounded-xl text-[#797167] hover:text-[#1E1B18] hover:bg-[#EFE9E2] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Viewfinder area */}
        <div className="relative bg-black flex-1 min-h-[320px] flex items-center justify-center overflow-hidden">
          {isInitializing && !error && (
            <div className="text-white text-sm flex items-center gap-2">
              <RefreshCw className="w-4 h-4 animate-spin text-[#B28B67]" />
              Initializing camera...
            </div>
          )}

          {error ? (
            <div className="p-6 text-center max-w-md">
              <div className="w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-400 mx-auto flex items-center justify-center mb-3">
                <AlertCircle className="w-6 h-6" />
              </div>
              <h4 className="text-white font-medium text-base mb-1">
                Camera Access Needed
              </h4>
              <p className="text-slate-300 text-xs leading-relaxed mb-6">
                {error}
              </p>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#FAF8F5] text-[#1E1B18] text-xs font-semibold hover:bg-white active:scale-95 transition-all shadow-md"
              >
                <UploadCloud className="w-4 h-4 text-[#B28B67]" />
                Use Device Camera or Photo Library
              </button>
            </div>
          ) : (
            <>
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="w-full h-full object-cover"
              />
              {/* Architectural Grid overlay */}
              <div className="absolute inset-0 pointer-events-none border border-white/20 m-6 rounded-2xl flex flex-col justify-between">
                <div className="flex justify-between p-3">
                  <span className="w-4 h-4 border-t-2 border-l-2 border-[#B28B67]" />
                  <span className="w-4 h-4 border-t-2 border-r-2 border-[#B28B67]" />
                </div>
                <div className="text-center">
                  <span className="bg-black/40 backdrop-blur-xs text-white/90 text-[11px] px-3 py-1 rounded-full border border-white/10">
                    Align key walls & natural light
                  </span>
                </div>
                <div className="flex justify-between p-3">
                  <span className="w-4 h-4 border-b-2 border-l-2 border-[#B28B67]" />
                  <span className="w-4 h-4 border-b-2 border-r-2 border-[#B28B67]" />
                </div>
              </div>
            </>
          )}

          <canvas ref={canvasRef} className="hidden" />
          {/* Hidden native input for direct device camera trigger fallback */}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            className="hidden"
            onChange={handleNativeCameraFallback}
          />
        </div>

        {/* Footer controls */}
        <div className="p-4 bg-[#FAF8F5] border-t border-[#E6DFD5] flex items-center justify-between">
          <button
            type="button"
            onClick={toggleFacingMode}
            disabled={!!error || isInitializing}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium text-[#797167] hover:text-[#1E1B18] hover:bg-[#EFE9E2] disabled:opacity-40 transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Switch View
          </button>

          <button
            type="button"
            onClick={handleCapture}
            disabled={!!error || isInitializing}
            className="flex items-center justify-center w-14 h-14 rounded-full bg-[#1E1B18] text-white hover:bg-[#332F2A] active:scale-95 disabled:opacity-40 transition-all shadow-md group"
            aria-label="Capture photo"
          >
            <div className="w-11 h-11 rounded-full border-2 border-white/80 group-hover:border-white flex items-center justify-center">
              <Camera className="w-5 h-5 text-white" />
            </div>
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="text-xs font-medium text-[#B28B67] hover:underline px-2 py-1"
          >
            Choose File
          </button>
        </div>
      </div>
    </div>
  );
};
