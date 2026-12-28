# RoomTwin · From the front door to both bedrooms

[简体中文](README.md)　·　**English**　　|　　[Open the tour ↗](https://shuhong-bnu.github.io/roomtwin-tour2/)

Explore a two-bedroom apartment reconstructed from a single 53-second phone video. Follow the original walk, step around the dining table, or look back into the living room from the balcony. Select **EN** in the upper right to switch the interface to English.

## Your first walk

Walk straight from the entry with the kitchen on your right. Go around the dining table and turn right just before the TV cabinet. Facing the bathroom, Bedroom 1 is on your left and Bedroom 2 is on your right. The room menu at the top left also takes you directly to any of nine areas.

In Bedroom 2, open **Footage**, scrub to **0:26**, and select **Align**. The live 3D view appears on the left and the muted recording with its text masked appears on the right. Choose **Follow** to travel with the camera, or **Back to walk** to explore from that position. Some angles off the recorded route have no matching footage.

## Controls

| Action | Phone | Desktop |
| --- | --- | --- |
| Move | Use the lower-left joystick or tap the floor | WASD or click the floor |
| Look and zoom | Swipe and pinch | Drag, turn with Q / E, scroll to zoom |
| Explore the layout | Tap Dollhouse or Floor plan. Pan the dollhouse with two fingers | Drag to orbit the dollhouse, Shift-drag to pan |
| Arrange furniture | Tap Arrange, select an item and drag | Drag or nudge with arrow keys |

Move any of 21 furniture groups. Select **Original** to compare layouts or **Reset all** to undo your changes. Trial layouts stay in the current browser tab.

## What the model captures

COLMAP recovered 314 camera poses. Multiple views informed the walls, doorways and furniture. Three.js renders the scene with precomputed lighting. The web and local editions share the same view-dependent projection, surface color correction and 25 photographic textures. For each view the renderer selects up to seven of 235 samples and tests depth to reject occluded surfaces. The 3D model fills gaps in the footage. Arranging furniture pauses projection to avoid transferring colors from the old layout. The model leaves the entry wall blank to avoid inaccurate map reproductions. The footage shows the original wall.

Dimensions assume roughly 60 cm floor tiles. Hidden surfaces, furniture backs, the landing and parts of the outdoor views are inferred. Do not use these estimates for construction or custom furniture.

## Run locally

The repository contains a ready-to-serve static site. Use a WebGL 2 browser with hardware acceleration. From the downloaded repository root, start a local HTTP server.

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Open [the local tour](http://127.0.0.1:8000/). The app, daylight and material textures load in parallel. Projection samples stream in groups as you look around. The progress bar reflects downloaded data and rendering stages. The roughly 35 MB video loads only when you open Footage. If startup fails, check connectivity and hardware acceleration, then retry.

[Version history](https://github.com/Shuhong-BNU/roomtwin-tour2/tags) · [Three.js license](vendor/THREE-LICENSE.txt)

### Repository layout

The [viewer source](src/viewer/walk.js) connects [room geometry](src/scene/), [rendering](src/render/) and [styles](src/styles/). Third-party code and license notices live in [vendor](vendor/).

This repository is a static release. The page runs the prebuilt tour.min.js with embedded styles in index.html. Editing the source copies alone will not update the live viewer. Regenerate the release from the authoring project and preserve the asset URLs.
