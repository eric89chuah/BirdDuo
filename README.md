# Bird Duo Web Multiplayer

Choose one of 12 avatars for solo flight or before creating or joining a room. The selection is saved on the device and shown to other players. The multiplayer server supports up to four pilots.

Multiplayer pilots now push each other apart on contact. Pipes are spaced 390 game units apart instead of 258, giving players more time to react. Solo play is unchanged.

## Run locally

Install Node.js 18 or newer, open a terminal in this folder and run `node server.js`. Open http://localhost:8080 in two browser tabs. Choose avatars, create a room in one tab, and join using the room code in the other.

For solo play, tap Choose avatar on the start screen or use the controls button. Opening the picker during a solo flight pauses the game until you close it.

## Play over the internet

Upload these files to the root of your GitHub repository. Connect the repository to a Render Web Service using the Node runtime, build command `npm install` and start command `node server.js`. After deployment, share the HTTPS service URL and room code with your friend. Existing services can redeploy automatically when the connected branch changes.

Run `npm test` to check room logic, the live stream, avatar selection and multiplayer collisions. The room server keeps rooms in memory. Network delays may still affect timing.

The character illustrations are unofficial fan art. Check the relevant rights before public or commercial distribution.
