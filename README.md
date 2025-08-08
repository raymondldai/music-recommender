## Overview
This project is a music recommendation application that suggests songs based on user input or past preferences. It integrates OpenAI’s ChatGPT API for intelligent recommendations and the Spotify API to fetch official song links. The backend is built with Node.js and Express, using MySQL (RDS) for storage and AWS services for scalability.

## Installation
Ensure you have the following installed before setting up the project:
- Node.js (v16 or later)
- MySQL (local or AWS RDS instance)
- Additional Installations may be necessary. See `package.json`

## Several components must be configured in order to run the music suggester:
- OpenAI API credentials are provided but will be revoked later.
- obtain client_id and client_secret from spotify by following the 'getting started' instructions at the following link:
    - https://developer.spotify.com/documentation/web-api
    - in the server directory, create a `spotify-config.env` file with two values: 
        - `SPOTIFY_CLIENT_ID=[Your client_id]`
        - `SPOTIFY_CLIENT_SECRET=[Your client_secret]`

- Make sure the `server` directory also contains the provided `photoapp_db.js` and `photoapp-config.ini` files. 
However, this shouldn't matter for the grader trying to run the application, as all these files are all hosted on ec2.

To run the project locally instead of with our EB deployment, replace the webservice variable at the top of `client.py` with a localhost on port 8080. 
Then cd into the `server` directory and type `node app.js` in the terminal. 

## Run Project
To run the project, run `client.py` locally.

## Contributors
- Ernie Wang
- Nathaniel Stall
- Raymond Dai
For support, contact __erniewang@u.northwestern.edu__.