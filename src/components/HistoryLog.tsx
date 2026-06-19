import React, { useState, useMemo } from 'react';
import { LogEntry, ActivityCategory } from '../types';
import { Search, Trash2, Filter, RefreshCw, Calendar, ArrowUpDown, ChevronLeft, ChevronRight } from 'lucide-react';

interface HistoryLogProps {
  logs: LogEntry[];
  onDeleteLog: (id: string) => void;
  onClearHistory: () => void;
}

export default function HistoryLog({ logs, onDeleteLog, onClearHistory }: HistoryLogProps) {
  const [selectedCategory, setSelectedCategory] = useState<ActivityCategory | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortOrder, setSortOrder] = useState<'desc' | 'asc'>('desc');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  // Filter & Sort process
  const filteredAndSortedLogs = useMemo(() => {
    let result = [...logs];

    // 1. Filter by category
    if (selectedCategory !== 'all') {
      result = result.filter(item => item.category === selectedCategory);
    }

    // 2. Filter by Search Query (notes, specific details etc)
    if (searchQuery.trim() !== '') {
      const q = searchQuery.toLowerCase();
      result = result.filter(item => 
        item.notes?.toLowerCase().includes(q) || 
        item.category.toLowerCase().includes(q)
      );
    }

    // 3. Sort chronologically
    result.sort((a, b) => {
      const t1 = new Date(a.timestamp).getTime();
      const t2 = new Date(b.timestamp).getTime();
      return sortOrder === 'desc' ? t2 - t1 : t1 - t2;
    });

    return result;
  }, [logs, selectedCategory, searchQuery, sortOrder]);

  // Paginated chunk
  const paginatedLogs = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return filteredAndSortedLogs.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredAndSortedLogs, currentPage]);

  const totalPages = Math.ceil(filteredAndSortedLogs.length / itemsPerPage) || 1;

  const handleCategoryChange = (cat: ActivityCategory | 'all') => {
    setSelectedCategory(cat);
    setCurrentPage(1); // reset page
  };

  const CATEGORY_TAG_STYLES = {
    transport: 'bg-emerald-950 text-emerald-300 border-emerald-500/20',
    energy: 'bg-amber-950 text-amber-300 border-amber-500/20',
    food: 'bg-lime-950 text-lime-300 border-lime-500/20',
    waste: 'bg-rose-950 text-rose-300 border-rose-500/20',
    water: 'bg-sky-950 text-sky-300 border-sky-500/20',
    shopping: 'bg-indigo-950 text-indigo-300 border-indigo-500/20'
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl" id="history-panel">
      
      {/* Header and Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <h3 className="text-xl font-bold text-white">Historical Carbon Ledger</h3>
          <p className="text-xs text-slate-400 mt-1">Review, filter, and audit your complete timeline of carbon choices and emissions.</p>
        </div>

        {logs.length > 0 && (
          <button 
            onClick={() => {
              if (window.confirm("Are you absolutely sure you want to purge all historical footprint records? This cannot be undone.")) {
                onClearHistory();
              }
            }}
            className="text-xs font-mono text-rose-400 hover:text-rose-300 self-start md:self-center"
          >
            Clear Entire Logs
          </button>
        )}
      </div>

      {/* Filters Strip */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 py-4 border-y border-slate-800 mb-6 font-mono text-xs">
        
        {/* Category switcher tabs */}
        <div className="flex flex-wrap gap-2">
          {['all', 'transport', 'energy', 'food', 'waste', 'water', 'shopping'].map(cat => (
            <button
              key={cat}
              onClick={() => handleCategoryChange(cat as any)}
              className={`px-3 py-1.5 rounded-xl border text-xs capitalize font-medium transition ${
                selectedCategory === cat
                  ? 'bg-emerald-600 border-emerald-500 text-white'
                  : 'bg-slate-850 hover:bg-slate-800 border-slate-800 text-slate-400'
              }`}
            >
              {cat === 'all' ? 'All categories' : cat === 'energy' ? 'Utilities' : cat}
            </button>
          ))}
        </div>

        {/* Sorting Toggles */}
        <button
          onClick={() => setSortOrder(prev => prev === 'desc' ? 'asc' : 'desc')}
          className="px-3 py-1.5 bg-slate-850 border border-slate-800 hover:bg-slate-800 text-slate-300 rounded-xl flex items-center space-x-1.5 self-start md:self-center transition"
        >
          <ArrowUpDown className="w-3.5 h-3.5 text-emerald-400" />
          <span>Sort: {sortOrder === 'desc' ? 'Newest first' : 'Oldest first'}</span>
        </button>

      </div>

      {/* Search Bar Input */}
      <div className="relative mb-6">
        <label htmlFor="ledger-search-input" className="sr-only">Search activity descriptions</label>
        <Search className="absolute left-3.5 top-3.5 text-slate-500 w-4.5 h-4.5" />
        <input
          id="ledger-search-input"
          type="text"
          placeholder="Filter logs by custom description index..."
          value={searchQuery}
          onChange={(e) => {
            setSearchQuery(e.target.value);
            setCurrentPage(1);
          }}
          className="w-full h-11 pl-11 pr-4 bg-slate-850 border border-slate-800 text-slate-100 rounded-xl outline-none text-xs focus:border-emerald-500"
        />
      </div>

      {/* Tables list container */}
      {paginatedLogs.length === 0 ? (
        <div className="text-center py-20 bg-slate-850/40 rounded-2xl border border-dashed border-slate-800">
          <Calendar className="w-12 h-12 text-slate-700 mx-auto mb-2" />
          <p className="text-sm text-slate-300 font-medium">No records match the current filters</p>
          <p className="text-xs text-slate-500 mt-1">Try resetting category filters or searching a different term.</p>
        </div>
      ) : (
        <div className="space-y-3" id="ledger-entries-rows">
          {paginatedLogs.map((log) => {
            const humanDate = new Date(log.timestamp).toLocaleDateString('en-US', {
              month: 'short',
              day: 'numeric',
              hour: '2-digit',
              minute: '2-digit'
            });

            return (
              <div 
                key={log.id}
                className="p-4 bg-slate-850 border border-slate-800 rounded-2xl hover:border-slate-755 transition duration-150 flex flex-col md:flex-row justify-between items-start md:items-center gap-4"
              >
                <div className="space-y-1.5 max-w-2xl">
                  {/* Category Pill and Timestamp */}
                  <div className="flex items-center space-x-2.5">
                    <span className={`text-[9px] font-bold font-mono uppercase tracking-wider px-2 py-0.5 rounded border ${
                      CATEGORY_TAG_STYLES[log.category] || 'bg-slate-800 text-slate-400'
                    }`}>
                      {log.category === 'energy' ? 'utility energy' : log.category}
                    </span>
                    <span className="text-[10px] text-slate-500 font-mono flex items-center">
                      <Calendar className="w-3 h-3 mr-1" /> {humanDate}
                    </span>
                  </div>

                  {/* Log Note description */}
                  <p className="text-slate-100 text-xs font-medium font-sans">
                    {log.notes || 'Activity entry logged without note details.'}
                  </p>
                </div>

                <div className="flex items-center justify-between md:justify-end w-full md:w-auto gap-4 py-2 md:py-0 border-t border-slate-800/60 md:border-t-0">
                  <div className="text-left md:text-right font-mono">
                    <span className="text-sm font-bold text-slate-150 block">{log.emission.toFixed(1)} kg</span>
                    <span className="text-[9px] text-slate-500 uppercase tracking-widest block font-medium">CO₂e emission</span>
                  </div>

                  {/* Remove specific log entry button */}
                  <button
                    onClick={() => onDeleteLog(log.id)}
                    className="p-2 rounded-xl text-slate-400 hover:text-rose-400 hover:bg-rose-950/20 border border-slate-800 hover:border-rose-500/20 transition shrink-0"
                    id={`delete-log-${log.id}`}
                    title="Remove entries row"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

              </div>
            );
          })}

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between pt-6 font-mono text-xs text-slate-400">
              <span>Showing Page {currentPage} of {totalPages} ({filteredAndSortedLogs.length} total rows)</span>
              
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                  disabled={currentPage === 1}
                  className={`p-2 rounded-xl border border-slate-800 bg-slate-850 hover:bg-slate-800 transition ${
                    currentPage === 1 ? 'opacity-30 cursor-not-allowed' : ''
                  }`}
                  id="btn-prev-page"
                  title="Previous page"
                >
                  <ChevronLeft className="w-4 h-4 text-emerald-400" />
                </button>

                <button
                  onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                  disabled={currentPage === totalPages}
                  className={`p-2 rounded-xl border border-slate-800 bg-slate-850 hover:bg-slate-800 transition ${
                    currentPage === totalPages ? 'opacity-30 cursor-not-allowed' : ''
                  }`}
                  id="btn-next-page"
                  title="Next page"
                >
                  <ChevronRight className="w-4 h-4 text-emerald-400" />
                </button>
              </div>

            </div>
          )}

        </div>
      )}

    </div>
  );
}
