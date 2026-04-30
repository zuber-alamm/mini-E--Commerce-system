const express = require("express");

const app = express();

// middleware

app.use(express.json());

//connect database

require("./config/db");

// import Route
const authRoutes = require("./routes/authRoutes");

//use routes

app.use("/", authRoutes);
// Start server
app.listen(5000, () => {
  console.log("Server started on port 5000");
});
