DROP TABLE likes;
DROP TABLE users;
DROP TABLE songs;

CREATE TABLE users (
  userid INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(100) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL
);

CREATE TABLE songs (
  songid INT AUTO_INCREMENT PRIMARY KEY,
  songname VARCHAR(100) NOT NULL UNIQUE,
  artist VARCHAR(100),
  spotifylink VARCHAR(200)
);

CREATE TABLE likes (
  userid INT,
  songid INT,
  FOREIGN KEY (userid) REFERENCES users(userid),
  FOREIGN KEY (songid) REFERENCES songs(songid),
  PRIMARY KEY (userid, songid)
);