# Bird Duo 360° Joystick and Dash

Version 1.8.1 improves multiplayer pushing and collisions. Clients predict nearby contact immediately, then blend toward the server's position instead of snapping on every hit. Nearby opponents use a more current position for contact, while distant movement remains buffered. The server retains contact briefly during separation to reduce repeated impacts. Pipe collisions and the three-life system are unchanged.

After updating the Render service, refresh the game on every device and create a new room so everyone uses the same version.

Version 1.8.0 gives each multiplayer pilot three lives. Multiplayer pipes now start farther away, have 480 units between them and a 230-unit opening. A pipe hit costs one life, returns the pilot to the opening and grants 1.25 seconds of protection. The same pipe cannot cost another life or award a point after a hit. Player-to-player contact still causes knockback without costing a life. Solo play is unchanged.

Version 1.7.1 improves multiplayer movement under variable network delay. The server timestamps live updates, clients interpolate remote movement on a shared timeline, and movement requests are coalesced while one is in flight. Dash, collisions and the 12 avatars remain available.

Bird Duo supports solo play and multiplayer rooms for up to four pilots. Choose from 12 avatars before flying.

## Controls

On a phone, touch the joystick at the lower left and drag in any direction. You can also touch and drag anywhere in the game to use a floating joystick. Release to stop steering. Collision knockback can still move a pilot briefly.

While steering, tap with a second finger or tap the DASH button to burst in the current direction. The dash lasts 0.14 seconds and has a 1.5-second cooldown. You need a direction to dash, and pipes remain solid.

On a computer, start the flight and use WASD or the arrow keys. Hold a direction and press Shift to dash. Space starts or resumes solo flight. P pauses solo play.

Pipes scroll automatically. Fly through their gaps to score. Multiplayer keeps player collisions and wider pipe spacing. The new joystick mode stores its solo best score separately from the older flap mode.

## Run locally

Install Node.js 18 or newer. Open a terminal in this folder and run:

```text
node server.js
```

Open http://localhost:8080. For multiplayer, open a second browser tab, create a room in one tab and join with its code in the other.

## Deploy

Upload the files from the web package to your GitHub repository root. On Render, use a Node Web Service with build command `npm install` and start command `node server.js`. Share the HTTPS URL and room code with friends. Refresh the page on all devices after deployment.

## Godot

Import project.godot into Godot 4.3 or newer. Multiplayer requires the hosted Node server URL. Android and iOS exports require the matching Godot export tools. iOS exports require macOS and Xcode.

## Checks

Run `npm test` for room logic, live updates, avatars, collisions, lives, joystick input, dash and a delayed-network simulation. Real phone connections can still introduce delay. The game shows a connection warning when live updates are delayed.

Character illustrations are unofficial fan art. Check the relevant rights before public or commercial distribution. Native mobile builds have not been tested on physical devices.
