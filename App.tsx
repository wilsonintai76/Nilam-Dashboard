
import React, { useState, useMemo } from 'react';
import FileUpload from './components/FileUpload';
import SummaryCards from './components/SummaryCards';
import DashboardCharts from './components/DashboardCharts';
import RecentTable from './components/RecentTable';
import StudentRankings from './components/StudentRankings';
import { processData } from './services/csvService';
import { BookRecord } from './types';
import { LayoutDashboard, RefreshCw } from 'lucide-react';

const App: React.FC = () => {
  const [data, setData] = useState<BookRecord[] | null>(null);
  const [fileName, setFileName] = useState<string>("");
  const [searchTerm, setSearchTerm] = useState('');
  const [filterLanguage, setFilterLanguage] = useState<string>('All');
  const [filterMonth, setFilterMonth] = useState<string>('All');

  const processedData = useMemo(() => {
    if (!data) return null;
    try {
      const result = processData(data);
      console.log('Processed data:', result);
      console.log('Language data:', result.charts.languageData);
      console.log('Category data:', result.charts.categoryData);
      console.log('Top readers:', result.charts.topReaders);
      return result;
    } catch (error) {
      console.error('Error processing data:', error);
      return null;
    }
  }, [data]);

  const handleReset = () => {
    setData(null);
    setFileName("");
    setSearchTerm('');
    setFilterLanguage('All');
    setFilterMonth('All');
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-12">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="bg-indigo-600 p-2 rounded-lg">
              <LayoutDashboard className="text-white" size={20} />
            </div>
            <h1 className="text-xl font-bold text-slate-800">Nilam Analytics</h1>
          </div>
          {data && (
            <div className="flex items-center space-x-4">
              <span className="text-sm text-slate-500 hidden sm:inline">
                File: <span className="font-medium text-slate-700">{fileName}</span>
              </span>
              <button
                onClick={handleReset}
                className="inline-flex items-center px-3 py-1.5 border border-slate-300 shadow-sm text-sm font-medium rounded-md text-slate-700 bg-white hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
              >
                <RefreshCw size={14} className="mr-2" />
                Reset
              </button>
            </div>
          )}
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {!data ? (
          <FileUpload onDataLoaded={(data, fileName) => { setData(data); setFileName(fileName); }} />
        ) : (
          processedData ? (
            <div className="space-y-6 animate-in fade-in duration-500">
              <SummaryCards stats={processedData.stats} />
              
              <DashboardCharts 
                languageData={processedData.charts.languageData}
                categoryData={processedData.charts.categoryData}
                timelineData={processedData.charts.timelineData}
                topReaders={processedData.charts.topReaders}
                data={data}
                searchTerm={searchTerm}
                filterLanguage={filterLanguage}
                filterMonth={filterMonth}
              />

              <StudentRankings 
                data={processedData.studentStats}
                fullData={data}
                searchTerm={searchTerm}
                filterLanguage={filterLanguage}
                filterMonth={filterMonth}
              />

              <RecentTable 
                data={data} 
                studentStats={processedData.studentStats}
                searchTerm={searchTerm}
                onSearchTermChange={setSearchTerm}
                filterLanguage={filterLanguage}
                onFilterLanguageChange={setFilterLanguage}
                filterMonth={filterMonth}
                onFilterMonthChange={setFilterMonth}
              />
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center w-full h-[60vh] bg-white rounded-xl shadow-sm border border-red-200 p-10">
              <div className="text-center max-w-md">
                <div className="mx-auto w-16 h-16 bg-red-50 text-red-600 rounded-full flex items-center justify-center mb-6">
                  <RefreshCw size={32} />
                </div>
                <h2 className="text-2xl font-bold text-slate-800 mb-2">Data Processing Error</h2>
                <p className="text-slate-500 mb-8">
                  There was an error processing the uploaded data. Please check the browser console for details and try uploading a different file.
                </p>
                <button
                  onClick={handleReset}
                  className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-lg text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
                >
                  <RefreshCw className="mr-2 -ml-1" size={20} />
                  Try Again
                </button>
              </div>
            </div>
          )
        )}
      </main>
    </div>
  );
};

export default App;
