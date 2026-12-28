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

COLMAP recovered 314 camera poses. Multiple views informed the walls, doorways and furniture. Three.js renders the scene with precomputed lighting. This public edition uses procedural decoration and scenery. The model leaves the entry wall blank to avoid inaccurate map reproductions. The footage shows the original wall.

Dimensions assume roughly 60 cm floor tiles. Hidden surfaces, furniture backs, the landing and parts of the outdoor views are inferred. Do not use these estimates for construction or custom furniture.

## Run locally

The repository contains a ready-to-serve static site. Use a WebGL 2 browser with hardware acceleration. From the downloaded repository root, start a local HTTP server.

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Open [the local tour](http://127.0.0.1:8000/). The app and daylight texture load in parallel. The progress bar reflects downloaded data and rendering stages. The roughly 35 MB video loads only when you open Footage. If startup fails, check connectivity and hardware acceleration, then retry.

[Version history](https://github.com/Shuhong-BNU/roomtwin-tour2/tags) · [Three.js license](vendor/THREE-LICENSE.txt)
