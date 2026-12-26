const mongoose = require("mongoose");
const dotenv = require("dotenv").config();

const connectDB = async () => {
    try{
    await mongoose.connect(process.env.MONGODBCONN);
    console.log("db connected succesfully");
    }
    catch(err){
        console.log("error while connecting to db",err.message);
        process.exit(1);
    }
};

module.exports = connectDB;


