# Bird Duo Web Multiplayer

## Try it on your computer

1. Install Node.js 18 or newer from https://nodejs.org/.
2. Extract this folder and open a terminal in it.
3. Run `node server.js`.
4. Open http://localhost:8080 in two browser tabs.
5. In one tab choose Multiplayer, enter a name and create a room. In the second tab choose Multiplayer and join using the room code.
6. The host selects Start flight. Click, tap or press Space to flap.

## Invite friends on other devices

Deploy this folder to a Node.js hosting service that provides an HTTPS URL. Set the start command to `node server.js`. The service uses its PORT setting when available. Share the hosted URL and room code with your friends.

The room server runs the shared flight simulation and keeps rooms in memory. Network delay can affect flap timing. The prototype supports two to four pilots per room.

Run `node server.test.js` to check the room logic.
