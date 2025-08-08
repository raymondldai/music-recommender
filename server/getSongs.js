const photoapp_db = require('./photoapp_db.js');
const { query_database } = require('./utility.js');

exports.get_songlist = async (req, res) => {
  try {
    const userId = req.params.USERID;
    if (!userId) {
      return res.status(400).json({ message: "USERID is required" });
    }

    //check user exists
    const checkUserSql = `SELECT COUNT(*) AS count FROM users WHERE userid = ?;`;
    const userExists = await query_database(photoapp_db, checkUserSql, [userId]);

    if (userExists[0].count === 0) {
      return res.status(404).json({ message: `User ${userId} not found.` });
    }

    //get the songs they liked
    const sql = `
      SELECT songs.songname, songs.artist, songs.spotifylink
      FROM likes
      JOIN songs ON likes.songid = songs.songid
      WHERE likes.userid = ?;
    `;
    const results = await query_database(photoapp_db, sql, [userId]);

    if (!results || results.length === 0) {
      console.log("no liked songs for user ", userId);
      return res.status(204).json({
        message: `User ${userId} has no saved songs.`,
        data: []
      });
    }

    console.log(results);

    //response
    res.json({
      message: "success",
      data: results
    });

  } catch (err) {
    res.status(500).json({
      message: "Failed to fetch liked songs.",
      error: err.message,
      data: []
    });
  }
};
