import React, { useState } from 'react';
import { X, Download, Copy, Check, Award, Sparkles } from 'lucide-react';
import confetti from 'canvas-confetti';

interface ExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  imageDataUrl: string | null;
  code: string;
  projectTitle: string;
}

export const ExportModal: React.FC<ExportModalProps> = ({
  isOpen,
  onClose,
  imageDataUrl,
  code,
  projectTitle
}) => {
  const [copiedCode, setCopiedCode] = useState(false);
  const [studentName, setStudentName] = useState('Young Coder');

  if (!isOpen) return null;

  const handleDownload = () => {
    if (!imageDataUrl) return;
    const a = document.createElement('a');
    a.href = imageDataUrl;
    a.download = `${projectTitle.toLowerCase().replace(/\s+/g, '-')}-drawing.png`;
    a.click();

    // Trigger celebration confetti!
    confetti({
      particleCount: 80,
      spread: 70,
      origin: { y: 0.6 }
    });
  };

  const handleCopyCode = () => {
    navigator.clipboard.writeText(code);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-xl flex flex-col shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Modal Header */}
        <div className="p-4 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center border border-emerald-500/20">
              <Award className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white m-0">Export & Share Artwork</h2>
              <p className="text-xs text-slate-400">Save your creation or download your project code</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 flex flex-col gap-4">
          {/* Image Preview Card */}
          {imageDataUrl ? (
            <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 flex flex-col items-center">
              <img
                src={imageDataUrl}
                alt="Turtle Drawing Preview"
                className="max-h-52 object-contain rounded-lg shadow-md border border-slate-800/80"
              />
              <div className="mt-2 text-xs text-slate-400 flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                <span>{projectTitle} by {studentName}</span>
              </div>
            </div>
          ) : (
            <div className="p-6 text-center text-xs text-slate-500 bg-slate-950 rounded-xl border border-slate-800">
              Run your code to generate a canvas screenshot!
            </div>
          )}

          {/* Student Name for Certificate */}
          <div>
            <label className="text-xs font-medium text-slate-300 block mb-1">
              Programmer Name:
            </label>
            <input
              type="text"
              value={studentName}
              onChange={(e) => setStudentName(e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-1.5 text-sm text-slate-100 focus:outline-none focus:ring-2 focus:ring-cyan-500"
              placeholder="Enter your name..."
            />
          </div>

          {/* Action Buttons */}
          <div className="grid grid-cols-2 gap-3 pt-2">
            <button
              onClick={handleDownload}
              disabled={!imageDataUrl}
              className="flex items-center justify-center gap-2 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-bold py-2.5 px-4 rounded-xl shadow-lg shadow-emerald-500/20 text-xs transition-all disabled:opacity-50 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Download PNG Image</span>
            </button>

            <button
              onClick={handleCopyCode}
              className="flex items-center justify-center gap-2 bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold py-2.5 px-4 rounded-xl border border-slate-700 text-xs transition-colors cursor-pointer"
            >
              {copiedCode ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
              <span>{copiedCode ? 'Code Copied!' : 'Copy Python Code'}</span>
            </button>
          </div>

          {/* Designer signature */}
          <div className="pt-2 border-t border-slate-800/60 flex items-center justify-center gap-1.5 text-[11px] text-slate-500">
            <span>TurtleTrinket Studio</span>
            <span>•</span>
            <span>crafted by</span>
            <span className="text-slate-300 font-medium tracking-wide bg-gradient-to-r from-slate-200 to-cyan-200 bg-clip-text text-transparent">
              Sudhanshu Ghosh
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
