import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';
import type { DbAttendance, ApiResponse } from '@/types';

export async function GET(
  request: NextRequest
): Promise<NextResponse<ApiResponse<DbAttendance[]>>> {
  try {
    const { searchParams } = new URL(request.url);
    const tanggal = searchParams.get('tanggal');
    const kelas_id = searchParams.get('kelas_id');

    let sql = `
      SELECT a.id, a.siswa_id, a.tanggal, a.status, a.dibuat_oleh, a.created_at,
             s.nama AS nama_siswa, s.nis, s.kelas_id
      FROM absensi a
      JOIN siswa s ON a.siswa_id = s.id
    `;
    const conditions: string[] = [];
    const params: any[] = [];

    if (tanggal) {
      conditions.push('a.tanggal = ?');
      params.push(tanggal);
    }

    if (kelas_id) {
      conditions.push('s.kelas_id = ?');
      params.push(parseInt(kelas_id));
    }

    if (conditions.length > 0) {
      sql += ' WHERE ' + conditions.join(' AND ');
    }

    sql += ' ORDER BY s.nama ASC';

    const attendance = await query<DbAttendance>(sql, params);

    return NextResponse.json({ success: true, data: attendance });
  } catch (error) {
    console.error('GET /api/attendance error:', error);
    return NextResponse.json(
      { success: false, error: 'Gagal mengambil data absensi' },
      { status: 500 }
    );
  }
}

export async function POST(
  request: NextRequest
): Promise<NextResponse<ApiResponse<DbAttendance[]>>> {
  try {
    const body = await request.json();
    const { tanggal, records, disimpan_oleh } = body as {
      tanggal: string;
      records: Array<{ siswa_id: number; status: 'hadir' | 'tidak_hadir' }>;
      disimpan_oleh: number;
    };

    if (!tanggal || !records || !Array.isArray(records) || records.length === 0) {
      return NextResponse.json(
        { success: false, error: 'Tanggal, records, dan disimpan_oleh wajib diisi' },
        { status: 400 }
      );
    }

    if (!disimpan_oleh) {
      return NextResponse.json(
        { success: false, error: 'disimpan_oleh wajib diisi' },
        { status: 400 }
      );
    }

    const savedRecords: DbAttendance[] = [];

    for (const record of records) {
      const { siswa_id, status } = record;

      if (!siswa_id || !status) {
        continue;
      }

      const existing = await query<{ id: number }>(
        'SELECT id FROM absensi WHERE siswa_id = ? AND tanggal = ?',
        [siswa_id, tanggal]
      );

      if (existing.length > 0) {
        await execute(
          'UPDATE absensi SET status = ?, disimpan_oleh = ? WHERE siswa_id = ? AND tanggal = ?',
          [status, disimpan_oleh, siswa_id, tanggal]
        );
      } else {
        await execute(
          'INSERT INTO absensi (siswa_id, tanggal, status, disimpan_oleh) VALUES (?, ?, ?, ?)',
          [siswa_id, tanggal, status, disimpan_oleh]
        );
      }

      const saved = await query<DbAttendance>(
        `SELECT a.id, a.siswa_id, a.tanggal, a.status, a.dibuat_oleh, a.created_at,
                s.nama AS nama_siswa, s.nis, s.kelas_id
         FROM absensi a
         JOIN siswa s ON a.siswa_id = s.id
         WHERE a.siswa_id = ? AND a.tanggal = ?`,
        [siswa_id, tanggal]
      );

      if (saved.length > 0) {
        savedRecords.push(saved[0]);
      }
    }

    return NextResponse.json(
      { success: true, data: savedRecords },
      { status: 201 }
    );
  } catch (error) {
    console.error('POST /api/attendance error:', error);
    return NextResponse.json(
      { success: false, error: 'Gagal menyimpan absensi' },
      { status: 500 }
    );
  }
}