import { NextRequest, NextResponse } from 'next/server';
import { query, execute } from '@/lib/db';
import type { DbAttendance, UpdateAttendanceRequest, ApiResponse } from '@/types';

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
): Promise<NextResponse<ApiResponse<DbAttendance>>> {
  try {
    const { id } = await params;
    const attendanceId = parseInt(id);
    const body: UpdateAttendanceRequest = await request.json();

    if (isNaN(attendanceId)) {
      return NextResponse.json(
        { success: false, error: 'ID absensi tidak valid' },
        { status: 400 }
      );
    }

    const existing = await query<{ id: number }>(
      'SELECT id FROM absensi WHERE id = ?',
      [attendanceId]
    );

    if (existing.length === 0) {
      return NextResponse.json(
        { success: false, error: 'Data absensi tidak ditemukan' },
        { status: 404 }
      );
    }

    if (!body.status) {
      return NextResponse.json(
        { success: false, error: 'Status wajib diisi' },
        { status: 400 }
      );
    }

    await execute(
      'UPDATE absensi SET status = ? WHERE id = ?',
      [body.status, attendanceId]
    );

    const updated = await query<DbAttendance>(
      `SELECT a.id, a.siswa_id, a.tanggal, a.status, a.dibuat_oleh, a.created_at,
              s.nama AS nama_siswa, s.nis, s.kelas_id
       FROM absensi a
       JOIN siswa s ON a.siswa_id = s.id
       WHERE a.id = ?`,
      [attendanceId]
    );

    return NextResponse.json({ success: true, data: updated[0] });
  } catch (error) {
    console.error('PUT /api/attendance/[id] error:', error);
    return NextResponse.json(
      { success: false, error: 'Gagal memperbarui absensi' },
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
    const attendanceId = parseInt(id);

    if (isNaN(attendanceId)) {
      return NextResponse.json(
        { success: false, error: 'ID absensi tidak valid' },
        { status: 400 }
      );
    }

    const existing = await query<{ id: number }>(
      'SELECT id FROM absensi WHERE id = ?',
      [attendanceId]
    );

    if (existing.length === 0) {
      return NextResponse.json(
        { success: false, error: 'Data absensi tidak ditemukan' },
        { status: 404 }
      );
    }

    await execute('DELETE FROM absensi WHERE id = ?', [attendanceId]);

    return NextResponse.json({ success: true, data: null });
  } catch (error) {
    console.error('DELETE /api/attendance/[id] error:', error);
    return NextResponse.json(
      { success: false, error: 'Gagal menghapus absensi' },
      { status: 500 }
    );
  }
}