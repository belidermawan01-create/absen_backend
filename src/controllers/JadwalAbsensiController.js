const { JadwalAbsensi } = require('../models');
const { responseSuccess, responseError } = require('../helpers/payload');
const { Op } = require('sequelize');

class JadwalAbsensiController {
  static async getAll(req, res) {
    try {
      const data = await JadwalAbsensi.findAll({
        order: [
          ['tipe_jadwal', 'ASC'],
          ['hari_rutin', 'ASC'],
          ['tanggal', 'DESC'],
          ['jam_mulai', 'DESC']
        ]
      });
      return responseSuccess(res, 'Berhasil mengambil data jadwal', data);
    } catch (err) {
      return responseError(res, 'Gagal mengambil data jadwal', err.message);
    }
  }

  static async create(req, res) {
    try {
      const { judul, tanggal, jam_mulai, batas_masuk, jam_selesai, target_kelas, tipe_jadwal, hari_rutin } = req.body;
      const data = await JadwalAbsensi.create({
        judul,
        tanggal: tipe_jadwal === 'Rutin' ? null : tanggal,
        jam_mulai,
        batas_masuk,
        jam_selesai,
        status: 'aktif',
        target_kelas: target_kelas || 'Semua',
        tipe_jadwal: tipe_jadwal || 'Spesifik',
        hari_rutin: tipe_jadwal === 'Rutin' ? hari_rutin : null
      });
      return responseSuccess(res, 'Jadwal berhasil dibuat', data, 201);
    } catch (err) {
      return responseError(res, 'Gagal membuat jadwal', err.message);
    }
  }

  static async update(req, res) {
    try {
      const { id } = req.params;
      const { judul, tanggal, jam_mulai, batas_masuk, jam_selesai, status, target_kelas, tipe_jadwal, hari_rutin } = req.body;

      const jadwal = await JadwalAbsensi.findByPk(id);
      if (!jadwal) return responseError(res, 'Jadwal tidak ditemukan', null, 404);

      await jadwal.update({
        judul,
        tanggal: tipe_jadwal === 'Rutin' ? null : tanggal,
        jam_mulai,
        batas_masuk,
        jam_selesai,
        status,
        target_kelas: target_kelas || 'Semua',
        tipe_jadwal: tipe_jadwal || 'Spesifik',
        hari_rutin: tipe_jadwal === 'Rutin' ? hari_rutin : null
      });

      return responseSuccess(res, 'Jadwal berhasil diperbarui', jadwal);
    } catch (err) {
      return responseError(res, 'Gagal memperbarui jadwal', err.message);
    }
  }

  static async delete(req, res) {
    try {
      const { id } = req.params;
      await JadwalAbsensi.destroy({ where: { id } });
      return responseSuccess(res, 'Jadwal berhasil dihapus');
    } catch (err) {
      return responseError(res, 'Gagal menghapus jadwal', err.message);
    }
  }

  static async getActive(req, res) {
    try {
      const { id } = req.query;
      let data;

      if (id) {

        data = await JadwalAbsensi.findByPk(id);
      } else {

        const now = new Date();
        const tzOffset = now.getTimezoneOffset() * 60000;
        const localToday = new Date(now.getTime() - tzOffset).toISOString().split('T')[0];

        const dayNames = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
        const currentDayName = dayNames[now.getDay()];

        data = await JadwalAbsensi.findOne({
          where: {
            status: 'aktif',
            [Op.or]: [
              { tanggal: localToday },
              { tipe_jadwal: 'Rutin', hari_rutin: currentDayName }
            ]
          }
        });
      }

      return responseSuccess(res, 'Berhasil mengambil jadwal', data);
    } catch (err) {
      return responseError(res, 'Gagal mengambil jadwal', err.message);
    }
  }
}

module.exports = JadwalAbsensiController;
