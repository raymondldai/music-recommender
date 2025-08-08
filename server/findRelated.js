const photoapp_db = require('./photoapp_db.js');
const { query_database } = require('./utility.js');
const gptCall = require('./gptCall.js');
const shuffle = a => a.sort(() => Math.random() - 0.5);
const { getTrack } = require('./spotify_utils.js');

exports.findRelated = async (req, res) => {
    console.log("finding related songs");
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

    console.log("user exists, finding songs\n");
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
      return res.status(201).json({
        message: `User ${userId} has no saved songs.`,
        data: []
      });
    }

    let dataforChatty = [];

    results.forEach(element => {
    const artistExists = dataforChatty.some(entry => entry.includes(`by ${element.artist})`));
    if (!artistExists) {
        dataforChatty.push(`(${element.songname} by ${element.artist})`);
    }
    });

    dataforChatty = shuffle(dataforChatty);

    console.log(dataforChatty);
    console.log("feeding results into chatgpt");
    //liit size if too big
    if (dataforChatty.length > 20) {
        dataforChatty = dataforChatty.slice(0, 20);
    }
    // Step 2: Compose the prompt
    const context = `
        You are a music recommender. you will be given a couple of songs with their songname and their artist in the format "(songname by artist)"
        your goal is to find a couple of songs that are most similar to the ones in the input. 
        The result will be a JSON: {"songs": ["songName||artistName", ...]}.
        Keep the recommendations emotionally relevant, not necessarily literal word matches.
        Use official names that can be found in major music databases. Limit to 5 songs.
        do not do anything else or you are fired. 
    `;

    const gptRes = await gptCall(context, dataforChatty.toString());

    if (!gptRes) {
      return res.status(500).json({ message: "AI recommendation failed. Try again later." });
    }

    let parsedData;
    try {
      parsedData = JSON.parse(gptRes);
    } catch (parseError) {
      return res.status(500).json({ message: "Invalid AI response format." });
    }

    console.log("songs found:");

    for (let i = 0; i < parsedData["songs"].length; i++) {
        console.log(parsedData["songs"][i].split("||"));
    }

    // get the spotify token
    let token = req.headers['spotify-token'];
    if (!token) {
      return res.status(400).json({ message: "Missing required token." });
    }
    // else {
    //   comment this out after debugging
    //   console.log("Token found: ", token);
    // }

    // get the song information
    let songList = parsedData["songs"];
    let songData = [];
    for (let i = 0; i < songList.length; i++) {
      let song = songList[i].split("||")[0];
      let artist = songList[i].split("||")[1];
      
      console.log(song)
      console.log(artist)

      // hit spotify API endpoint in getTrack, extract info 
      let track_info = await getTrack(token, song, artist);
      console.log("track_info: ", track_info);

      if (track_info.tracks.items.length === 0) {
        // no tracks found
        continue;
      }

      let media_link = track_info.tracks.items[0].external_urls.spotify;
      let track_id = track_info.tracks.items[0].id;
      
      songData.push({ song, artist, media_link, track_id });
    }

    // succesfully got track information from spotify based
    // on the song recommendations from GPT...
    res.json({
      message: "success",
      data: {tracks: songData}
    });

};
