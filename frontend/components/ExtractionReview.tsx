
import React, { useState } from 'react';
import { ExtractedVocab } from '../types';

interface ExtractionReviewProps {
  items: ExtractedVocab[];
  onConfirm: (selectedItems: ExtractedVocab[]) => void;
  onCancel: () => void;
}

const ExtractionReview: React.FC<ExtractionReviewProps> = ({ items, onConfirm, onCancel }) => {
  const [reviewItems, setReviewItems] = useState(items.map((item, idx) => ({ ...item, id: idx, selected: true })));

  const toggleSelect = (id: number) => {
    setReviewItems(prev => prev.map(item => item.id === id ? { ...item, selected: !item.selected } : item));
  };

  const handleValueChange = (id: number, field: 'arabic' | 'english', value: string) => {
    setReviewItems(prev => prev.map(item => item.id === id ? { ...item, [field]: value } : item));
  };

  const handleAdd = () => {
    const selected = reviewItems.filter(i => i.selected).map(({ arabic, english }) => ({ arabic, english }));
    onConfirm(selected);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl max-h-[80vh] flex flex-col overflow-hidden animate-in slide-in-from-bottom-4 duration-300">
        <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
          <div>
            <h2 className="text-xl font-bold text-slate-800">Review Extracted Words</h2>
            <p className="text-sm text-slate-500">We found {items.length} words. Select the ones you want to keep.</p>
          </div>
          <button onClick={onCancel} className="text-slate-400 hover:text-slate-600">
             <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {reviewItems.map((item) => (
            <div 
              key={item.id} 
              className={`flex items-center gap-4 p-4 rounded-2xl border transition-all ${item.selected ? 'border-teal-200 bg-teal-50/30' : 'border-slate-100 opacity-60'}`}
            >
              <input 
                type="checkbox" 
                checked={item.selected} 
                onChange={() => toggleSelect(item.id)}
                className="w-5 h-5 rounded border-slate-300 text-teal-600 focus:ring-teal-500"
              />
              <div className="flex-1 grid grid-cols-2 gap-4">
                <input 
                  type="text" 
                  value={item.english} 
                  onChange={(e) => handleValueChange(item.id, 'english', e.target.value)}
                  className="bg-white border border-slate-200 rounded-lg px-3 py-2 text-sm font-medium focus:ring-1 focus:ring-teal-500 outline-none"
                />
                <input 
                  type="text" 
                  dir="rtl"
                  value={item.arabic} 
                  onChange={(e) => handleValueChange(item.id, 'arabic', e.target.value)}
                  className="bg-white border border-slate-200 rounded-lg px-3 py-2 text-lg arabic-text text-right focus:ring-1 focus:ring-teal-500 outline-none"
                />
              </div>
            </div>
          ))}
        </div>

        <div className="p-6 border-t border-slate-100 bg-slate-50 flex gap-3 justify-end">
          <button onClick={onCancel} className="px-6 py-2.5 text-slate-600 font-medium hover:text-slate-800">
            Discard All
          </button>
          <button 
            onClick={handleAdd}
            className="px-8 py-2.5 bg-teal-600 hover:bg-teal-700 text-white rounded-xl shadow-lg shadow-teal-200 font-bold transition-all transform active:scale-95"
          >
            Add Selected ({reviewItems.filter(i => i.selected).length})
          </button>
        </div>
      </div>
    </div>
  );
};

export default ExtractionReview;
