export type AttendanceStatus = 'hadir' | 'tidak_hadir' | null;

export type Student = {
  id: string;
  name: string;
};

export type AttendanceRecord = {
  studentId: string;
  status: AttendanceStatus;
};

// Database models
export type DbStudent = {
  id: number;
  nis: string;
  nama: string;
  kelas_id: number;
  nama_kelas?: string;
};

export type DbAttendance = {
  id: number;
  siswa_id: number;
  tanggal: string;
  status: 'hadir' | 'tidak_hadir';
  disimpan_oleh: number;
  created_at: string;
  nama_siswa?: string;
  nis?: string;
};

export type DbClass = {
  id: number;
  nama_kelas: string;
  wali_kelas_id: number | null;
};

export type DbUser = {
  id: number;
  username: string;
  nama_lengkap: string;
  role: 'admin' | 'guru';
  created_at: string;
};

// API Response types
export type ApiResponse<T> =
  | { success: true; data: T }
  | { success: false; error: string; details?: any };

export type PaginatedResponse<T> = {
  data: T[];
  total: number;
  page: number;
  limit: number;
};

// Request types
export type CreateStudentRequest = {
  nis: string;
  nama: string;
  kelas_id: number;
};

export type UpdateStudentRequest = {
  nis?: string;
  nama?: string;
  kelas_id?: number;
};

export type CreateAttendanceRequest = {
  siswa_id: number;
  tanggal: string;
  status: 'hadir' | 'tidak_hadir';
  disimpan_oleh: number;
};

export type BulkAttendanceRequest = {
  tanggal: string;
  records: Array<{
    siswa_id: number;
    status: 'hadir' | 'tidak_hadir';
  }>;
  disimpan_oleh: number;
};

export type UpdateAttendanceRequest = {
  status?: 'hadir' | 'tidak_hadir';
};