const UserModel = require("../models/UserModel");

exports.createSuperUser = async () => {
  const superUser = await UserModel.create({
    _id: "6651b92e6b6dc813b61ec319",
    first_name: "Mr. Admin",
    last_name: "Admin",
    user_name: "admin",
    password: "Admin",
    superUser: true,
  });
  console.log({ superUser: superUser.toJSON() });
};
