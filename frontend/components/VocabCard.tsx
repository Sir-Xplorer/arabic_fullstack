
import React, { useState, useRef } from 'react';
import { VocabEntry } from '../types';
import { getLinguisticInsight, getArabicAudio } from '../services/geminiService';
import { decode, decodeAudioData } from '../utils/audioUtils';

interface VocabCardProps {
  entry: VocabEntry;
  onEdit: (entry: VocabEntry) => void;
  onDelete: (id: string) => void;
}

const VocabCard: React.FC<VocabCardProps> = ({ entry, onEdit, onDelete }) => {
  const [insight, setInsight] = useState<any>(null);
  const [insightLoading, setInsightLoading] = useState(false);
  const [audioLoading, setAudioLoading] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  
  const audioContextRef = useRef<AudioContext | null>(null);

  const handleGetInsight = async () => {
    if (insight) {
      setInsight(null);
      return;
    }
    setInsightLoading(true);
    try {
      const data = await getLinguisticInsight(entry.arabic, entry.english);
      setInsight(data);
    } catch (err) {
      alert("Failed to fetch AI insights. Please try again.");
    } finally {
      setInsightLoading(false);
    }
  };

  const handlePlayAudio = async () => {
    if (audioLoading || isPlaying) return;
    
    setAudioLoading(true);
    try {
      const base64 = await getArabicAudio(entry.arabic);
      
      if (!audioContextRef.current) {
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      }
      
      const ctx = audioContextRef.current;
      const audioBuffer = await decodeAudioData(decode(base64), ctx, 24000, 1);
      
      const source = ctx.createBufferSource();
      source.buffer = audioBuffer;
      source.connect(ctx.destination);
      
      source.onended = () => setIsPlaying(false);
      
      setIsPlaying(true);
      source.start();
    } catch (err) {
      alert("Failed to generate audio. Please check your connection.");
    } finally {
      setAudioLoading(false);
    }
  };

  return (
    <div className="group bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-all duration-300 p-6 overflow-hidden relative">
      <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
        {/* English Column */}
        <div className="flex-1 order-2 sm:order-1">
          <span className="text-xs font-bold text-teal-600 uppercase tracking-widest block mb-1">Meaning</span>
          <h3 className="text-xl font-semibold text-slate-800 capitalize leading-tight">
            {entry.english}
          </h3>
        </div>

        {/* Arabic Column */}
        <div className="flex-1 text-right order-1 sm:order-2 w-full sm:w-auto flex flex-col items-end">
          <span className="text-xs font-bold text-amber-600 uppercase tracking-widest block mb-1">Arabic</span>
          <div className="flex items-center gap-3">
            <button
              onClick={handlePlayAudio}
              disabled={audioLoading}
              className={`p-2 rounded-full transition-all ${
                isPlaying 
                ? 'bg-amber-500 text-white animate-pulse' 
                : 'bg-amber-50 text-amber-600 hover:bg-amber-100'
              }`}
              title="Listen Pronunciation"
            >
              {audioLoading ? (
                <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
              ) : (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
                </svg>
              )}
            </button>
            <p className="text-3xl font-bold arabic-text text-slate-900 leading-normal" dir="rtl">
              {entry.arabic}
            </p>
          </div>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-slate-50">
        <div className="flex gap-2">
          <button
            onClick={() => onEdit(entry)}
            className="p-2 text-slate-400 hover:text-teal-600 hover:bg-teal-50 rounded-lg transition-all"
            title="Edit"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
            </svg>
          </button>
          <button
            onClick={() => onDelete(entry.id)}
            className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
            title="Delete"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
        </div>

        <button
          onClick={handleGetInsight}
          disabled={insightLoading}
          className={`flex items-center gap-2 px-4 py-1.5 rounded-full text-sm font-medium transition-all ${
            insight 
            ? 'bg-amber-100 text-amber-700 hover:bg-amber-200' 
            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
          }`}
        >
          {insightLoading ? (
            <svg className="animate-spin h-4 w-4 text-slate-500" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
          ) : (
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
          )}
          {insight ? 'Hide Insights' : 'AI Insight'}
        </button>
      </div>

      {insight && (
        <div className="mt-4 p-4 bg-slate-50 rounded-xl border border-slate-100 animate-in fade-in slide-in-from-top-2 duration-300">
          <div className="mb-3">
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Deep Insight</h4>
            <p className="text-sm text-slate-700 leading-relaxed italic">
              {insight.insight}
            </p>
          </div>
          <div>
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Example</h4>
            <div className="bg-white p-3 rounded-lg border border-slate-100">
              <p className="text-lg arabic-text text-teal-800 text-right mb-1" dir="rtl">{insight.exampleArabic}</p>
              <p className="text-xs text-slate-500">{insight.exampleEnglish}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default VocabCard;
