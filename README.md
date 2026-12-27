# Bird Duo 360° Joystick

Play solo or join a multiplayer room with up to four pilots. All 12 avatars remain available.

## Controls

Touch the lower-left joystick and drag in any direction, including diagonals. You can also touch and drag anywhere in the game to use a floating joystick. Release to stop steering. Collision knockback can still move a pilot briefly.

On a computer, start the flight and use WASD or the arrow keys. Space starts or resumes solo flight. P pauses solo play.

Pipes scroll automatically. Fly through their gaps to score. Multiplayer keeps player collisions and wider pipe spacing. The new joystick mode stores its solo best score separately from the older flap mode.

## Run locally

Install Node.js 18 or newer. Open a terminal in this folder and run `node server.js`. Open http://localhost:8080. For multiplayer, open a second browser tab, create a room in one tab and join with its code in the other.

## Update Render

Upload all files in this folder to the root of your existing GitHub BirdDuo repository and commit. Render can redeploy the connected branch automatically. Use build command `npm install` and start command `node server.js`. Refresh the hosted page on every phone after deployment.

Run `npm test` to check room logic, live updates, avatars, collisions and joystick input.

Character illustrations are unofficial fan art. Check the relevant rights before public or commercial distribution.
