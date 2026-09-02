import type { Student } from "@/types";

export const students: Student[] = [];

export async function fetchStudents(): Promise<Student[]> {
  try {
    const response = await fetch('/api/students');
    const result = await response.json();
    
    if (result.success && result.data) {
      return result.data.map((s: any) => ({
        id: String(s.id),
        name: s.nama,
      }));
    }
    return [];
  } catch {
    return [];
  }
}