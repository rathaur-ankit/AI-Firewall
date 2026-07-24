const { app } = require("./app");
const { connectDB } = require("./config/db");
require("dotenv").config();

const startServer = async () => {
  try {
    await connectDB();
    app.listen(process.env.PORT, () => {
      console.log("Server started ");
    });
  } catch (err) {
    console.log("error occured :" + err.message);
  }
};
startServer();
