const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();
const sequelize = require('./config/koneksi');
const models = require('./models');
const apiRoutes = require('./routes/api');

models.sequelize.sync({ alter: true })
  .then(() => console.log('Database synced successfully'))
  .catch(err => console.error('Database sync failed:', err));

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.use('/api', apiRoutes);

app.get('/test-db', async (req, res) => {
  try {
    await sequelize.authenticate();
    res.json({ status: 'success', message: 'Connection has been established successfully.' });
  } catch (error) {
    res.status(500).json({ status: 'error', message: 'Unable to connect to the database:', error });
  }
});

app.get('/', (req, res) => {
  res.json({ message: 'Welcome to Face Recognition Attendance API' });
});

app.use((req, res) => {
  res.status(404).json({
    status: 'error',
    message: 'Halaman tidak ditemukan'
  });
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
