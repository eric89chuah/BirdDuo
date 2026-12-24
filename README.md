# Bird Duo Web Multiplayer

Choose one of 12 avatars before creating or joining a room. The selection is saved on the device and shown to other players. The multiplayer server supports up to four pilots.

## Run locally

Install Node.js 18 or newer, open a terminal in this folder and run `node server.js`. Open http://localhost:8080 in two browser tabs. Choose avatars, create a room in one tab, and join using the room code in the other.

## Play over the internet

Upload these files to the root of your GitHub repository. Connect the repository to a Render Web Service using the Node runtime, build command `npm install` and start command `node server.js`. After deployment, share the HTTPS service URL and room code with your friend. Existing services can redeploy automatically when the connected branch changes.

Run `npm test` to check room logic, the live stream and avatar selection. The room server keeps rooms in memory. Network delays may still affect timing.

The character illustrations are unofficial fan art. Check the relevant rights before public or commercial distribution.
