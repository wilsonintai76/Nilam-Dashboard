import React, { useState, useMemo, useEffect } from 'react';
import { BookRecord, StudentStats } from '../types';
import { Search, ChevronUp, ChevronDown, Filter, ChevronLeft, ChevronRight, Calendar } from 'lucide-react';

interface RecentTableProps {
  data: BookRecord[];
  studentStats: StudentStats[];
  searchTerm: string;
  onSearchTermChange: (term: string) => void;
  filterLanguage: string;
  onFilterLanguageChange: (language: string) => void;
  filterMonth: string;
  onFilterMonthChange: (month: string) => void;
}

type SortKey = keyof BookRecord;
type SortDirection = 'asc' | 'desc';

interface SortConfig {
  key: SortKey;
  direction: SortDirection;
}

const ITEMS_PER_PAGE = 20;

// Helper to parse date string for month filtering
const getMonthYear = (dateStr: string): string => {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) return '';
    
    return `${date.toLocaleString('default', { month: 'short' })} ${date.getFullYear()}`;
};

const RecentTable: React.FC<RecentTableProps> = ({ 
  data, 
  searchTerm, 
  onSearchTermChange,
  filterLanguage,
  onFilterLanguageChange,
  filterMonth,
  onFilterMonthChange
}) => {
  const [sortConfig, setSortConfig] = useState<SortConfig>({ key: 'Tarikh_Bacaan', direction: 'desc' });
  const [currentPage, setCurrentPage] = useState(1);

  // Reset to first page when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, filterLanguage, filterMonth]);

  // Get unique languages for filter dropdown
  const languages = useMemo(() => {
    const langs = new Set(data.map(item => item.Bahasa).filter(Boolean));
    return ['All', ...Array.from(langs)];
  }, [data]);

  // Get unique months for filter dropdown
  const months = useMemo(() => {
      const monthSet = new Set<string>();
      data.forEach(item => {
          const m = getMonthYear(item.Tarikh_Bacaan);
          if (m) monthSet.add(m);
      });
      // Sort by date descending (newest first)
      return ['All', ...Array.from(monthSet).sort((a, b) => new Date(b).getTime() - new Date(a).getTime())];
  }, [data]);

  const handleSort = (key: SortKey) => {
    let direction: SortDirection = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  const filteredAndSortedData = useMemo(() => {
    let processedData = [...data];

    // Filter by Search Term
    if (searchTerm) {
      const lowerTerm = searchTerm.toLowerCase();
      processedData = processedData.filter((item) =>
        Object.values(item).some((val) =>
          String(val).toLowerCase().includes(lowerTerm)
        )
      );
    }

    // Filter by Language
    if (filterLanguage !== 'All') {
      processedData = processedData.filter(item => item.Bahasa === filterLanguage);
    }
    
    // Filter by Month
    if (filterMonth !== 'All') {
        processedData = processedData.filter(item => getMonthYear(item.Tarikh_Bacaan) === filterMonth);
    }

    // Sort
    processedData.sort((a, b) => {
      let aValue: any = a[sortConfig.key];
      let bValue: any = b[sortConfig.key];

      if (sortConfig.key === 'Mukasurat') {
            aValue = parseInt(String(aValue || 0), 10);
            bValue = parseInt(String(bValue || 0), 10);
      } else if (sortConfig.key === 'Tarikh_Bacaan') {
            const dateA = new Date(String(aValue));
            const dateB = new Date(String(bValue));
            if (!isNaN(dateA.getTime()) && !isNaN(dateB.getTime())) {
                aValue = dateA.getTime();
                bValue = dateB.getTime();
            } else {
                 aValue = String(aValue || '');
                 bValue = String(bValue || '');
            }
      } else {
          aValue = String(aValue || '').toLowerCase();
          bValue = String(bValue || '').toLowerCase();
      }

      if (aValue < bValue) return sortConfig.direction === 'asc' ? -1 : 1;
      if (aValue > bValue) return sortConfig.direction === 'asc' ? 1 : -1;
      return 0;
    });

    return processedData;
  }, [data, searchTerm, sortConfig, filterLanguage, filterMonth]);

  // Pagination Logic
  const totalPages = Math.ceil(filteredAndSortedData.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const paginatedData = filteredAndSortedData.slice(startIndex, startIndex + ITEMS_PER_PAGE);

  const renderSortIcon = (columnKey: SortKey) => {
    if (sortConfig.key !== columnKey) {
      return <div className="w-4 h-4 ml-1 opacity-0 group-hover:opacity-30"><Filter size={12}/></div>
    }
    return sortConfig.direction === 'asc' ? 
      <ChevronUp size={16} className="ml-1 text-indigo-600" /> : 
      <ChevronDown size={16} className="ml-1 text-indigo-600" />;
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden flex flex-col">
      <div className="px-6 py-5 border-b border-slate-100 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <h3 className="text-lg font-semibold text-slate-800">Records</h3>
        
        <div className="flex flex-col sm:flex-row gap-3 flex-wrap">
            {/* Month Filter */}
            <div className="flex items-center">
               <Calendar size={16} className="text-slate-400 mr-2" />
               <select
                  value={filterMonth}
                  onChange={(e) => onFilterMonthChange(e.target.value)}
                  className="bg-slate-50 border border-slate-300 text-slate-700 text-sm rounded-lg focus:ring-indigo-500 focus:border-indigo-500 block w-full p-2.5"
                  aria-label="Filter by Month"
              >
                  <option value="All">All Months</option>
                  {months.filter(m => m !== 'All').map(month => (
                      <option key={month} value={month}>{month}</option>
                  ))}
              </select>
            </div>

            {/* Language Filter */}
            <select
                value={filterLanguage}
                onChange={(e) => onFilterLanguageChange(e.target.value)}
                className="bg-slate-50 border border-slate-300 text-slate-700 text-sm rounded-lg focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:w-auto p-2.5"
                aria-label="Filter by Language"
            >
                {languages.map(lang => (
                    <option key={lang} value={lang}>{lang === 'All' ? 'All Languages' : lang}</option>
                ))}
            </select>

            {/* Search Input */}
            <div className="relative w-full sm:w-64">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Search size={16} className="text-slate-400" />
                </div>
                <input
                    type="text"
                    className="bg-slate-50 border border-slate-300 text-slate-900 text-sm rounded-lg focus:ring-indigo-500 focus:border-indigo-500 block w-full pl-10 p-2.5"
                    placeholder="Search..."
                    value={searchTerm}
                    onChange={(e) => onSearchTermChange(e.target.value)}
                />
            </div>
        </div>
      </div>
      
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200">
          <thead className="bg-slate-50">
            <tr>
              <th 
                className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider cursor-pointer hover:bg-slate-100 group transition-colors"
                onClick={() => handleSort('Tarikh_Bacaan')}
              >
                <div className="flex items-center">Date {renderSortIcon('Tarikh_Bacaan')}</div>
              </th>
              <th 
                className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider cursor-pointer hover:bg-slate-100 group transition-colors"
                onClick={() => handleSort('Name')}
              >
                <div className="flex items-center">Reader {renderSortIcon('Name')}</div>
              </th>
              <th 
                className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider cursor-pointer hover:bg-slate-100 group transition-colors"
                onClick={() => handleSort('Tajuk')}
              >
                 <div className="flex items-center">Book Title {renderSortIcon('Tajuk')}</div>
              </th>
              <th 
                className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider cursor-pointer hover:bg-slate-100 group transition-colors"
                onClick={() => handleSort('Penulis')}
              >
                 <div className="flex items-center">Author {renderSortIcon('Penulis')}</div>
              </th>
              <th 
                className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider cursor-pointer hover:bg-slate-100 group transition-colors"
                onClick={() => handleSort('Bahasa')}
              >
                 <div className="flex items-center">Language {renderSortIcon('Bahasa')}</div>
              </th>
              <th 
                className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider cursor-pointer hover:bg-slate-100 group transition-colors"
                onClick={() => handleSort('Mukasurat')}
              >
                 <div className="flex items-center">Pages (Book) {renderSortIcon('Mukasurat')}</div>
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-slate-200">
            {paginatedData.length > 0 ? (
                paginatedData.map((row, index) => {
                    return (
                    <tr key={index} className="hover:bg-slate-50 transition-colors">
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">{row.Tarikh_Bacaan}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-900">{row.Name}</td>
                        <td className="px-6 py-4 text-sm text-slate-700 max-w-xs truncate" title={row.Tajuk}>{row.Tajuk}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">{row.Penulis}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">
                        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                            row.Bahasa === 'Inggeris' ? 'bg-blue-100 text-blue-800' : 
                            row.Bahasa === 'Melayu' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                        }`}>
                            {row.Bahasa}
                        </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">{row.Mukasurat}</td>
                    </tr>
                    );
                })
            ) : (
                <tr>
                    <td colSpan={6} className="px-6 py-10 text-center text-slate-500">
                        No records found matching your criteria.
                    </td>
                </tr>
            )}
          </tbody>
        </table>
      </div>
      
      {/* Pagination Footer */}
      <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
        <span className="text-sm text-slate-500">
            Showing {filteredAndSortedData.length > 0 ? startIndex + 1 : 0} to {Math.min(startIndex + ITEMS_PER_PAGE, filteredAndSortedData.length)} of {filteredAndSortedData.length} entries
        </span>

        <div className="flex items-center space-x-2">
            <button
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="p-2 rounded-md hover:bg-slate-200 text-slate-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                aria-label="Previous Page"
            >
                <ChevronLeft size={18} />
            </button>
            <span className="text-sm font-medium text-slate-700">
                Page {currentPage} of {totalPages || 1}
            </span>
            <button
                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages || totalPages === 0}
                className="p-2 rounded-md hover:bg-slate-200 text-slate-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                aria-label="Next Page"
            >
                <ChevronRight size={18} />
            </button>
        </div>
      </div>
    </div>
  );
};

export default RecentTable;