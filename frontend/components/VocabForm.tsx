
import React, { useState, useEffect, useRef } from 'react';
import { NewVocabEntry, VocabEntry } from '../types';
import { transliterateToArabic, phoneticHint } from '../utils/arabicTransliteration';

interface VocabFormProps {
  onSubmit: (entry: NewVocabEntry) => void;
  editingEntry?: VocabEntry | null;
  onCancel: () => void;
}

const VocabForm: React.FC<VocabFormProps> = ({ onSubmit, editingEntry, onCancel }) => {
  const [english, setEnglish] = useState('');
  const [arabic, setArabic] = useState('');
  const [isSmartInput, setIsSmartInput] = useState(true);
  const arabicInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (editingEntry) {
      setEnglish(editingEntry.english);
      setArabic(editingEntry.arabic);
    } else {
      setEnglish('');
      setArabic('');
    }
  }, [editingEntry]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!english.trim() || !arabic.trim()) return;
    onSubmit({ english, arabic });
    if (!editingEntry) {
      setEnglish('');
      setArabic('');
    }
  };

  const handleArabicChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    if (isSmartInput) {
      // If the last character entered is Latin, convert it
      const lastChar = value.slice(-1);
      if (/[a-zA-Z]/.test(lastChar)) {
        const transliterated = transliterateToArabic(value);
        setArabic(transliterated);
        return;
      }
    }
    setArabic(value);
  };

  return (
    <form 
      onSubmit={handleSubmit}
      className="bg-white rounded-2xl shadow-xl p-6 mb-8 border border-slate-100 transition-all duration-300"
    >
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-lg font-bold text-slate-800">
          {editingEntry ? 'Edit Word' : 'Add New Word'}
        </h2>
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-tighter">
            Smart Phonetic Input
          </span>
          <button
            type="button"
            onClick={() => setIsSmartInput(!isSmartInput)}
            className={`w-10 h-5 rounded-full transition-colors relative ${isSmartInput ? 'bg-teal-500' : 'bg-slate-300'}`}
          >
            <div className={`absolute top-1 w-3 h-3 bg-white rounded-full transition-all ${isSmartInput ? 'left-6' : 'left-1'}`} />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="flex flex-col space-y-2">
          <label className="text-sm font-semibold text-slate-500 uppercase tracking-wider ml-1">
            English Meaning
          </label>
          <input
            type="text"
            value={english}
            onChange={(e) => setEnglish(e.target.value)}
            placeholder="e.g. Peace"
            className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition-all text-slate-800 text-lg"
            required
          />
        </div>

        <div className="flex flex-col space-y-2">
          <label className="text-sm font-semibold text-slate-500 uppercase tracking-wider text-right mr-1">
            Arabic Word / Phrase
          </label>
          <div className="relative">
            <input
              ref={arabicInputRef}
              type="text"
              value={arabic}
              onChange={handleArabicChange}
              dir="rtl"
              placeholder={isSmartInput ? "Type phonetically (e.g. 'salam')" : "Type Arabic..."}
              className={`w-full px-4 py-3 bg-slate-50 border rounded-xl focus:ring-2 outline-none transition-all text-slate-800 text-2xl arabic-text ${
                isSmartInput ? 'border-amber-200 focus:ring-amber-500' : 'border-slate-200 focus:ring-teal-500'
              }`}
              required
            />
            {isSmartInput && (
              <div className="absolute -bottom-5 right-0 text-[10px] text-amber-600 font-medium">
                Phonetic mode active: {phoneticHint.split(',').slice(0, 5).join(',')}...
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="mt-8 flex gap-3 justify-end">
        {editingEntry && (
          <button
            type="button"
            onClick={onCancel}
            className="px-6 py-2.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors font-medium"
          >
            Cancel
          </button>
        )}
        <button
          type="submit"
          className="px-8 py-2.5 bg-teal-600 hover:bg-teal-700 text-white rounded-xl shadow-lg shadow-teal-200 transition-all transform active:scale-95 font-semibold flex items-center gap-2"
        >
          {editingEntry ? 'Update Entry' : 'Add to Collection'}
        </button>
      </div>
    </form>
  );
};

export default VocabForm;
