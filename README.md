# Bird Duo 360° Joystick and Dash

Play solo or join a multiplayer room with up to four pilots. All 12 avatars remain available.

## Controls

On a phone, hold and drag the joystick to steer. While steering, tap with a second finger anywhere in the game or tap the DASH button. The dash follows the joystick direction at the moment you tap.

On a computer, hold WASD or an arrow key and press Shift to dash. Space starts or resumes solo flight. P pauses solo play.

A dash lasts 0.14 seconds and has a 1.5-second cooldown. The button shows the remaining cooldown. A direction is required, and pipes remain solid. Multiplayer collisions and wider pipe spacing are still enabled.

## Run locally

Install Node.js 18 or newer. Open a terminal in this folder and run `node server.js`. Open http://localhost:8080. For multiplayer, open a second browser tab, create a room in one tab and join with its code in the other.

## Update Render

Upload all files in this folder to the root of your existing GitHub BirdDuo repository and commit. Render can redeploy the connected branch automatically. Use build command `npm install` and start command `node server.js`. Refresh the hosted page on every phone after deployment.

Run `npm test` to check room logic, live updates, avatars, collisions, joystick input and dash behavior.

Character illustrations are unofficial fan art. Check the relevant rights before public or commercial distribution.
