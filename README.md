# Desert Glow

A stylized Wild West light-tag game with a procedural frontier street, a practice range, AI rivals and two-player online matches.

## Run locally

Install Node.js 20 or newer. In this folder run

```sh
npm install
npm start
```

Open http://localhost:3000 in a WebGL browser.

## Controls

Select a mode to read its instructions. Continue to request fullscreen and mouse capture.

- Mouse: aim. Move down to open the light-charge display and back up to close it.
- Left click: send a light pulse
- R: open or close the display. Click while open to restore one charge at a time. Stop after any number of charges.
- A / D: sidestep
- Hold C: crouch
- V: center view
- Esc: pause or release the cursor

The HUD shows six energy charges and a circular recharge display. Browser fullscreen and pointer lock depend on permissions. Online matches continue while the pause menu is open.

## Rounds

Practice has five knockdown targets, three standing and two low. Two targets move sideways. Hit all five to win, then replay to reset them. AI and online matches use best of five, with the first player to three wins taking the match. AI has Rookie, Gunslinger and Legend difficulties.

## Multiplayer

Open two tabs at the same server address. Select Online Multiplayer, read the guide, then choose Quick Match in both tabs. Alternatively create a room and enter its code in the other tab. For separate devices on a LAN, use the host's LAN address and port 3000. Internet play requires a publicly reachable WebSocket-enabled host.

## Files

- server.js handles static hosting, rooms and match scores.
- public/world.js builds the procedural street, characters and light effects.
- public/game.js handles controls, menus and AI.
- public/audio.js synthesizes sound.
- public/index.html and style.css define the interface.

The models use nonfunctional light-tag visuals. The server trusts client-reported hits and is intended for casual play.
