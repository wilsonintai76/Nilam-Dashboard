import React from 'react';
import { BookOpen, Layers, Users, Globe } from 'lucide-react';
import { DashboardStats } from '../types';

interface SummaryCardsProps {
  stats: DashboardStats;
}

const SummaryCards: React.FC<SummaryCardsProps> = ({ stats }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex items-center space-x-4">
        <div className="p-3 bg-blue-50 rounded-lg text-blue-600">
          <BookOpen size={24} />
        </div>
        <div>
          <p className="text-sm font-medium text-slate-500">Total Books</p>
          <h3 className="text-2xl font-bold text-slate-800">{stats.totalBooks}</h3>
        </div>
      </div>

      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex items-center space-x-4">
        <div className="p-3 bg-emerald-50 rounded-lg text-emerald-600">
          <Layers size={24} />
        </div>
        <div>
          <p className="text-sm font-medium text-slate-500">Total Pages</p>
          <h3 className="text-2xl font-bold text-slate-800">{stats.totalPages.toLocaleString()}</h3>
        </div>
      </div>

      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex items-center space-x-4">
        <div className="p-3 bg-violet-50 rounded-lg text-violet-600">
          <Users size={24} />
        </div>
        <div>
          <p className="text-sm font-medium text-slate-500">Active Readers</p>
          <h3 className="text-2xl font-bold text-slate-800">{stats.totalReaders}</h3>
        </div>
      </div>

      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex items-center space-x-4">
        <div className="p-3 bg-amber-50 rounded-lg text-amber-600">
          <Globe size={24} />
        </div>
        <div>
          <p className="text-sm font-medium text-slate-500">Top Language</p>
          <h3 className="text-2xl font-bold text-slate-800 capitalize">{stats.topLanguage}</h3>
        </div>
      </div>
    </div>
  );
};

export default SummaryCards;