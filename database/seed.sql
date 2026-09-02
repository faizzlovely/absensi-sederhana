-- Seed data for Absensi Siswa
-- Run this after schema.sql

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- Clear existing data (optional, for re-seeding)
DELETE FROM `absensi`;
DELETE FROM `siswa`;
DELETE FROM `kelas`;
DELETE FROM `pengguna`;

-- Reset auto increment
ALTER TABLE `pengguna` AUTO_INCREMENT = 1;
ALTER TABLE `kelas` AUTO_INCREMENT = 1;
ALTER TABLE `siswa` AUTO_INCREMENT = 1;
ALTER TABLE `absensi` AUTO_INCREMENT = 1;

-- Insert admin user (password: admin123)
-- Password hashed with bcrypt (cost 10)
INSERT INTO `pengguna` (`username`, `password`, `nama_lengkap`, `role`) VALUES
('admin', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Administrator', 'admin');

-- Insert guru user (password: guru123)
INSERT INTO `pengguna` (`username`, `password`, `nama_lengkap`, `role`) VALUES
('guru1', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Budi Santoso', 'guru');

-- Insert kelas
INSERT INTO `kelas` (`nama_kelas`, `wali_kelas_id`) VALUES
('12 RPL A', 2);

-- Insert siswa
INSERT INTO `siswa` (`nis`, `nama`, `kelas_id`) VALUES
('2023001', 'Ahmad Fauzi', 1),
('2023002', 'Aisyah Putri', 1),
('2023003', 'Bagas Pratama', 1),
('2023004', 'Citra Dewi', 1),
('2023005', 'Deni Kurniawan', 1);

SET FOREIGN_KEY_CHECKS = 1;

-- Note: Default passwords are:
-- admin / admin123
-- guru1 / guru123
-- Please change these passwords after first login in production!