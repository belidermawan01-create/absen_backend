const { Log, User } = require('../models');
const { responseSuccess, responseError } = require('../helpers/payload');

const getLogs = async (req, res) => {
  try {
    const logs = await Log.findAll({
      include: [{ model: User, as: 'admin', attributes: ['nama'] }],
      order: [['createdAt', 'DESC']],
      limit: 100
    });
    return responseSuccess(res, 'Logs retrieved', logs);
  } catch (error) {
    return responseError(res, 'Failed to retrieve logs', error.message);
  }
};

module.exports = { getLogs };
