const validator = require("validator");

const validate = (data) => {
  const { firstName, emailId, password } = data;
  if (!firstName || !emailId || !password)
    throw new Error("All fields (firstName, emailId, password) are required");
  if (!validator.isEmail(emailId)) throw new Error("Invalid email address format");
  if (!password || password.length < 6)
    throw new Error("Password must be at least 6 characters long");
};

module.exports = { validate };

