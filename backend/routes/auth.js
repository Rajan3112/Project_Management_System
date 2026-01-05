const express = require('express');
const router = express.Router();
const { authUser, registerUser, changePassword, checkEmail } = require('../controllers/authController');

router.route('/login').post(authUser);
router.route('/register').post(registerUser);
router.route('/change-password').post(changePassword);
router.route('/check-email').post(checkEmail);

module.exports = router;