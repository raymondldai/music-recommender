// 1 - Load environment variables from spotify-config.env
require('dotenv').config({ path: './spotify-config.env' });
const fetch = (...args) => import('node-fetch').then(mod => mod.default(...args));
console.log('[Line 2] Loaded environment variables from spotify-config.env');

// 4 - Extract Spotify credentials from environment
const client_id = process.env.SPOTIFY_CLIENT_ID;
const client_secret = process.env.SPOTIFY_CLIENT_SECRET;
console.log('[Line 5] SPOTIFY_CLIENT_ID:', client_id);
console.log('[Line 6] SPOTIFY_CLIENT_SECRET:', client_secret ? '***hidden***' : 'NOT SET');

// 9 - Function to get Spotify access token using client credentials
async function getToken() {
    console.log('[Line 10] getToken() called');

    const tokenUrl = 'https://accounts.spotify.com/api/token';
    console.log('[Line 12] Spotify token URL:', tokenUrl);

    const bodyParams = new URLSearchParams({
        'grant_type': 'client_credentials',
    });
    console.log('[Line 15] Request body:', bodyParams.toString());

    const authHeader = 'Basic ' + (Buffer.from(client_id + ':' + client_secret).toString('base64'));
    console.log('[Line 18] Authorization header (Base64-encoded):', authHeader);

    const response = await fetch(tokenUrl, {
        method: 'POST',
        body: bodyParams,
        headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
            'Authorization': authHeader,
        },
    });

    console.log('[Line 26] getToken() fetch response status:', response.status);

    const data = await response.json();
    console.log('[Line 29] getToken() response JSON:', data);

    return data;
}

// 34 - Function to get a track using song and artist name
async function getTrack(token, song, artist) {
    console.log('[Line 36] getTrack() called');
    console.log('[Line 37] Song:', song);
    console.log('[Line 38] Artist:', artist);
    console.log('[Line 39] Token:', token ? token.substring(0, 10) + '...' : 'MISSING');

    // 42 - Placeholder for database check (not implemented)
    console.log('[Line 42] Skipping database check (not implemented)');

    // 45 - Construct search query for Spotify API
    const query = encodeURIComponent(`track:${song} artist:${artist}`);
    const searchUrl = `https://api.spotify.com/v1/search?q=${query}&type=track&limit=5`;
    console.log('[Line 47] Search URL:', searchUrl);

    const response = await fetch(searchUrl, {
        headers: {
            'Authorization': 'Bearer ' + token,
            'Content-Type': 'application/json',
        },
    });

    console.log('[Line 54] getTrack() fetch response status:', response.status);

    const data = await response.json();
    console.log('[Line 57] getTrack() response JSON:', data);

    return data;
}

// 61 - Export the utility functions
module.exports = { getToken, getTrack };
console.log('[Line 63] Exported getToken and getTrack functions');
