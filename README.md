# Bird Duo Multiplayer Lives

Version 1.8.0 widens multiplayer pipes and gives each pilot three lives. The first pipe starts farther away, pipes are spaced 480 game units apart, and openings are 230 units high.

A pipe hit costs one life. The pilot returns to the opening with 1.25 seconds of protection. A hit pipe cannot cost another life or award a point. Player collisions still cause knockback. Solo play is unchanged.

## Update Render

Upload all files in this folder to the root of your existing GitHub BirdDuo repository and commit. Render can redeploy automatically from the connected branch. Use build command `npm install` and start command `node server.js`. Refresh the hosted page on every phone and create a new room.

Run `npm test` with Node.js 18 or newer for room logic, lives, collisions, joystick, dash and delayed-network checks. Run `node server.js` and open http://localhost:8080 for local play.

Character illustrations are unofficial fan art.
