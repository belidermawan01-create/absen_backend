const { Absensi, User, JadwalAbsensi, Log, sequelize } = require('../models');
const { responseSuccess, responseError } = require('../helpers/payload');
const { Op } = require('sequelize');

const scanAbsensi = async (req, res) => {
  const { user_id, jadwal_id } = req.body;
  const now = new Date();
  const tzOffset = now.getTimezoneOffset() * 60000;
  const localISODate = new Date(now.getTime() - tzOffset).toISOString().split('T')[0];
  const tanggal = localISODate;
  const jam = now.toTimeString().split(' ')[0];

  try {
    const user = await User.findByPk(user_id);
    if (!user) return responseError(res, 'User not found', null, 404);

    let jadwal;
    const dayNames = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
    const currentDayName = dayNames[now.getDay()];

    if (jadwal_id) {
      jadwal = await JadwalAbsensi.findByPk(jadwal_id);

      if (jadwal) {
        if (jadwal.tipe_jadwal === 'Rutin' && jadwal.hari_rutin !== currentDayName) {
          return responseError(res, `Absensi ditolak. Jadwal ini hanya berlaku di hari ${jadwal.hari_rutin}`, null, 403);
        } else if (jadwal.tipe_jadwal === 'Spesifik' && jadwal.tanggal !== tanggal) {
          return responseError(res, `Absensi ditolak. Jadwal ini hanya berlaku untuk tanggal ${jadwal.tanggal}`, null, 403);
        }
      }
    } else {
      jadwal = await JadwalAbsensi.findOne({
        where: {
          status: 'aktif',
          [Op.or]: [
            { tanggal: tanggal },
            { tipe_jadwal: 'Rutin', hari_rutin: currentDayName }
          ]
        }
      });
    }

    if (!jadwal) return responseError(res, 'Tidak ada jadwal absensi aktif', null, 400);

    if (jadwal.target_kelas && jadwal.target_kelas !== 'Semua') {
      if (user.kelas !== jadwal.target_kelas) {
        return responseError(res, `Absensi ditolak. Sesi ini khusus untuk ${jadwal.target_kelas}`, null, 403);
      }
    }

    if (jam < jadwal.jam_mulai) {
      return responseError(res, `Absensi belum dibuka. Mulai jam ${jadwal.jam_mulai}`, null, 400);
    }

    let absensi = await Absensi.findOne({
      where: { user_id, jadwal_id: jadwal.id }
    });

    if (!absensi) {

      const status = jam <= jadwal.batas_masuk ? 'Tepat Waktu' : 'Terlambat';
      absensi = await Absensi.create({
        user_id,
        jadwal_id: jadwal.id,
        tanggal: jadwal.tanggal,
        jam_masuk: jam,
        status
      });
      return responseSuccess(res, `Check-in berhasil: ${user.nama} (${status})`, absensi);
    } else {

      if (absensi.jam_keluar) {
        return responseError(res, `Anda sudah absen masuk & pulang untuk sesi ${jadwal.judul}`, null, 400);
      }

      if (jam < jadwal.jam_selesai) {
        return responseError(res, `Anda sudah absen masuk. Absen pulang belum dimulai (Mulai jam ${jadwal.jam_selesai})`, null, 400);
      }

      absensi.jam_keluar = jam;
      await absensi.save();
      return responseSuccess(res, `Check-out berhasil: ${user.nama}. Sampai jumpa!`, absensi);
    }
  } catch (error) {
    if (error.name === 'SequelizeUniqueConstraintError') {
      return responseError(res, 'Sistem mendeteksi ganda. Anda sudah terabsen.', null, 400);
    }
    return responseError(res, 'Absensi failed', error.message);
  }
};

const getHistory = async (req, res) => {
  const { start_date, end_date, jadwal_id, range, judul, kelas } = req.query;
  const where = {};

  if (jadwal_id) where.jadwal_id = jadwal_id;

  if (range) {
    const now = new Date();
    const tzOffset = now.getTimezoneOffset() * 60000;
    const localToday = new Date(now.getTime() - tzOffset).toISOString().split('T')[0];

    if (range === 'today') {
      where.tanggal = localToday;
    } else if (range === 'week') {
      const todayObj = new Date(now.getTime() - tzOffset);
      const day = todayObj.getUTCDay();
      const diff = todayObj.getUTCDate() - day;

      const firstDay = new Date(Date.UTC(todayObj.getUTCFullYear(), todayObj.getUTCMonth(), diff)).toISOString().split('T')[0];
      const lastDay = new Date(Date.UTC(todayObj.getUTCFullYear(), todayObj.getUTCMonth(), diff + 6)).toISOString().split('T')[0];
      where.tanggal = { [Op.between]: [firstDay, lastDay] };
    } else if (range === 'month') {
      const todayObj = new Date(now.getTime() - tzOffset);
      const firstDay = new Date(Date.UTC(todayObj.getUTCFullYear(), todayObj.getUTCMonth(), 1)).toISOString().split('T')[0];
      const lastDay = new Date(Date.UTC(todayObj.getUTCFullYear(), todayObj.getUTCMonth() + 1, 0)).toISOString().split('T')[0];
      where.tanggal = { [Op.between]: [firstDay, lastDay] };
    }
  } else if (start_date && end_date) {
    where.tanggal = { [Op.between]: [start_date, end_date] };
  }

  try {
    const history = await Absensi.findAll({
      where,
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['nama', 'foto', 'kelas'],
          where: kelas ? { kelas: kelas } : undefined
        },
        {
          model: JadwalAbsensi,
          as: 'jadwal',
          attributes: ['judul'],
          where: judul ? { judul: judul } : undefined,
          required: judul ? true : false
        }
      ],
      order: [['tanggal', 'DESC'], ['jam_masuk', 'DESC']]
    });
    return responseSuccess(res, 'History retrieved', history);
  } catch (error) {
    return responseError(res, 'Failed to retrieve history', error.message);
  }
};

const getStats = async (req, res) => {
  try {
    const totalUsers = await User.count({ where: { role: 'user' } });
    const now = new Date();
    const tzOffset = now.getTimezoneOffset() * 60000;
    const localToday = new Date(now.getTime() - tzOffset).toISOString().split('T')[0];

    const dayNames = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
    const currentDayName = dayNames[now.getDay()];

    const activeJadwal = await JadwalAbsensi.findOne({
      where: {
        status: 'aktif',
        [Op.or]: [
          { tanggal: localToday },
          { tipe_jadwal: 'Rutin', hari_rutin: currentDayName }
        ]
      },
      order: [['createdAt', 'DESC']]
    });

    let presentToday, lateToday, onTimeToday;

    if (activeJadwal) {
      presentToday = await Absensi.count({ where: { jadwal_id: activeJadwal.id } });
      lateToday = await Absensi.count({ where: { jadwal_id: activeJadwal.id, status: 'Terlambat' } });
    } else {
      presentToday = await Absensi.count({ where: { tanggal: localToday } });
      lateToday = await Absensi.count({ where: { tanggal: localToday, status: 'Terlambat' } });
    }

    onTimeToday = presentToday - lateToday;

    const { period } = req.query;

    let trendStartDate;
    if (period === 'weekly') {

      const fourWeeksAgo = new Date(now.getTime() - (28 * 24 * 60 * 60 * 1000));
      trendStartDate = new Date(fourWeeksAgo.getTime() - tzOffset).toISOString().split('T')[0];
    } else {

      const sevenDaysAgo = new Date(now.getTime() - (7 * 24 * 60 * 60 * 1000));
      trendStartDate = new Date(sevenDaysAgo.getTime() - tzOffset).toISOString().split('T')[0];
    }

    const trend = await Absensi.findAll({
      attributes: [
        'tanggal',
        [sequelize.fn('COUNT', sequelize.col('id')), 'total']
      ],
      where: {
        tanggal: { [Op.gte]: trendStartDate }
      },
      group: ['tanggal'],
      order: [['tanggal', 'ASC']],
      raw: true
    });

    let formattedTrend = [];
    if (period === 'weekly') {

      const weeksData = { 'Minggu 1': 0, 'Minggu 2': 0, 'Minggu 3': 0, 'Minggu 4': 0 };

      trend.forEach(t => {
        const d = new Date(t.tanggal);
        const diffDays = Math.floor((now.getTime() - d.getTime()) / (1000 * 60 * 60 * 24));

        if (diffDays <= 7) weeksData['Minggu 4'] += parseInt(t.total, 10);
        else if (diffDays <= 14) weeksData['Minggu 3'] += parseInt(t.total, 10);
        else if (diffDays <= 21) weeksData['Minggu 2'] += parseInt(t.total, 10);
        else weeksData['Minggu 1'] += parseInt(t.total, 10);
      });

      formattedTrend = Object.keys(weeksData).map(k => ({ name: k, total: weeksData[k] }));
    } else {

      formattedTrend = trend.map(t => {
        const d = new Date(t.tanggal);
        const shortDay = d.toLocaleDateString('id-ID', { weekday: 'short' });
        return {
          name: shortDay,
          total: parseInt(t.total, 10) || 0
        };
      });
    }

    return responseSuccess(res, 'Stats retrieved', {
      totalUsers,
      presentToday,
      lateToday,
      onTimeToday,
      activeJadwal: activeJadwal ? activeJadwal.judul : null,
      distribution: [
        { name: 'Tepat Waktu', value: onTimeToday },
        { name: 'Terlambat', value: lateToday },
        { name: 'Tidak Hadir', value: Math.max(0, totalUsers - presentToday) }
      ],
      trend: formattedTrend
    });
  } catch (error) {
    return responseError(res, 'Failed to retrieve stats', error.message);
  }
};

const deleteHistory = async (req, res) => {
  try {
    const { id } = req.params;
    const absensi = await Absensi.findByPk(id, {
      include: [{ model: User, as: 'user', attributes: ['nama'] }]
    });

    if (!absensi) return responseError(res, 'Data absensi tidak ditemukan', null, 404);

    await Absensi.destroy({ where: { id } });

    await Log.create({
      action: 'DELETE_ABSENSI',
      details: `Menghapus riwayat absen user ${absensi.user?.nama || 'Unknown'} tanggal ${absensi.tanggal}`,
      admin_id: req.user?.id,
      ip_address: req.ip
    });

    return responseSuccess(res, 'Data absensi berhasil dihapus');
  } catch (error) {
    return responseError(res, 'Gagal menghapus data absensi', error.message);
  }
};

module.exports = { scanAbsensi, getHistory, getStats, deleteHistory };
