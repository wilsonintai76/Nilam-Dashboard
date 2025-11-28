
export interface BookRecord {
  SourceSheet: string;
  RecordNo: string;
  Tarikh_Bacaan: string; // Date of Reading
  Tarikh_Dimasukkan: string;
  Masa_Dimasukkan: string;
  JenisKategori: string;
  Jenis: string;
  Kategori: string;
  Bahasa: string;
  Mukasurat: string; // Often string in CSV, needs parsing
  Tajuk: string;
  Penulis: string;
  Penerbit: string;
  Rumusan: string;
  Pengajaran: string;
  Status: string;
  Name: string;
  Email: string;
}

export interface DashboardStats {
  totalBooks: number;
  totalPages: number;
  totalReaders: number;
  topLanguage: string;
}

export interface ChartData {
  name: string;
  value: number;
}

export interface TimelineData {
  date: string;
  count: number;
}

export interface StudentStats {
  name: string;
  booksRead: number;
  totalPages: number;
  books: BookRecord[];
}
