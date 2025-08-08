const photoapp_db = require('./photoapp_db.js');
const { getTrack } = require('./spotify_utils.js');
const { query_database } = require('./utility.js');
const gptCall = require('./gptCall.js');

require('dotenv').config({ path: './spotify-config.env' });

exports.discoverNewSongs = async (req, res) => {
  try {


    const question = req.body.question;
    
    if (!question) {
      return res.status(400).json({ message: "Question parameter is required." });
    }

    const context = `
      You are a music recommender. Based on the user input, recommend songs that 
      best fit the person's request. The result will be a list in JSON format.
      The song name does not have to contain exact words from the input—focus on emotions.
      The response format must be: {"songs": ["songName||artistName", ...]}.
      Limit to 10 entries and use official song names easily found in public music databases.
    `.trim();

    // Get GPT's song recommendations based on the user's input
    const gptRes = await gptCall(context, question);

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

    //SPOTIFY THINGS HERE
    // we have a list of song information, now hit the /track endpoint to search
    // and find a media link for each song respectively.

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

  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch song recommendations.",
      error: error.message,
      data: {recommendations: [], tracks: []} // return empty data
    });
  }
};
