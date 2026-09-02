import { NextRequest, NextResponse } from 'next/server';
import { query, execute } from '@/lib/db';
import type { DbStudent, UpdateStudentRequest, ApiResponse } from '@/types';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
): Promise<NextResponse<ApiResponse<DbStudent>>> {
  try {
    const { id } = await params;
    const studentId = parseInt(id);

    if (isNaN(studentId)) {
      return NextResponse.json(
        { success: false, error: 'ID siswa tidak valid' },
        { status: 400 }
      );
    }

    const students = await query<DbStudent>(
      `SELECT s.id, s.nis, s.nama, s.kelas_id, k.nama_kelas
       FROM siswa s
       LEFT JOIN kelas k ON s.kelas_id = k.id
       WHERE s.id = ?`,
      [studentId]
    );

    if (students.length === 0) {
      return NextResponse.json(
        { success: false, error: 'Siswa tidak ditemukan' },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, data: students[0] });
  } catch (error) {
    console.error('GET /api/students/[id] error:', error);
    return NextResponse.json(
      { success: false, error: 'Gagal mengambil data siswa' },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
): Promise<NextResponse<ApiResponse<DbStudent>>> {
  try {
    const { id } = await params;
    const studentId = parseInt(id);
    const body: UpdateStudentRequest = await request.json();

    if (isNaN(studentId)) {
      return NextResponse.json(
        { success: false, error: 'ID siswa tidak valid' },
        { status: 400 }
      );
    }

    const existingStudent = await query<{ id: number }>(
      'SELECT id FROM siswa WHERE id = ?',
      [studentId]
    );

    if (existingStudent.length === 0) {
      return NextResponse.json(
        { success: false, error: 'Siswa tidak ditemukan' },
        { status: 404 }
      );
    }

    if (body.nis) {
      const existingNis = await query<{ id: number }>(
        'SELECT id FROM siswa WHERE nis = ? AND id != ?',
        [body.nis, studentId]
      );

      if (existingNis.length > 0) {
        return NextResponse.json(
          { success: false, error: 'NIS sudah terdaftar' },
          { status: 409 }
        );
      }
    }

    const updates: string[] = [];
    const values: any[] = [];

    if (body.nis !== undefined) {
      updates.push('nis = ?');
      values.push(body.nis);
    }
    if (body.nama !== undefined) {
      updates.push('nama = ?');
      values.push(body.nama);
    }
    if (body.kelas_id !== undefined) {
      updates.push('kelas_id = ?');
      values.push(body.kelas_id);
    }

    if (updates.length === 0) {
      return NextResponse.json(
        { success: false, error: 'Tidak ada data yang diubah' },
        { status: 400 }
      );
    }

    values.push(studentId);
    await execute(
      `UPDATE siswa SET ${updates.join(', ')} WHERE id = ?`,
      values
    );

    const updatedStudent = await query<DbStudent>(
      `SELECT s.id, s.nis, s.nama, s.kelas_id, k.nama_kelas
       FROM siswa s
       LEFT JOIN kelas k ON s.kelas_id = k.id
       WHERE s.id = ?`,
      [studentId]
    );

    return NextResponse.json({ success: true, data: updatedStudent[0] });
  } catch (error) {
    console.error('PUT /api/students/[id] error:', error);
    return NextResponse.json(
      { success: false, error: 'Gagal memperbarui siswa' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
): Promise<NextResponse<ApiResponse<null>>> {
  try {
    const { id } = await params;
    const studentId = parseInt(id);

    if (isNaN(studentId)) {
      return NextResponse.json(
        { success: false, error: 'ID siswa tidak valid' },
        { status: 400 }
      );
    }

    const existingStudent = await query<{ id: number }>(
      'SELECT id FROM siswa WHERE id = ?',
      [studentId]
    );

    if (existingStudent.length === 0) {
      return NextResponse.json(
        { success: false, error: 'Siswa tidak ditemukan' },
        { status: 404 }
      );
    }

    await execute('DELETE FROM siswa WHERE id = ?', [studentId]);

    return NextResponse.json({ success: true, data: null });
  } catch (error) {
    console.error('DELETE /api/students/[id] error:', error);
    return NextResponse.json(
      { success: false, error: 'Gagal menghapus siswa' },
      { status: 500 }
    );
  }
}