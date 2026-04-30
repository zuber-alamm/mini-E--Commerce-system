const db = require("../config/db")
const express = require("express");
const router = express.Router();
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

router.get("/health", (req, res) => {
  res.send("Server is running ✅");
});
// router.post("/register", (req, res) => {
//   const { name, email, password } = req.body;

//   console.log({ name, email, password }); // to see in terminal

//   if(!name||!email||!password){
//     return res.json({
//       success:false,
//       message:"all field required"
//     })
//   }
// res.send("User received successfully ✅");
//   res.json({
//     success:true,
//     message:"User regestred successfully",
//     data:{ name, email, password }
//   })
// });

// without MYSQL
let users = [];

//users

router.get("/users", (req, res) => {
  res.json(users);
});

//REGESTERED
//without MYSQL

// router.post("/register", (req, res) => {
//   const { name, email, password } = req.body;

//   if (!name || !email || !password) {
//     return res.json({
//       success: false,
//       message: "all field required",
//     });
//   }

//   const duplicateEmail = users.find((user) => user.email === email);
//   if (duplicateEmail) {
//     return res.json({
//       success: false,
//       message: "email already exist",
//     });
//   }

//   const newUser = { name, email, password };
//   users.push(newUser);

//   res.json({
//     success: true,
//     message: "user regestered",
//     users: users,
//   });
// });

// with MYSQL

router.post("/register", async (req, res) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({
      success: false,
      message: "all fields required",
    });
  }

  // check email
  const checkQuery = "SELECT * FROM users WHERE email = ?";
  
  db.query(checkQuery, [email], (err, result) => {
    if (err) {
      return res.status(500).json({ success: false, message: "DB error" });
    }
  
    
    if (result.length > 0) {
      return res.status(400).json({
        success: false,
        message: "email already exists",
      });
    }
    
        // 🔐 HASH PASSWORD
        const hashedPassword = await bcrypt.hash(password, 10);
    
    // insert user
    const insertQuery =
    "INSERT INTO users (name, email, password) VALUES (?, ?, ?)";
    
    db.query(insertQuery, [name, email, hashedPassword], (err, result) => {
      if (err) {
        return res.status(500).json({
          success: false,
          message: "Insert failed",
        });
      }

      res.status(201).json({
        success: true,
        message: "User registered successfully ✅",
      });
    });
  });
});
//LOGIN
// without MYSQL

// router.post("/login", (req, res) => {
//   const { email, password } = req.body;
//   console.log(req.body);
//   if (!email || !password) {
//     return res.status(400)({
//       success: false,
//       message: "all field required",
//     });
//   }
//   const user = users.find((u) => u.email === email);

//   if (!user) {
//     return res.status(404)({
//       success: false,
//       message: "user not found",
//     });
//   }

//   if (user.password !== password) {
//     return res.status(401)({
//       success: false,
//       message: "incorrect password",
//     });
//   }
//   res.status(200)({
//     success: true,
//     message: "login successfully",
//     user: {
//       name: user.name,
//       email: user.email,
//     },
//   });
// });

// with MYSQL

router.post("/login", async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({
      success: false,
      message: "all fields required",
    });
  }

  const query = "SELECT * FROM users WHERE email = ?";

  db.query(query, [email], (err, result) => {
    if (err) {
      return res.status(500).json({ success: false, message: "DB error" });
    }

    if (result.length === 0) {
      return res.status(404).json({
        success: false,
        message: "user not found",
      });
    }

    const user = result[0];

    // if (user.password !== password) {
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch){
      return res.status(401).json({
        success: false,
        message: "incorrect password",
      });
    }

    res.status(200).json({
      success: true,
      message: "login successful ✅",
      user: {
        name: user.name,
        email: user.email,
      },
    });
  });
});

module.exports = router;
