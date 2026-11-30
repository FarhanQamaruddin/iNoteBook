const mongoose = require('mongoose');
const mongoURI = process.env.MONGO_URI || 'mongodb://localhost:27017/inotebook';
// const mongoURI = 'mongodb://localhost:27017/inotebook';

const connectToMongo = async () => {
    try {
        await mongoose.connect(mongoURI);
        console.log("Connected to Mongo Successfully");
    } catch (error) {
        console.error("Connection failed:", error);
    }
};

module.exports = connectToMongo