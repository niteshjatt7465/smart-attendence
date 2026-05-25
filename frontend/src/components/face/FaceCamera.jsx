import { useEffect, useRef, memo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Scan, UserCheck, AlertCircle, Loader2 } from 'lucide-react';
import { Progress } from '@/components/ui/progress';

const STATUS_CONFIG = {
  idle: { text: 'Ready to scan', icon: Scan, color: 'text-white/60' },
  scanning: { text: 'Scanning…', icon: Scan, color: 'text-cyan-400' },
  detected: { text: 'Face Detected', icon: UserCheck, color: 'text-blue-400' },
  matched: { text: 'Identity Verified', icon: UserCheck, color: 'text-green-400' },
  marked: { text: 'Attendance Marked Successfully', icon: UserCheck, color: 'text-emerald-400' },
  unknown: { text: 'Unknown Face', icon: AlertCircle, color: 'text-amber-400' },
  duplicate: { text: 'Already Marked Today', icon: AlertCircle, color: 'text-orange-400' },
  loading: { text: 'Loading AI Models…', icon: Loader2, color: 'text-purple-400' },
};

export const FaceCamera = memo(function FaceCamera({
  videoRef,
  active,
  status = 'idle',
  confidence = 0,
  studentName,
  modelsLoading,
  modelsError,
  cameraError,
  canvasRef,
}) {
  const overlayRef = useRef(null);
  const config = STATUS_CONFIG[status] || STATUS_CONFIG.idle;
  const Icon = config.icon;

  useEffect(() => {
    if (canvasRef?.current && videoRef?.current && active) {
      const sync = () => {
        const v = videoRef.current;
        const c = canvasRef.current;
        if (v && c) {
          c.width = v.videoWidth;
          c.height = v.videoHeight;
        }
      };
      videoRef.current?.addEventListener('loadeddata', sync);
      return () => videoRef.current?.removeEventListener('loadeddata', sync);
    }
  }, [active, videoRef, canvasRef]);

  return (
    <div className="relative w-full max-w-2xl mx-auto">
      <motion.div
        className="relative rounded-2xl overflow-hidden border-2 border-blue-500/30 neon-glow-blue"
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        style={{ perspective: '1000px' }}
      >
        <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 via-transparent to-purple-500/10 pointer-events-none z-10" />

        {/* Corner brackets */}
        {['tl', 'tr', 'bl', 'br'].map((corner) => (
          <div
            key={corner}
            className={`absolute w-8 h-8 border-cyan-400 z-20 ${
              corner.includes('t') ? 'top-3 border-t-2' : 'bottom-3 border-b-2'
            } ${corner.includes('l') ? 'left-3 border-l-2' : 'right-3 border-r-2'}`}
          />
        ))}

        {/* Scan line */}
        {status === 'scanning' && (
          <div className="absolute left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-cyan-400 to-transparent scan-line z-20 shadow-[0_0_20px_#06b6d4]" />
        )}

        <div className="relative aspect-video bg-black/80">
          <video
            ref={videoRef}
            className="w-full h-full object-cover mirror"
            style={{ transform: 'scaleX(-1)' }}
            playsInline
            muted
          />
          <canvas
            ref={canvasRef}
            className="absolute inset-0 w-full h-full pointer-events-none"
            style={{ transform: 'scaleX(-1)' }}
          />

          {!active && !cameraError && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/60 z-10 gap-2 px-6 text-center">
              <p className="text-white/50 text-sm">Starting camera… Allow permission if asked</p>
            </div>
          )}

          {cameraError && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-red-950/80 z-30 gap-2 px-6 text-center">
              <AlertCircle className="w-10 h-10 text-red-400" />
              <p className="text-sm text-red-200">{cameraError}</p>
            </div>
          )}

          {modelsLoading && active && (
            <div className="absolute top-3 right-3 z-30 flex items-center gap-2 px-3 py-1.5 rounded-full bg-black/70 border border-purple-500/40">
              <Loader2 className="w-4 h-4 text-purple-400 animate-spin" />
              <p className="text-xs text-purple-300">Loading AI…</p>
            </div>
          )}

          {modelsError && !modelsLoading && (
            <div className="absolute bottom-3 left-3 right-3 z-30 px-3 py-2 rounded-lg bg-amber-500/20 border border-amber-500/40 text-xs text-amber-200 text-center">
              {modelsError}
            </div>
          )}
        </div>

        {/* Face detection box overlay */}
        <AnimatePresence>
          {(status === 'detected' || status === 'matched' || status === 'marked') && (
            <motion.div
              className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-56 border-2 border-cyan-400/80 rounded-lg z-20 pointer-events-none"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              style={{ boxShadow: '0 0 30px rgba(6,182,212,0.4), inset 0 0 20px rgba(6,182,212,0.1)' }}
            />
          )}
        </AnimatePresence>
      </motion.div>

      {/* Status bar */}
      <motion.div
        className="mt-4 glass-panel rounded-xl p-4 flex items-center gap-4"
        layout
      >
        <div className={`p-2 rounded-lg bg-white/5 ${config.color}`}>
          <Icon className={`w-5 h-5 ${status === 'loading' || status === 'scanning' ? 'animate-spin' : ''}`} />
        </div>
        <div className="flex-1">
          <p className={`font-medium ${config.color}`}>{config.text}</p>
          {studentName && <p className="text-sm text-white/60 mt-0.5">{studentName}</p>}
        </div>
        {confidence > 0 && (
          <div className="text-right min-w-[80px]">
            <p className="text-xs text-white/40">Confidence</p>
            <p className="text-lg font-display text-cyan-400">{confidence}%</p>
          </div>
        )}
      </motion.div>

      {confidence > 0 && (
        <div className="mt-2">
          <Progress value={confidence} className="h-1" />
        </div>
      )}
    </div>
  );
});
