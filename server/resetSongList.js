const photoapp_db = require('./photoapp_db.js');
const { query_database } = require('./utility.js');

exports.clear_user_data = async (req, res) => {
  try {
    const userId = req.params.USERID;
    if (!userId) {
      return res.status(400).json({ message: "USERID is required" });
    }

    const checkUserSql = `SELECT COUNT(*) AS count FROM users WHERE userid = ?;`;
    const userExists = await query_database(photoapp_db, checkUserSql, [userId]);
    
    if (userExists[0].count === 0) {
      return res.status(404).json({ message: `User ${userId} not found.` });
    }

    const deleteLikesSql = `DELETE FROM likes WHERE userid = ?;`;
    await query_database(photoapp_db, deleteLikesSql, [userId]);

    const orphanedSongsSql = `
      SELECT songid FROM songs 
      WHERE songid NOT IN (SELECT DISTINCT songid FROM likes);
    `;
    const orphanedSongs = await query_database(photoapp_db, orphanedSongsSql);

    if (orphanedSongs.length > 0) {
      const deleteOrphanSongsSql = `
        DELETE FROM songs 
        WHERE songid NOT IN (SELECT DISTINCT songid FROM likes);
      `;
      await query_database(photoapp_db, deleteOrphanSongsSql);
    }

    res.json({
      message: `Successfully removed all songs and cleaned unused songs for user ${userId}`
    });

  } catch (err) {
    res.status(500).json({
      message: "Failed to clear user data",
      error: err.message
    });
  }
};
