import { useCallback, useEffect, useMemo, useState } from "react";
import type { AttendanceRecord, AttendanceStatus, Student, DbAttendance, ApiResponse } from "@/types";

export type SaveResult =
  | { success: true; savedAt: string }
  | { success: false; message: string; missingCount: number };

const DEFAULT_USER_ID = 1;

function getTodayKey(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function useAttendance() {
  const [students, setStudents] = useState<Student[]>([]);
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchStudents = useCallback(async () => {
    try {
      const response = await fetch('/api/students');
      const result: ApiResponse<{ id: number; nis: string; nama: string }[]> = await response.json();
      
      if (result.success && result.data) {
        const formattedStudents: Student[] = result.data.map(s => ({
          id: String(s.id),
          name: s.nama,
        }));
        setStudents(formattedStudents);
      } else {
        throw new Error(result.error || 'Gagal memuat data siswa');
      }
    } catch (err) {
      console.error('Fetch students error:', err);
      setError('Gagal memuat data siswa');
    }
  }, []);

  const fetchAttendance = useCallback(async (date: string, studentIds: string[]) => {
    try {
      const params = new URLSearchParams({ tanggal: date });
      const response = await fetch(`/api/attendance?${params.toString()}`);
      const result: ApiResponse<DbAttendance[]> = await response.json();
      
      if (result.success && result.data) {
        const attendanceMap = new Map(result.data.map(a => [String(a.siswa_id), a.status]));
        const newRecords: AttendanceRecord[] = studentIds.map(studentId => ({
          studentId,
          status: attendanceMap.get(studentId) || null,
        }));
        setRecords(newRecords);
      } else {
        throw new Error(result.error || 'Gagal memuat data absensi');
      }
    } catch (err) {
      console.error('Fetch attendance error:', err);
      setError('Gagal memuat data absensi');
    }
  }, []);

  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      setError(null);
      await fetchStudents();
      const today = getTodayKey();
      await fetchAttendance(today, students.map(s => s.id));
      setIsLoading(false);
    };
    loadData();
  }, [fetchStudents, fetchAttendance]);

  useEffect(() => {
    if (students.length > 0) {
      const today = getTodayKey();
      fetchAttendance(today, students.map(s => s.id));
    }
  }, [students, fetchAttendance]);

  const setStatus = useCallback((studentId: string, status: AttendanceStatus) => {
    setRecords((current) =>
      current.map((record) =>
        record.studentId === studentId ? { ...record, status } : record
      )
    );
  }, []);

  const summary = useMemo(() => {
    let hadir = 0;
    let tidakHadir = 0;

    for (const record of records) {
      if (record.status === "hadir") hadir += 1;
      else if (record.status === "tidak_hadir") tidakHadir += 1;
    }

    return {
      hadir,
      tidakHadir,
      belumDiabsen: records.length - hadir - tidakHadir,
    };
  }, [records]);

  const save = useCallback(async (): Promise<SaveResult> => {
    const missingCount = summary.belumDiabsen;

    if (missingCount > 0) {
      return {
        success: false,
        message: `Masih ada ${missingCount} siswa yang belum diabsen.`,
        missingCount,
      };
    }

    const today = getTodayKey();
    const attendanceRecords = records.map(r => ({
      siswa_id: parseInt(r.studentId),
      status: r.status!,
    }));

    try {
      const response = await fetch('/api/attendance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tanggal: today,
          records: attendanceRecords,
          disimpan_oleh: DEFAULT_USER_ID,
        }),
      });

      const result: ApiResponse<DbAttendance[]> = await response.json();

      if (!result.success) {
        throw new Error(result.error || 'Gagal menyimpan absensi');
      }

      const savedAt = new Date().toISOString();
      return { success: true, savedAt };
    } catch (err) {
      console.error('Save attendance error:', err);
      return {
        success: false,
        message: err instanceof Error ? err.message : 'Gagal menyimpan absensi',
        missingCount: 0,
      };
    }
  }, [records, summary.belumDiabsen]);

  return { 
    students, 
    records, 
    setStatus, 
    summary, 
    save, 
    isLoading, 
    error,
    refetch: fetchStudents
  };
}