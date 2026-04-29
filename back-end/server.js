const express = require("express");

const app = express();

app.use(express.json());

// Route
app.get("/health", (req, res) => {
  res.send("Server is running ✅");
});

// Start server
app.listen(5000, () => {
  console.log("Server started on port 5000");
});
