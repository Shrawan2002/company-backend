const mongoose = require("mongoose");
CLUST =
  //   "mongodb+srv://nikunjerpsolution:zVCTBhbuUcw4rKoK@cluster0.jszerbk.mongodb.net/hmsweb?retryWrites=true&w=majority&appName=Cluster0";
  exports.dbConnect = () => {
    mongoose
      .connect("mongodb://127.0.0.1:27017/hms")
      .then((data) => console.log(`Db connect ${data.connection.host}`));
    // .catch(err=>console.log(err))
  };
