
import React, { useState, useMemo } from 'react';
import { StudentStats } from '../types';
import { Trophy, Medal, Book, Layers, ChevronDown } from 'lucide-react';

interface StudentRankingsProps {
  data: StudentStats[];
  fullData: any[]; // Full dataset for filtering
  searchTerm: string;
  filterLanguage: string;
  filterMonth: string;
}

const StudentRankings: React.FC<StudentRankingsProps> = ({ 
  data, 
  fullData,
  searchTerm,
  filterLanguage,
  filterMonth 
}) => {
  const [displayCount, setDisplayCount] = useState(10);

  // Helper function to get rank icon
  const getRankIcon = (index: number) => {
    switch (index) {
      case 0:
        return <Trophy size={16} className="text-yellow-600" />;
      case 1:
        return <Medal size={16} className="text-slate-500" />;
      case 2:
        return <Medal size={16} className="text-orange-600" />;
      default:
        return <span className="text-slate-600 font-bold text-sm">{index + 1}</span>;
    }
  };

  // Helper to parse date string for month filtering
  const getMonthYear = (dateStr: string): string => {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) return '';
    return `${date.toLocaleString('default', { month: 'short' })} ${date.getFullYear()}`;
  };

  // Filter data based on current filters
  const filteredData = useMemo(() => {
    let filtered = [...fullData];

    // Filter by Search Term
    if (searchTerm) {
      const lowerTerm = searchTerm.toLowerCase();
      filtered = filtered.filter((item) =>
        Object.values(item).some((val) =>
          String(val).toLowerCase().includes(lowerTerm)
        )
      );
    }

    // Filter by Language
    if (filterLanguage !== 'All') {
      filtered = filtered.filter(item => item.Bahasa === filterLanguage);
    }
    
    // Filter by Month
    if (filterMonth !== 'All') {
      filtered = filtered.filter(item => getMonthYear(item.Tarikh_Bacaan) === filterMonth);
    }

    return filtered;
  }, [fullData, searchTerm, filterLanguage, filterMonth]);

  // Recalculate student stats from filtered data
  const filteredStudentStats = useMemo(() => {
    const studentMap: Record<string, StudentStats> = {};

    filteredData.forEach((row) => {
      if (row.Name) {
        const readerName = row.Name.trim();
        if (!studentMap[readerName]) {
          studentMap[readerName] = {
            name: readerName,
            booksRead: 0,
            totalPages: 0,
            books: []
          };
        }
        studentMap[readerName].booksRead += 1;
        studentMap[readerName].totalPages += parseInt(row.Mukasurat, 10) || 0;
        studentMap[readerName].books.push(row);
      }
    });

    return Object.values(studentMap).sort((a, b) => {
      if (b.booksRead !== a.booksRead) {
        return b.booksRead - a.booksRead;
      }
      return b.totalPages - a.totalPages;
    });
  }, [filteredData]);

  const displayedData = filteredStudentStats.slice(0, displayCount);

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden flex flex-col mb-6">
      <div className="px-6 py-5 border-b border-slate-100 bg-gradient-to-r from-white to-slate-50">
        <h3 className="text-lg font-semibold text-slate-800 flex items-center">
          <Trophy className="mr-2 text-indigo-500" size={20} />
          Student Leaderboard
        </h3>
        <p className="text-sm text-slate-500 mt-1">Ranked by total books read and pages</p>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200">
          <thead className="bg-slate-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider w-20">Rank</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Name</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Books Read</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Total Pages</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-slate-200">
            {displayedData.map((student, index) => (
              <tr 
                key={student.name} 
                className={`hover:bg-slate-50 transition-colors ${index < 3 ? 'bg-indigo-50/30' : ''}`}
              >
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className={`flex items-center justify-center rounded-full w-8 h-8 shadow-sm border ${
                      index === 0 ? 'bg-yellow-50 border-yellow-200' :
                      index === 1 ? 'bg-slate-100 border-slate-200' :
                      index === 2 ? 'bg-orange-50 border-orange-200' :
                      'bg-white border-slate-100'
                  }`}>
                    {getRankIcon(index)}
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-slate-800">
                  {student.name}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center text-sm text-slate-700 font-medium">
                    <Book size={16} className="mr-2 text-indigo-500" />
                    {student.booksRead}
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                   <div className="flex items-center text-sm text-slate-600">
                    <Layers size={16} className="mr-2 text-emerald-500" />
                    {student.totalPages.toLocaleString()}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      
      {data.length > displayCount && (
        <div className="px-6 py-3 border-t border-slate-100 bg-slate-50 flex justify-center">
          <button 
            onClick={() => setDisplayCount(prev => prev + 10)}
            className="flex items-center px-4 py-2 text-sm font-medium text-indigo-600 hover:text-indigo-800 hover:bg-indigo-50 rounded-md transition-colors"
          >
            Show More <ChevronDown size={16} className="ml-1" />
          </button>
        </div>
      )}
    </div>
  );
};

export default StudentRankings;
