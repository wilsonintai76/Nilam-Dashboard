
import React, { useMemo } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { ChartData, TimelineData } from '../types';

interface DashboardChartsProps {
  languageData: ChartData[];
  categoryData: ChartData[];
  timelineData: TimelineData[];
  topReaders: ChartData[];
  data: any[]; // Full dataset for filtering
  searchTerm: string;
  filterLanguage: string;
  filterMonth: string;
}

const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

const DashboardCharts: React.FC<DashboardChartsProps> = ({
  languageData,
  categoryData,
  timelineData,
  topReaders,
  data,
  searchTerm,
  filterLanguage,
  filterMonth,
}) => {
  // Helper to parse date string for month filtering
  const getMonthYear = (dateStr: string): string => {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) return '';
    return `${date.toLocaleString('default', { month: 'short' })} ${date.getFullYear()}`;
  };

  // Filter data based on current filters
  const filteredData = useMemo(() => {
    let filtered = [...data];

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
  }, [data, searchTerm, filterLanguage, filterMonth]);

  // Calculate filtered top readers
  const filteredTopReaders = useMemo(() => {
    const readerCounts: Record<string, number> = {};
    
    filteredData.forEach((row) => {
      if (row.Name) {
        const readerName = row.Name.trim();
        readerCounts[readerName] = (readerCounts[readerName] || 0) + 1;
      }
    });

    return Object.entries(readerCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([name, value]) => ({ name, value }));
  }, [filteredData]);
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
      {/* Language Distribution */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
        <h3 className="text-lg font-semibold text-slate-800 mb-4">Books by Language</h3>
        <div className="h-64 w-full min-h-[256px]">
          {languageData && languageData.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%" minWidth={300} minHeight={256}>
              <PieChart>
                <Pie
                  data={languageData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  fill="#8884d8"
                  paddingAngle={5}
                  dataKey="value"
                  label
                >
                  {languageData.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-full text-slate-500">
              No language data available
            </div>
          )}
        </div>
      </div>

      {/* Category Distribution */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
        <h3 className="text-lg font-semibold text-slate-800 mb-4">Books by Category</h3>
        <div className="h-64 w-full min-h-[256px]">
          {categoryData && categoryData.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%" minWidth={300} minHeight={256}>
              <BarChart data={categoryData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" hide />
                <YAxis />
                <Tooltip />
                <Legend
                  payload={categoryData.map((item, index) => ({
                    id: item.name,
                    type: 'square',
                    value: `${item.name}`,
                    color: COLORS[index % COLORS.length],
                  }))}
                />
                <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                  {categoryData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-full text-slate-500">
              No category data available
            </div>
          )}
        </div>
      </div>

      {/* Top Readers */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 lg:col-span-2">
        <h3 className="text-lg font-semibold text-slate-800 mb-4">Top 5 Readers</h3>
        <div className="h-64 w-full min-h-[256px]">
          {filteredTopReaders && filteredTopReaders.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%" minWidth={400} minHeight={256}>
              <BarChart data={filteredTopReaders} layout="vertical" margin={{ left: 50 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} />
                <XAxis type="number" />
                <YAxis type="category" dataKey="name" width={150} />
                <Tooltip />
                <Bar dataKey="value" name="Books Read" fill="#8b5cf6" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-full text-slate-500">
              No reader data available
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DashboardCharts;
