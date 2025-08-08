import requests

# Always a list of (song, artist) pairs
songlist = []
webservice = "http://310-final2-env.eba-igcsu6tz.us-east-2.elasticbeanstalk.com"

def prompt():
    print("\n Available Commands:")
    print("0. List current song cart (Not Saved Yet)")
    print("1. List saved Favorite Songs")
    print("2. Discover New Songs")
    print("3. Reset Song List")
    print("4. Update Song List (Save Songs)")
    print("5. Find New Songs Based on saved preferences")
    print("6. Logout/Exit")

def get_spotify_token():
    response = requests.get(f'{webservice}/token')
    if response.status_code == 200:
        return response.json()
    else:
        raise Exception("Failed to retrieve token")

def client_auth():
    headers = {
        "Content-Type": "application/json"
    }
    print("Please log in.")
    
    while True:
        username = input("enter username, or leave blank to create new account: \n")

        if username == "":
            while True:
                print("creating new account ")
                new_username = input("enter new username: \n")
                if "NEW" in new_username:
                    print("(NEW) is a forbidden word. make a username without the word NEW")
                    continue
                else:
                    new_username = "NEW" + new_username
                    new_password = input("enter new password \n")
                    response = requests.post(f"{webservice}/login", json={"username": new_username, "password": new_password}, headers=headers)
                    if response.status_code == 200:
                        print("logged in as new user", new_username[3:])
                        return response.json()["userid"]
                    elif response.status_code == 409:
                        print("Username already exists, try again..")
                        break
            continue

        password = input("enter password ")
        response = requests.post(f"{webservice}/login", json={"username": username, "password": password}, headers=headers)
        if response.status_code == 200:
            print("logged in as user", username)
            return response.json()["userid"]
        elif response.status_code == 401:
            print("check your username or password again..")

def main():
    global songlist
    print("\nWelcome to Perfect Song Finder")
    user_id = client_auth()
    user_token = f"{user_id}"  # Simulated token

    spotify_token = get_spotify_token()

    headers = {
        "Authorization": f"Bearer {user_token}",
        "spotify-token": spotify_token['access_token']
    }

    while True:
        prompt()
        choice = input("Enter a command number: ").strip()
        print()
        
        # list current song cart (Not Saved Yet)
        if choice == "0":
            print("Songs in your cart (go to command 4 to save specific songs):")
            for i, (song, artist) in enumerate(songlist):
                print(f"{i}. {song} -- {artist}")

        # list saved favorite songs
        elif choice == "1":
            response = requests.get(f"{webservice}/songs/{user_id}", headers=headers)
            if response.status_code == 204:
                print("no songs saved...")
            else:
                for entry in response.json()["data"]:
                    song = entry["songname"]
                    artist = entry["artist"]
                    if (song, artist) not in songlist:
                        songlist.append((song, artist))
                    print(f"{song} -- {artist}")

        # discover new songs
        elif choice == "2":
            user_input = input("Enter a song you like or an emotion/mood: ").strip()
            print(user_input)
            response = requests.post(f"{webservice}/songs/discover", json={"question": user_input}, headers=headers)
            body = response.json()
            song_recs = body["data"]["tracks"]

            print("\n🎶 Here are some songs you might like:")
            if not song_recs:
                print("No songs found on Spotify.")
            for i, rec in enumerate(song_recs):
                song = rec['song']
                artist = rec['artist']
                print(f"{i}. {song} -- {artist}")
                print(f'   Listen here: {rec["media_link"]}')
                songlist.append((song, artist))

        # reset song list
        elif choice == "3":
            response = requests.delete(f"{webservice}/clear/{user_id}", headers=headers)
            print("Song list on server cleared.")

        # update song list (save songs)
        elif choice == "4":
            print("\nSongs to choose from:")
            for i, (song, artist) in enumerate(songlist):
                print(f"{i}. {song} -- {artist}")

            user_input = input("\nEnter the indices of songs to save (leave empty to save all): ").strip()
            songs_to_save = []

            if user_input == "":
                for song, artist in songlist:
                    songs_to_save.append({"song": song, "artist": artist})
                    print("Saving:", song, "by", artist)
            else:
                indices = [int(x) for x in user_input.split() if x.isdigit()]
                for idx in indices:
                    if 0 <= idx < len(songlist):
                        song, artist = songlist[idx]
                        songs_to_save.append({"song": song, "artist": artist})
                        print("Saving:", song, "by", artist)

            if songs_to_save:
                response = requests.post(f"{webservice}/save/{user_id}", json={"songlist": songs_to_save}, headers=headers)
                print("Songs saved successfully.")
            else:
                print("No valid songs selected to save.")

        # find new songs based on saved preferences
        elif choice == "5":
            response = requests.get(f"{webservice}/songs/similar/{user_id}", headers=headers)
            if response.status_code == 204:
                print("no songs saved! hit command 2 to get some!")
            else:
                body = response.json()
                song_recs = body["data"]["tracks"]

                print("\nHere are some songs that are similar to what you liked already:")
                if not song_recs:
                    print("No songs found on Spotify.")
                for i, rec in enumerate(song_recs):
                    song = rec['song']
                    artist = rec['artist']
                    print(f"{i}. {song} -- {artist}")
                    print(f'   Listen here: {rec["media_link"]}')
                    songlist.append((song, artist))

        # logout/exit
        elif choice == "6":
            print("\nLogging out...")
            break

        else:
            print("Invalid choice. Please select a valid command.")

if __name__ == "__main__":
    main()
