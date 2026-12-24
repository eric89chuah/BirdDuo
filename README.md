# Bird Duo low-latency browser update

This package updates the existing Bird Duo web service. It uses a live server update stream, immediate flap requests, local movement prediction and interpolation for other birds.

## Update your Render deployment

1. Extract this ZIP.
2. Open your existing BirdDuo GitHub repository.
3. Choose Add file, then Upload files.
4. Upload every file in this folder to the repository root. Include the new live_stream.js file and replace the existing files when prompted.
5. Commit the changes to the main branch.
6. Wait for Render to show a successful live deploy. If automatic deployment is off, use Manual Deploy in Render.
7. Refresh Bird Duo on both phones and create a new room.

The game name and service URL stay the same. The server still uses `node server.js` as its start command. No extra packages are required.

## Local test

Install Node.js 18 or newer, then run `node server.js` in this folder. Open http://localhost:8080 in two tabs. Run `npm test` for the room and stream checks.

The on-screen ms indicator estimates round-trip time. If movement still feels delayed, note the value on each phone and whether it happens on Wi-Fi, mobile data or both. Internet delay and free-host wake-up time can still affect play.
