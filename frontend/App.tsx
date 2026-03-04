
import React, { useState, useEffect } from 'react';
import { VocabEntry, NewVocabEntry, ExtractedVocab } from './types';
import VocabForm from './components/VocabForm';
import VocabCard from './components/VocabCard';
import FileScanner from './components/FileScanner';
import ExtractionReview from './components/ExtractionReview';
import { apiService } from './services/apiService';

const App: React.FC = () => {
  const [entries, setEntries] = useState<VocabEntry[]>([]);
  const [editingEntry, setEditingEntry] = useState<VocabEntry | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Magic Scanner States
  const [showScanner, setShowScanner] = useState(false);
  const [extractedItems, setExtractedItems] = useState<ExtractedVocab[] | null>(null);

  useEffect(() => {
    loadEntries();
  }, []);

  const loadEntries = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await apiService.fetchEntries();
      setEntries(data);
    } catch (err) {
      setError("Unable to connect to your database. Please check your server.");
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddOrUpdate = async (newData: NewVocabEntry) => {
    try {
      if (editingEntry) {
        const updated = await apiService.updateEntry(editingEntry.id, newData);
        setEntries(prev => prev.map(entry => entry.id === editingEntry.id ? updated : entry));
        setEditingEntry(null);
      } else {
        const created = await apiService.createEntry(newData);
        setEntries(prev => [created, ...prev]);
      }
    } catch (err) {
      alert("Failed to save word to database.");
    }
  };

  const handleBulkAdd = async (items: ExtractedVocab[]) => {
    try {
      setIsLoading(true);
      const newEntries = await apiService.bulkCreateEntries(items);
      setEntries(prev => [...newEntries, ...prev]);
      setExtractedItems(null);
      setShowScanner(false);
    } catch (err) {
      alert("Failed to perform bulk upload.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm("Are you sure you want to delete this word from your database?")) {
      try {
        await apiService.deleteEntry(id);
        setEntries(prev => prev.filter(entry => entry.id !== id));
        if (editingEntry?.id === id) setEditingEntry(null);
      } catch (err) {
        alert("Failed to delete word.");
      }
    }
  };

  const handleEdit = (entry: VocabEntry) => {
    setEditingEntry(entry);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const filteredEntries = entries.filter(e => 
    e.english.toLowerCase().includes(searchQuery.toLowerCase()) || 
    e.arabic.includes(searchQuery)
  );

  return (
    <div className="min-h-screen bg-[#f1f5f9] pb-20">
      {/* Decorative Header */}
      <div className="bg-gradient-to-br from-teal-800 to-emerald-900 text-white pt-12 pb-24 px-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
          <svg className="w-64 h-64" fill="currentColor" viewBox="0 0 24 24">
            <path d="M12 2L4.5 20.29l.71.71L12 18l6.79 3 .71-.71z" />
          </svg>
        </div>
        
        <div className="max-w-4xl mx-auto text-center relative z-10">
          <h1 className="text-4xl md:text-5xl font-bold mb-4 tracking-tight">
            Arabic Lexicon Builder
          </h1>
          <p className="text-teal-100 text-lg md:text-xl font-light max-w-2xl mx-auto">
            Build your vocabulary with precision. Save words, explore linguistic roots, and master the Arabic language.
          </p>
          
          <div className="mt-8 flex justify-center gap-4 flex-wrap">
            <div className="bg-white/10 backdrop-blur-sm px-6 py-2 rounded-full border border-white/20">
              <span className="text-teal-300 font-bold mr-2">{isLoading ? '...' : entries.length}</span>
              <span className="text-sm font-medium uppercase tracking-widest">Words in Database</span>
            </div>
            
            <button 
              onClick={() => setShowScanner(true)}
              className="bg-amber-500 hover:bg-amber-400 text-amber-950 px-6 py-2 rounded-full font-bold shadow-lg shadow-amber-900/20 flex items-center gap-2 transition-all transform hover:scale-105 active:scale-95"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
              Magic Scan
            </button>
          </div>
        </div>
      </div>

      <main className="max-w-4xl mx-auto px-6 -mt-12 relative z-20">
        <VocabForm 
          onSubmit={handleAddOrUpdate} 
          editingEntry={editingEntry}
          onCancel={() => setEditingEntry(null)}
        />

        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 rounded-2xl flex items-center gap-3">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            <p className="font-medium">{error}</p>
            <button onClick={loadEntries} className="ml-auto underline text-sm">Retry Connection</button>
          </div>
        )}

        {/* Search & Stats Bar */}
        <div className="mb-6 flex flex-col sm:flex-row items-center gap-4 bg-white/50 backdrop-blur-md p-4 rounded-2xl border border-white shadow-sm">
          <div className="relative flex-1 w-full">
            <span className="absolute inset-y-0 left-0 pl-4 flex items-center text-slate-400">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </span>
            <input
              type="text"
              placeholder="Search your database..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-11 pr-4 py-3 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition-all shadow-sm"
            />
          </div>
        </div>

        {/* Content List */}
        <div className="grid grid-cols-1 gap-6">
          {isLoading ? (
            <div className="space-y-4">
              {[1, 2, 3].map(i => (
                <div key={i} className="h-32 bg-white rounded-2xl border border-slate-100 animate-pulse" />
              ))}
            </div>
          ) : filteredEntries.length > 0 ? (
            filteredEntries.map(entry => (
              <VocabCard 
                key={entry.id} 
                entry={entry} 
                onEdit={handleEdit} 
                onDelete={handleDelete}
              />
            ))
          ) : (
            <div className="text-center py-20 bg-white rounded-3xl border border-dashed border-slate-300">
              <div className="inline-block p-4 bg-slate-50 rounded-full mb-4">
                <svg className="w-12 h-12 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                </svg>
              </div>
              <h3 className="text-xl font-medium text-slate-900">Your lexicon is empty</h3>
              <p className="text-slate-500 mt-2">Start adding words manually or use "Magic Scan" to import from a file.</p>
            </div>
          )}
        </div>
      </main>

      {/* Modals */}
      {showScanner && !extractedItems && (
        <FileScanner 
          onExtracted={(items) => setExtractedItems(items)} 
          onClose={() => setShowScanner(false)} 
        />
      )}
      
      {extractedItems && (
        <ExtractionReview 
          items={extractedItems} 
          onConfirm={handleBulkAdd} 
          onCancel={() => setExtractedItems(null)} 
        />
      )}

      <footer className="mt-20 text-center text-slate-400 text-sm">
        <p>© {new Date().getFullYear()} Arabic Lexicon Builder • Powered by Neon PostgreSQL</p>
      </footer>
    </div>
  );
};

export default App;
