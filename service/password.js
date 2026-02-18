const { SALT_ROUNDS } = require("../constants");
const bcrypt = require("bcrypt");

class PasswordService {
  static saltRounds = SALT_ROUNDS || 10;

  static hashPassword(password) {
    return bcrypt.hashSync(password, this.saltRounds);
  }

  static comparePassword(password, hashPassword) {
    if (!hashPassword || !password) return false;
    return bcrypt.compareSync(password, hashPassword);
  }
}

module.exports = PasswordService;
