# Bird Duo 1.7.1 Multiplayer Smoothness Update

The game keeps 360° joystick steering, dash, player collisions and all 12 avatars.

The server now timestamps live updates and sends small movement acknowledgements. The browser coalesces movement requests, predicts local steering and adapts remote interpolation to network delay. A connection warning appears when updates are delayed.

## Update Render

Upload all files in this folder to the root of your existing GitHub BirdDuo repository and commit. Render can redeploy automatically from the connected branch. Use build command `npm install` and start command `node server.js`. After deployment, refresh the game on both phones and create a new room.

## Local checks

Install Node.js 18 or newer. Run `npm test` to check room logic, live updates, avatars, collisions, joystick, dash and simulated delayed networking. Run `node server.js` and open http://localhost:8080 to play locally.

Network latency and Render cold starts can still affect play. The character illustrations are unofficial fan art.
