const photoapp_db = require('./photoapp_db.js');
const { query_database } = require('./utility.js');

exports.save_songs = async (req, res) => {
  try {
    const userId = req.params.USERID;
    const songlist = req.body.songlist;

    //check exists userid
    const checkUserSql = `SELECT 1 FROM users WHERE userid = ?;`;
    const userExists = await query_database(photoapp_db, checkUserSql, [userId]);

    if (userExists.length === 0) {
      return res.status(404).json({ message: `User ${userId} not found.` });
    }
    console.log("user found, saving");
    for (const song of songlist) {
      console.log(song);
      const songName = song.song;
      const artist = song.artist;
      
      let songId;

      console.log(`checking if "${songName}" exists`);

      try {
        //inserting songs into database
        const insertSongSql = `
          INSERT IGNORE INTO songs (songname, artist, spotifylink) 
          VALUES (?, ?, NULL);
        `;
        await query_database(photoapp_db, insertSongSql, [songName, artist]);

        //get the song id of the song just added/to update
        const getSongIdSql = `SELECT songid FROM songs WHERE songname = ?;`;
        const songExists = await query_database(photoapp_db, getSongIdSql, [songName]);
        songId = songExists[0]['songid'];

      } catch (error) {
        console.error(`Error inserting song "${songName}":`, error);
        return res.status(500).json({ message: `Error inserting song "${songName}"`, error: error.message });
      }

      try {

        //insert into the likes table
        const insertLikeSql = `INSERT IGNORE INTO likes (userid, songid) VALUES (?, ?);`;
        await query_database(photoapp_db, insertLikeSql, [userId, songId]);
        
      } catch (error) {
        console.error(`Error inserting like for song "${songName}":`, error);
        return res.status(500).json({ message: `Error inserting like for song "${songName}"`, error: error.message });
      }
    }

    res.json({ message: 'Success' });

  } catch (err) {
    console.error("Error saving songs:", err);
    res.status(500).json({ error: err.message });
  }
};
