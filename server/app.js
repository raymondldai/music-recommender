const express = require('express');
const app = express();
const config = require('./config.js');
const { getToken, getTrack } = require('./spotify_utils.js');

const photoapp_db = require('./photoapp_db.js');  // Database connection module
app.use(express.json({ strict: false, limit: "5mb" }));

var startTime;

//
// main():
//
app.listen(config.service_port, () => {
  startTime = Date.now();
  console.log('**Web service running, listening on port', config.service_port);
});

app.get('/', (req, res) => {
    res.json({
        "status": "no interface sorry"
    });
});

// get token from spotify
app.get('/token', async (req, res) => {

  console.log('app.js: GET /token');

  try {
    const token = await getToken();
    console.log('app.js: GET /token response: ', token);
    res.json(token);
  } catch (error) {
    console.log('app.js: GET /token error: ', error);
    res.status(500).json({ error: 'Failed to get token' });
  }
});

// get track from spotify by searching for song and artist name
app.get('/track', async (req, res) => {
  console.log('app.js: GET /track');

  // Get token from headers (case-insensitive)
  const token = req.headers['spotify-token'] || req.headers['Spotify-Token'];
  const song = req.query.song;
  const artist = req.query.artist;

  if (!token) {
    return res.status(400).json({ error: 'Missing required token' });
  }
  if (!song || !artist) {
    return res.status(400).json({ error: 'Missing required search parameters' });
  }

  try {
    const track = await getTrack(token, song, artist);
    console.log('app.js: GET /track response: ', track);
    res.json(track);
  } catch (error) {
    console.log('app.js: GET /track error: ', error);
    res.status(500).json({ error: 'Failed to get track' });
  }
});


let songList = require('./getSongs.js');
const { discoverNewSongs } = require('./discoverNew.js');
const { findRelated } = require('./findRelated.js');
const { clear_user_data } = require('./resetSongList.js');
const { save_songs } = require('./saveSongs.js');
const { authenticateUser } = require('./authenticate.js');

app.get('/songs/:USERID', songList.get_songlist);
app.post('/songs/discover', discoverNewSongs);
app.get('/songs/similar/:USERID', findRelated);
app.delete('/clear/:USERID', clear_user_data);
app.post('/save/:USERID', save_songs);
app.post('/login', authenticateUser);

