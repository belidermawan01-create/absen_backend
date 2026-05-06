const responseSuccess = (res, message, data = null, status = 200) => {
  res.status(status).json({
    status: 'success',
    message,
    data
  });
};

const responseError = (res, message, error = null, status = 500) => {
  res.status(status).json({
    status: 'error',
    message,
    error
  });
};

const responseLogin = (res, message, token, user, status = 200) => {
  res.status(status).json({
    status: 'success',
    message,
    token,
    user
  });
};

module.exports = {
  responseSuccess,
  responseError,
  responseLogin
};
