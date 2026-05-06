const express = require('express');
const router = express.Router();
const AuthController = require('../controllers/AuthController');
const UserController = require('../controllers/UserController');
const AbsensiController = require('../controllers/AbsensiController');
const LogController = require('../controllers/LogController');
const JadwalAbsensiController = require('../controllers/JadwalAbsensiController');
const { authMiddleware, adminMiddleware } = require('../middlewares/authMiddleware');
const upload = require('../middlewares/uploadMiddleware');

router.post('/login', AuthController.login);
router.post('/absensi/scan', AbsensiController.scanAbsensi);
router.get('/users/public', UserController.getPublicUsers);
router.get('/jadwal/active', JadwalAbsensiController.getActive);

router.get('/me', authMiddleware, UserController.getMe);
router.get('/users', authMiddleware, adminMiddleware, UserController.getAllUsers);
router.post('/users', authMiddleware, adminMiddleware, upload.single('foto'), UserController.createUser);
router.delete('/users/:id', authMiddleware, adminMiddleware, UserController.deleteUser);

router.get('/absensi/history', authMiddleware, adminMiddleware, AbsensiController.getHistory);
router.delete('/absensi/:id', authMiddleware, adminMiddleware, AbsensiController.deleteHistory);

router.get('/logs', authMiddleware, adminMiddleware, LogController.getLogs);
router.get('/absensi/stats', authMiddleware, adminMiddleware, AbsensiController.getStats);

router.get('/jadwal', authMiddleware, adminMiddleware, JadwalAbsensiController.getAll);
router.post('/jadwal', authMiddleware, adminMiddleware, JadwalAbsensiController.create);
router.put('/jadwal/:id', authMiddleware, adminMiddleware, JadwalAbsensiController.update);
router.delete('/jadwal/:id', authMiddleware, adminMiddleware, JadwalAbsensiController.delete);

module.exports = router;
