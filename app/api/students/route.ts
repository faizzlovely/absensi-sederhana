import { NextRequest, NextResponse } from 'next/server';
import { query, execute } from '@/lib/db';
import type { DbStudent, CreateStudentRequest, ApiResponse } from '@/types';

export async function GET(): Promise<NextResponse<ApiResponse<DbStudent[]>>> {
  try {
    const students = await query<DbStudent>(`
      SELECT s.id, s.nis, s.nama, s.kelas_id, k.nama_kelas
      FROM siswa s
      LEFT JOIN kelas k ON s.kelas_id = k.id
      ORDER BY s.nama ASC
    `);

    return NextResponse.json({ success: true, data: students });
  } catch (error) {
    console.error('GET /api/students error:', error);
    return NextResponse.json(
      { success: false, error: 'Gagal mengambil data siswa' },
      { status: 500 }
    );
  }
}

export async function POST(
  request: NextRequest
): Promise<NextResponse<ApiResponse<DbStudent>>> {
  try {
    const body: CreateStudentRequest = await request.json();
    const { nis, nama, kelas_id } = body;

    if (!nis || !nama || !kelas_id) {
      return NextResponse.json(
        { success: false, error: 'NIS, nama, dan kelas_id wajib diisi' },
        { status: 400 }
      );
    }

    const existingNis = await query<{ id: number }>(
      'SELECT id FROM siswa WHERE nis = ?',
      [nis]
    );

    if (existingNis.length > 0) {
      return NextResponse.json(
        { success: false, error: 'NIS sudah terdaftar' },
        { status: 409 }
      );
    }

    const result = await execute(
      'INSERT INTO siswa (nis, nama, kelas_id) VALUES (?, ?, ?)',
      [nis, nama, kelas_id]
    );

    const newStudent = await query<DbStudent>(
      `SELECT s.id, s.nis, s.nama, s.kelas_id, k.nama_kelas
       FROM siswa s
       LEFT JOIN kelas k ON s.kelas_id = k.id
       WHERE s.id = ?`,
      [result.insertId]
    );

    return NextResponse.json(
      { success: true, data: newStudent[0] },
      { status: 201 }
    );
  } catch (error) {
    console.error('POST /api/students error:', error);
    return NextResponse.json(
      { success: false, error: 'Gagal menambahkan siswa' },
      { status: 500 }
    );
  }
}