
import { BookRecord, ChartData, TimelineData, StudentStats } from '../types';
import Papa from 'papaparse';
import * as XLSX from 'xlsx';

// Malay to English Month Mapping
const MALAY_MONTHS: Record<string, string> = {
  'Jan': 'Jan', 'Feb': 'Feb', 'Mac': 'Mar', 'Apr': 'Apr', 'Mei': 'May', 'Jun': 'Jun',
  'Jul': 'Jul', 'Ogo': 'Aug', 'Sep': 'Sep', 'Okt': 'Oct', 'Nov': 'Nov', 'Dis': 'Dec'
};

// Language normalization mapping
const LANGUAGE_MAPPING: Record<string, string> = {
  'inggeris': 'Inggeris',
  'english': 'Inggeris',
  'melayu': 'Melayu',
  'malay': 'Melayu',
  'bahasa melayu': 'Melayu',
  'malay language': 'Melayu',
  'arab': 'Arab',
  'arabic': 'Arab',
  'cina': 'Cina',
  'chinese': 'Cina',
  'jepun': 'Jepun',
  'japanese': 'Jepun',
  'korea': 'Korea',
  'korean': 'Korea',
  'perancis': 'Perancis',
  'french': 'Perancis',
  'jerman': 'Jerman',
  'german': 'Jerman',
  'spanish': 'Sepanyol',
  'espanol': 'Sepanyol',
  'italia': 'Itali',
  'italian': 'Itali',
  'hindi': 'Hindi',
  'tamil': 'Tamil',
  'français': 'Perancis',
  'deutsch': 'Jerman',
  'español': 'Sepanyol',
  'italiano': 'Itali',
  'العربية': 'Arab',
  '中文': 'Cina',
  '日本語': 'Jepun',
  '한국어': 'Korea',
};

// Category normalization mapping - broader groupings
const CATEGORY_MAPPING: Record<string, string> = {
  // Fiction
  'fiksyen': 'Fiksyen',
  'fiction': 'Fiksyen',
  'novel': 'Fiksyen',
  'cerpen': 'Fiksyen',
  'short stories': 'Fiksyen',
  'short story': 'Fiksyen',
  'drama': 'Fiksyen',
  'play': 'Fiksyen',
  'comedy': 'Fiksyen',
  'tragedy': 'Fiksyen',
  'mystery': 'Fiksyen',
  'thriller': 'Fiksyen',
  'romance': 'Fiksyen',
  'fantasy': 'Fiksyen',
  'science fiction': 'Fiksyen',
  'sci-fi': 'Fiksyen',
  'historical fiction': 'Fiksyen',
  
  // Non-Fiction
  'bukan fiksyen': 'Bukan Fiksyen',
  'non-fiction': 'Bukan Fiksyen',
  'nonfiction': 'Bukan Fiksyen',
  'biography': 'Bukan Fiksyen',
  'biografi': 'Bukan Fiksyen',
  'autobiography': 'Bukan Fiksyen',
  'memoir': 'Bukan Fiksyen',
  'essay': 'Bukan Fiksyen',
  'essays': 'Bukan Fiksyen',
  'history': 'Bukan Fiksyen',
  'historical': 'Bukan Fiksyen',
  'self-help': 'Bukan Fiksyen',
  'motivational': 'Bukan Fiksyen',
  
  // Educational
  'educational': 'Pendidikan',
  'textbook': 'Pendidikan',
  'buku teks': 'Pendidikan',
  'reference': 'Pendidikan',
  'rujukan': 'Pendidikan',
  'academic': 'Pendidikan',
  'text book': 'Pendidikan',
  
  // Literature/Poetry
  'poetry': 'Sastera',
  'poem': 'Sastera',
  'puisi': 'Sastera',
  'literature': 'Sastera',
  'sastera': 'Sastera',
};

const normalizeDateString = (dateStr: string): string => {
  if (!dateStr) return '';
  let normalized = dateStr;
  Object.keys(MALAY_MONTHS).forEach(malayMonth => {
    if (normalized.includes(malayMonth)) {
      normalized = normalized.replace(malayMonth, MALAY_MONTHS[malayMonth]);
    }
  });
  return normalized;
};

const normalizeLanguage = (lang: string): string => {
  if (!lang) return '';
  const lowerLang = lang.toLowerCase().trim();
  
  // Check for exact matches first
  if (LANGUAGE_MAPPING[lowerLang]) {
    return LANGUAGE_MAPPING[lowerLang];
  }
  
  // Check for partial matches
  for (const [key, value] of Object.entries(LANGUAGE_MAPPING)) {
    if (lowerLang.includes(key) || key.includes(lowerLang)) {
      return value;
    }
  }
  
  // If no match found, return the trimmed original
  return lang.trim();
};

const normalizeCategory = (cat: string): string => {
  if (!cat) return '';
  const lowerCat = cat.toLowerCase().trim();
  
  // Priority check for Artikel/Journal/Lain-lain and Sumber Digital
  if (lowerCat.includes('artikel') || lowerCat.includes('journal') || lowerCat.includes('lain-lain') ||
      lowerCat.includes('sumber digital') || lowerCat.includes('digital')) {
    return lowerCat.includes('sumber digital') || lowerCat.includes('digital') ? 
           'Sumber Digital' : 'Artikel/Journal/Lain-lain';
  }
  
  // Check for exact matches first
  if (CATEGORY_MAPPING[lowerCat]) {
    return CATEGORY_MAPPING[lowerCat];
  }
  
  // Check for partial matches
  for (const [key, value] of Object.entries(CATEGORY_MAPPING)) {
    if (lowerCat.includes(key) || key.includes(lowerCat)) {
      return value;
    }
  }
  
  // If no match found, return the trimmed original
  return cat.trim();
};

export const parseCSV = (file: File): Promise<BookRecord[]> => {
  return new Promise((resolve, reject) => {
    const isExcel = file.name.endsWith('.xlsx') || file.name.endsWith('.xls');

    if (isExcel) {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const data = e.target?.result;
          const workbook = XLSX.read(data, { type: 'array' });
          const sheetName = workbook.SheetNames[0];
          const worksheet = workbook.Sheets[sheetName];
          
          // Get data as arrays (header: 1 means first row is data, not headers)
          const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1, raw: false }) as string[][];
          console.log('Excel raw data length:', jsonData.length);
          console.log('First few Excel rows:', jsonData.slice(0, 5));
          
          const records: BookRecord[] = [];
          
          // Skip header row - assume first row is headers for Excel
          const startIndex = 1;
          
          for (let i = startIndex; i < jsonData.length; i++) {
            const row = jsonData[i];
            if (!row || row.length < 7) continue;
            
            // Check if this looks like the CSV format with · separators
            if (row[1] && typeof row[1] === 'string' && row[1].includes('·')) {
              // Parse using the same logic as CSV
              const fields = [
                row[0] || '', // RecordNo
                row[1] || '', // date field
                row[2] || '', // category field  
                row[3] || '', // Rumusan
                row[4] || '', // Pengajaran
                row[5] || '', // Status
                row[6] || ''  // Murid
              ];
              
              const recordNo = fields[0];
              const dateField = fields[1];
              const categoryField = fields[2];
              const rumusan = fields[3];
              const pengajaran = fields[4];
              const status = fields[5];
              const murid = fields[6];

              // Parse date field: · Tarikh_Bacaan · Tarikh_Dimasukkan · Masa_Dimasukkan
              const dateParts = dateField.split('·').map(s => s.trim()).filter(s => s);
              const tarikhBacaan = dateParts[0] || '';
              const tarikhDimasukkan = dateParts[1] || '';
              const masaDimasukkan = dateParts[2] || '';

              // Parse category field: · JenisKategori · Bahasa Mukasurat · Tajuk · Penulis · Penerbit
              const categoryParts = categoryField.split('·').map(s => s.trim()).filter(s => s);
              const jenisKategori = categoryParts[0] || '';
              const bahasaMukasurat = categoryParts[1] || '';
              const tajuk = categoryParts[2] || '';
              const penulis = categoryParts[3] || '';
              const penerbit = categoryParts[4] || '';

              // Parse bahasa and mukasurat
              let bahasa = '';
              let mukasurat = '';
              if (bahasaMukasurat) {
                const match = bahasaMukasurat.match(/^(.+?)\s+(\d+)\s*m\/s$/);
                if (match) {
                  bahasa = match[1];
                  mukasurat = match[2];
                } else {
                  const parts = bahasaMukasurat.split(' ');
                  mukasurat = parts.pop() || '';
                  bahasa = parts.join(' ');
                }
              }

              // Parse murid
              const muridParts = murid.split(' ');
              const email = muridParts.pop() || '';
              const name = muridParts.join(' ');

              // Split jenisKategori
              let jenis = '';
              let kategori = '';
              if (jenisKategori.startsWith('Buku ')) {
                jenis = 'Buku';
                kategori = jenisKategori.substring(5).trim();
              } else {
                kategori = jenisKategori;
              }

              const record: BookRecord = {
                SourceSheet: sheetName,
                RecordNo: recordNo,
                Tarikh_Bacaan: tarikhBacaan,
                Tarikh_Dimasukkan: tarikhDimasukkan,
                Masa_Dimasukkan: masaDimasukkan,
                JenisKategori: jenisKategori,
                Jenis: jenis,
                Kategori: kategori,
                Bahasa: bahasa,
                Mukasurat: mukasurat,
                Tajuk: tajuk,
                Penulis: penulis,
                Penerbit: penerbit,
                Rumusan: rumusan,
                Pengajaran: pengajaran,
                Status: status,
                Name: name,
                Email: email,
              };

              records.push(record);
            } else {
              // Assume standard column format
              const record: BookRecord = {
                SourceSheet: sheetName,
                RecordNo: String(row[0] || ''),
                Tarikh_Bacaan: String(row[1] || ''),
                Tarikh_Dimasukkan: String(row[2] || ''),
                Masa_Dimasukkan: String(row[3] || ''),
                JenisKategori: String(row[4] || ''),
                Jenis: String(row[5] || ''),
                Kategori: String(row[6] || ''),
                Bahasa: String(row[7] || ''),
                Mukasurat: String(row[8] || ''),
                Tajuk: String(row[9] || ''),
                Penulis: String(row[10] || ''),
                Penerbit: String(row[11] || ''),
                Rumusan: String(row[12] || ''),
                Pengajaran: String(row[13] || ''),
                Status: String(row[14] || ''),
                Name: String(row[15] || ''),
                Email: String(row[16] || ''),
              };
              
              records.push(record);
            }
          }
          
          resolve(records);
        } catch (err) {
          reject(err);
        }
      };
      reader.onerror = (error) => reject(error);
      reader.readAsArrayBuffer(file);
    } else {
      // Custom CSV parsing for the specific format
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const text = e.target?.result as string;
          console.log('CSV raw text length:', text.length);
          console.log('First 500 chars of CSV:', text.substring(0, 500));
          const lines = text.split('\n').filter(line => line.trim());
          console.log('CSV lines count:', lines.length);
          const records: BookRecord[] = [];

          // Skip header if it exists (first line might be headers)
          const startIndex = lines[0].startsWith('#,') ? 1 : 0;

          for (let i = startIndex; i < lines.length; i++) {
            const line = lines[i].trim();
            if (!line) continue;

            // Parse CSV line, handling quoted fields
            const fields = parseCSVLine(line);
            if (fields.length < 7) continue; // Skip invalid lines

            const recordNo = fields[0];
            const dateField = fields[1];
            const categoryField = fields[2];
            const rumusan = fields[3];
            const pengajaran = fields[4];
            const status = fields[5];
            const murid = fields[6];

            // Parse date field: · Tarikh_Bacaan · Tarikh_Dimasukkan · Masa_Dimasukkan
            const dateParts = dateField.split('·').map(s => s.trim()).filter(s => s);
            const tarikhBacaan = dateParts[0] || '';
            const tarikhDimasukkan = dateParts[1] || '';
            const masaDimasukkan = dateParts[2] || '';

            // Parse category field: · JenisKategori · Bahasa Mukasurat · Tajuk · Penulis · Penerbit
            const categoryParts = categoryField.split('·').map(s => s.trim()).filter(s => s);
            const jenisKategori = categoryParts[0] || '';
            const bahasaMukasurat = categoryParts[1] || '';
            const tajuk = categoryParts[2] || '';
            const penulis = categoryParts[3] || '';
            const penerbit = categoryParts[4] || '';

            // Parse bahasa and mukasurat: "Inggeris 281 m/s" -> Bahasa: Inggeris, Mukasurat: 281
            let bahasa = '';
            let mukasurat = '';
            if (bahasaMukasurat) {
              const match = bahasaMukasurat.match(/^(.+?)\s+(\d+)\s*m\/s$/);
              if (match) {
                bahasa = match[1];
                mukasurat = match[2];
              } else {
                // Fallback: assume last part is pages
                const parts = bahasaMukasurat.split(' ');
                mukasurat = parts.pop() || '';
                bahasa = parts.join(' ');
              }
            }

            // Parse murid: "Name email" -> Name, Email
            const muridParts = murid.split(' ');
            const email = muridParts.pop() || '';
            const name = muridParts.join(' ');

            // Split jenisKategori into Jenis and Kategori
            let jenis = '';
            let kategori = '';
            if (jenisKategori.startsWith('Buku ')) {
              jenis = 'Buku';
              kategori = jenisKategori.substring(5).trim();
            } else {
              kategori = jenisKategori;
            }

            const record: BookRecord = {
              SourceSheet: '',
              RecordNo: recordNo,
              Tarikh_Bacaan: tarikhBacaan,
              Tarikh_Dimasukkan: tarikhDimasukkan,
              Masa_Dimasukkan: masaDimasukkan,
              JenisKategori: jenisKategori,
              Jenis: jenis,
              Kategori: kategori,
              Bahasa: bahasa,
              Mukasurat: mukasurat,
              Tajuk: tajuk,
              Penulis: penulis,
              Penerbit: penerbit,
              Rumusan: rumusan,
              Pengajaran: pengajaran,
              Status: status,
              Name: name,
              Email: email,
            };

            records.push(record);
          }

          resolve(records);
        } catch (err) {
          reject(err);
        }
      };
      reader.onerror = (error) => reject(error);
      reader.readAsText(file);
    }
  });
};

// Helper function to parse CSV line with quoted fields
const parseCSVLine = (line: string): string[] => {
  const fields: string[] = [];
  let current = '';
  let inQuotes = false;
  let i = 0;

  while (i < line.length) {
    const char = line[i];

    if (char === '"') {
      inQuotes = !inQuotes;
    } else if (char === ',' && !inQuotes) {
      fields.push(current.trim());
      current = '';
    } else {
      current += char;
    }
    i++;
  }

  fields.push(current.trim());
  return fields;
};

export const processData = (data: BookRecord[]) => {
  let totalPages = 0;
  const readers = new Set<string>();
  const languageCounts: Record<string, number> = {};
  const categoryCounts: Record<string, number> = {};
  const dateCounts: Record<string, number> = {};
  const readerCounts: Record<string, number> = {};
  
  // Track detailed student stats for ranking
  const studentMap: Record<string, StudentStats> = {};

  data.forEach((row) => {
    // Aggregate Total Pages
    const pages = parseInt(row.Mukasurat, 10);
    const validPages = !isNaN(pages) ? pages : 0;

    if (!isNaN(pages)) {
      totalPages += pages;
    }

    // Aggregate Readers
    if (row.Name) {
      const readerName = row.Name.trim();
      readers.add(readerName);
      readerCounts[readerName] = (readerCounts[readerName] || 0) + 1;

      // Student Ranking Calculation
      if (!studentMap[readerName]) {
        studentMap[readerName] = {
          name: readerName,
          booksRead: 0,
          totalPages: 0,
          books: []
        };
      }
      studentMap[readerName].booksRead += 1;
      studentMap[readerName].totalPages += validPages;
      studentMap[readerName].books.push(row);
    }

    // Aggregate Language
    if (row.Bahasa) {
      const lang = normalizeLanguage(row.Bahasa.trim());
      if (lang) { // Only count if not empty after normalization
        languageCounts[lang] = (languageCounts[lang] || 0) + 1;
      }
    }

    // Aggregate Category
    if (row.Kategori) {
      const cat = normalizeCategory(row.Kategori.trim());
      if (cat) { // Only count if not empty after normalization
        categoryCounts[cat] = (categoryCounts[cat] || 0) + 1;
      }
    }

    // Aggregate Timeline (by Month-Year)
    if (row.Tarikh_Bacaan) {
      try {
        // Fix Malay months to English for parsing
        const normalizedDateStr = normalizeDateString(row.Tarikh_Bacaan);
        const date = new Date(normalizedDateStr);
        
        if (!isNaN(date.getTime())) {
            const key = `${date.toLocaleString('default', { month: 'short' })} ${date.getFullYear()}`;
            dateCounts[key] = (dateCounts[key] || 0) + 1;
        }
      } catch (e) {
        console.warn("Date parsing error", e);
      }
    }
  });

  // Format Language Data for Pie Chart
  const languageData: ChartData[] = Object.keys(languageCounts).map((key) => ({
    name: key,
    value: languageCounts[key],
  }));

  // Format Category Data for Bar Chart
  const categoryData: ChartData[] = Object.keys(categoryCounts).map((key) => ({
    name: key,
    value: categoryCounts[key],
  }));

  // Format Timeline Data
  const timelineData: TimelineData[] = Object.keys(dateCounts).map((key) => ({
    date: key,
    count: dateCounts[key],
  })).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  // Format Top Readers (Keep for existing charts)
  const topReaders = Object.entries(readerCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([name, value]) => ({ name, value }));

  // Calculate Stats
  const topLanguage = Object.entries(languageCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || 'N/A';

  // Process Student Rankings (Sorted by Books Read desc, then Total Pages desc)
  const studentStats = Object.values(studentMap).sort((a, b) => {
    if (b.booksRead !== a.booksRead) {
      return b.booksRead - a.booksRead;
    }
    return b.totalPages - a.totalPages;
  });

  return {
    stats: {
      totalBooks: data.length,
      totalPages,
      totalReaders: readers.size,
      topLanguage,
    },
    charts: {
      languageData,
      categoryData,
      timelineData,
      topReaders,
    },
    studentStats // Return full ranking list
  };
};