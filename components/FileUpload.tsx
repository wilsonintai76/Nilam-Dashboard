
import React, { useCallback } from 'react';
import { Upload, FileSpreadsheet } from 'lucide-react';
import { parseCSV } from '../services/csvService';
import { BookRecord } from '../types';

interface FileUploadProps {
  onDataLoaded: (data: BookRecord[], fileName: string) => void;
}

const FileUpload: React.FC<FileUploadProps> = ({ onDataLoaded }) => {
  const handleFileChange = useCallback(async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      try {
        console.log('Starting to parse file:', file.name);
        const data = await parseCSV(file);
        console.log('Parsed data length:', data.length);
        console.log('First few records:', data.slice(0, 3));
        onDataLoaded(data, file.name);
      } catch (error) {
        console.error("Error parsing file:", error);
        alert("Failed to parse file. Please ensure it is a valid CSV or Excel file. Check console for details.");
      }
    }
  }, [onDataLoaded]);

  return (
    <div className="flex flex-col items-center justify-center w-full h-[60vh] bg-white rounded-xl shadow-sm border border-slate-200 p-10">
      <div className="text-center max-w-md">
        <div className="mx-auto w-16 h-16 bg-indigo-50 text-indigo-600 rounded-full flex items-center justify-center mb-6">
          <FileSpreadsheet size={32} />
        </div>
        <h2 className="text-2xl font-bold text-slate-800 mb-2">Upload Data</h2>
        <p className="text-slate-500 mb-8">
          Upload your reading record (Nilam) CSV or Excel file to generate a beautiful analytics dashboard.
        </p>
        
        <label
          htmlFor="file-upload"
          className="cursor-pointer inline-flex items-center justify-center px-6 py-3 border border-transparent text-base font-medium rounded-lg text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-all duration-200 shadow-md hover:shadow-lg"
        >
          <Upload className="mr-2 -ml-1" size={20} />
          Select File
          <input
            id="file-upload"
            name="file-upload"
            type="file"
            accept=".csv, .xlsx, .xls"
            className="sr-only"
            onChange={handleFileChange}
          />
        </label>
        <p className="mt-4 text-xs text-slate-400">Supported formats: .csv, .xlsx, .xls</p>
      </div>
    </div>
  );
};

export default FileUpload;