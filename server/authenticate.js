const photoapp_db = require('./photoapp_db.js');
const { query_database } = require('./utility.js');

exports.authenticateUser = async (req, res) => {
  try {
    let username = req.body.username;
    const password = req.body.password;

    console.log("checking", username);
    console.log("checking", password);

    // Case: NEW user signup
    if (username.startsWith("NEW")) {
      username = username.substring(3); // remove "NEW" prefix

      // Check if username already exists (only by username)
      const checkSql = `
        SELECT userid FROM users WHERE username = ?
      `;
      const usernameExists = await query_database(photoapp_db, checkSql, [username]);

      if (usernameExists.length > 0) {
        return res.status(409).json({ message: "Username already exists. Please choose a different one." });
      }

      // Insert new user
      const insertSql = 'INSERT INTO users (username, password) VALUES (?, ?)';
      await query_database(photoapp_db, insertSql, [username, password]);

      // Get new user's ID
      const idResult = await query_database(photoapp_db, 'SELECT LAST_INSERT_ID() AS userid');

      const userId = idResult[0].userid;

      console.log("New user created with ID:", userId);
      return res.json({ message: "User created and logged in", userid: userId });
    }

    // Case: Normal login
    const sql = `
      SELECT userid FROM users WHERE username = ? AND password = ?
    `;
    const results = await query_database(photoapp_db, sql, [username, password]);

    if (results.length > 0) {
      const userId = results[0].userid;
      console.log("Authenticated user ID:", userId);
      res.json({ message: "Login successful", userid: userId });
    } else {
      res.status(401).json({ message: "Invalid username or password" });
    }

  } catch (err) {
    console.error("Authentication error:", err);
    res.status(500).json({ message: "Internal server error" });
  }
};
