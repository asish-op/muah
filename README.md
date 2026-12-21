# muah.cam

Love at first flash. A Y2K photo booth built with the Next.js App Router, React, TypeScript, Tailwind, Three.js, Framer Motion and GSAP.

## Start locally

Use Node.js 24 and npm. Run these commands in the project directory.

```sh
npm install
npm run dev
```

Open [localhost:3000](http://localhost:3000). You can use uploads without a webcam. Camera access requires localhost or HTTPS. On a phone, use an HTTPS deployment instead of an HTTP LAN address.

For VPS hosting, follow [VPS.md](VPS.md) for the model, persistent storage, HTTPS, and upload settings. For a local production server run the following after installing dependencies.

```sh
npm run typecheck
npm run build
npm start
```

No database account, cloud storage, API key or environment file is needed for the solo booth. To customize hosting options, copy .env.example to .env.local and set only the values you need. Rebuild after changing public variables.

## Live Photo, props and sharing

- Open **Props** and choose from 61 props plus 24 elements under Journal, Party kit and Digital. Auto-fit follows the main face by default. **Everyone** places wearables on up to four faces when the full model is loaded. **Manual** keeps them fixed. Drag or nudge to adjust, then use **Reset fit** to remove offsets. Up to eight props can be combined. Glitter, heart rain, confetti, camcorder and date stamp are optional scenes.
- Eyewear, hats, facial decorations and charms follow each face. The **Auto size (%)** slider adjusts the fitted size relative to the detected face. The default is 100%. Lettering stays where you place it. Camera props become part of the captured pixels. In the editor, select a shot in Photos and add a wearable under Stickers. Fitted stickers remain editable and follow zoom, rotation, reordering and changes of layout. Replacing a photo removes its attached wearables. Undo restores the previous photo and its fitted layers.
- The server build downloads the full model if it can. See [VPS.md](VPS.md) to verify setup. If the full model cannot load, basic eye detection estimates one face. Strong angles, closed eyes or clutter can cause inaccurate placement. Select Manual to take over.
- Choose **Photo**. Switch **Live Photo** on above the shutter to record the next slot with motion. Wait for Ready and take a shot. The booth keeps 1.5 seconds before and 1.5 seconds after the shutter. Switch Live off for a still or upload photos. Select a filled slot to retake only that shot. An automatic sequence waits for a fresh capture window between Live Photos.
- Open **Edit strip** and press **Play strip**. Live shots move together in their own slots while stills, captions, drawings and other print layers remain in place. Choose **Photos**, select a live slot, and use **Freeze shot** or **Resume motion**. Scrub the cover slider and select **Use this frame** to change the still, or **Shutter photo** to return to full resolution. Motion frames use a 480-pixel long edge. Wearables use face tracking during capture. Auto-fit in the editor also samples the live shot to follow the face. Turn off Follow motion in Layers for a fixed prop. Losing sight of a face can leave a sticker at its last position.
- **Finish** prepares the whole print for replay. Tap or hold the print in the results, Gallery or a shared link. **Live** plays once in the editor. Loop, Bounce and Reverse preview the corresponding GIF effects. The full-colour replay uses 45 samples over three seconds. The GIF uses 10 fps. Choose **Download GIF** for a moving strip or **Download PNG** for the full-resolution still. There is no audio or native iOS Photos file pair. The browser stores the individual shots and their motion when you save an editable print to Gallery. Links share the rendered strip and omit editable source shots.
- **Share link** opens an upload confirmation. Only the selected finished media goes to the VPS, encrypted. A live strip link includes the finished still, the rendered replay and the selected GIF. The combined upload limit is 24 MB. Existing GIF links keep their original format. Copy the complete link or display its QR code. Gallery → Links lists current links and lets you revoke them early in the originating browser.
- Friends is locked with a Coming soon tooltip until private rooms are enabled.

## Make a strip

1. Select a layout in **Your strip**. On phones, scroll down to reach the layout selector.
2. Choose **Enable camera** or **Upload photos**. You can drop image files onto the booth. Choose a filter, set its intensity and open **Adjust** for fine control.
3. Press the shutter or Space. Manual mode captures one frame at a time. Automatic repeats the timer. Burst takes the remaining frames in quick succession. Escape cancels a sequence. To replace a shot, select its thumbnail and capture or upload again.
4. Open **Edit strip**. **Layouts** previews your photos in compatible designs. The 30 templates cover one through eight photos. Choose New, Strips, Grids or Special to narrow the list. Double take prints two copies side by side. **As shot** restores the capture layout. Drag a photo to pan and pinch or scroll to zoom. **Story 9:16** and **Square 1:1** fit the complete print into a social canvas. Other editing tabs show the underlying print. Use **Photos** to change the order, replace or crop a shot. **Frames** offers backgrounds and custom transparent overlays. **Stickers**, **Text**, **Draw** and **Layers** add decorations. Drag a decoration, centre it, lock or hide it, or move it with the arrow keys. Hold Shift for larger moves. Use Fine-tune in Photos for colour adjustments. Apply to all photos copies the selected filter and adjustments while keeping individual crops. Undo and redo also support Ctrl/Cmd+Z and Ctrl/Cmd+Shift+Z.
5. **Finish** opens the virtual printer. Download the original strip, a transparent PNG, a JPEG, a single photo, a 1080 × 1920 story or a 2160 × 2160 square. Choosing Story or Square also updates the print preview, Gallery save and share link. The print command uses the browser’s paper and scale settings. **Save to gallery** keeps an editable copy. A download alone does not save a gallery entry.

The browser runs the camera and filter pipeline locally. Video mode records five seconds without audio. The recording container depends on MediaRecorder support. GIF, Boomerang and Animated strip use an in-browser GIF encoder. Sound is optional and synthesized locally.

## Drafts and reusable designs

- The booth saves each shot locally, including its Live frames. Print Studio also saves your edits after a short pause. Allow a moment for the save to finish before closing the tab. The booth and desktop editor show a save confirmation. On a return visit, **Resume draft** restores the latest strip. **Discard** deletes it after confirmation. Closing the banner leaves the draft in **Gallery → Drafts**. Starting another strip creates a separate draft.
- **Save to gallery** keeps the finished editable print and retires its draft. **Retake all** clears the current shots and their draft. Downloading a file leaves the local draft available. Anyone using this browser profile can view its saves, so discard drafts on shared devices.
- In **Layouts → Save design**, name a design. It keeps the layout, frame, filters for the whole print, format, custom text, drawings, uploaded decorations and layer positions. The numbered preview has empty slots. Captured photos, motion frames, individual edits and face tracks stay out of the design. Attached props become fixed stickers.
- Open **Gallery → Designs → Use design** to fill the slots with new shots. To apply a design to an existing strip with the same number of photos, choose **Layouts → Mine**. This replaces the styling and layers. Use Undo to go back.

## Timing and printing

- Select a Live slot under **Photos → Trim and timing**. Trim either end first, then set **Start delay** in the time left over. The shortest selection is three frames at 15 fps. The first frame holds before playback and the last holds afterwards. The strip keeps its three-second timeline. **Reset timing** restores the original clip. The cover image and other slots are independent.
- Choose **Finish → Print proof** for the still. Pick 4 × 6, 5 × 7 or 6 × 8 inch paper, A4 or US Letter. Set the orientation, print width, trim marks and 0–5 mm bleed. The width stays within the available area. The 2-inch shortcut appears when it fits. The bleed repeats the outer pixels beyond the cut so the photo composition stays intact.
- **Download PDF** creates one page with paper, trim and bleed boxes. Its canvas renders at 300 ppi. The source resolution shown on screen determines the available detail. For a physical print, select the same paper and actual size (100%) in the print dialog. Turn off automatic page scaling, headers and footers.

## Storage and rendering

- Drafts, designs, Gallery items, individual favourites, frames and recipes are stored in IndexedDB under the current site origin. Backup important images with Download. Private browsing, device cleanup, quotas and different ports can affect availability. The clear action deletes the app’s local saves, presets and preferences.
- Keep the original images if you need their full resolution. Uploads are decoded and scaled to at most 2304 pixels on the long edge. Live capture is capped at 1600 pixels per side. Prints target 2000 pixels wide and cap very tall strips at 7800 pixels to limit memory use. Framing uses crop-to-fill. Social exports contain the complete print without stretching.
- The same shader handles thumbnails, preview and final rendering, with a canvas CPU fallback for browsers without WebGL. Film noise and small details can vary with render size. Heavy 3D code loads separately.
- The editor stores normalized, serializable layers and renders them to Canvas 2D. When the optional Fabric.js package installs, the dev and build scripts stage its browser bundle for transform handles. Native pointer dragging and the panel controls also work without it. The eraser acts on the active drawing. Transforming that drawing starts a new drawing layer.
- All artwork, icons and fonts used by the default app are local. The camera stream stops when leaving capture. Site navigation never triggers a permission prompt on its own.

## Optional private rooms

Rooms ship disabled. The included /api/room route provides HTTP polling for WebRTC signaling on **one persistent Next.js Node process**. To enable, set NEXT_PUBLIC_ROOMS=1, configure your STUN and TURN service, rebuild, and serve over HTTPS. The room service stores temporary signaling messages in memory and expires inactive peers after 30 seconds. Restarts end rooms. A serverless or horizontally scaled deployment needs shared signaling storage or sticky routing before enabling this feature.

Every participant enables a camera and chooses Create private room or Join room. Share the invitation only with trusted participants. Up to four video feeds are composited in the booth. Use Group photo for a synchronized four-second countdown. Timing depends on network latency. Live camera video goes to participants via WebRTC, possibly through a relay. The signaling route does not store image files.

NEXT_PUBLIC values are visible to clients. Use short-lived, scoped relay credentials for testing. For a public launch, provision expiring credentials through a trusted service and add deployment-level request limits. Do not put permanent secrets in these variables.

## Browser checks

With the production server running, install Playwright locally for QA and run the checks in another terminal.

```sh
npm install --no-save playwright
npx playwright install chromium webkit
npm test
node tests/extended.mjs
npm run test:geometry
npm run test:layouts
npm run test:sequence
npm run test:live
npm run test:sharing
npm run test:workspace
npm run test:mobile
```

Set TEST_URL if your server runs on another origin. Optional CHROME_PATH selects a local browser executable. The tests launch an isolated Chromium process with a synthetic video source. They cover capture, permissions, uploads, filter previews, layout counts, track cleanup, layers, rendering, gallery reopening and multiple download formats. Run the extended checks with rooms disabled. The layout test uses bundled photos for full-model face fitting, touch zoom, template switching, Story sizing and gallery reopening. Run npm run setup:face before the build for this test. The sequence test covers automatic Live Photo capture at a mobile viewport, fitted stickers, heart masks and a Bounce Story. The live test uses a generated moving face for basic tracking. It checks that a mixed strip keeps still slots fixed and moving slots animated, saves the cover, reopens in the editor and plays through a link. It uploads only synthetic recordings and a bundled sample photo to the test server, checks cross-browser downloads and revokes its links. The expiry test uses a temporary folder.

The workspace test upgrades an existing database, resumes capture and editing, reuses a design and checks a print PDF. The mobile test defaults to a Chromium Pixel 7 profile. Set the environment variable MOBILE_ENGINE to webkit to use the iPhone 14 profile. It exercises two eight-shot runs with simulated cameras, reloads each draft, checks playback from Gallery, changes the viewport between runs and reports camera tracks, object URLs and available memory counters. Windows WebKit can optionally report the renderer working set with MOBILE_WEBKIT_RSS=1 and PLAYWRIGHT_BROWSERS_PATH pointing to a dedicated browser install. These measurements reflect the test computer.

Before a public launch, test camera permissions, rotation, print sizes, downloads and sharing on your target hardware, especially iOS Safari and Android. Verify the optional remote services across different networks if you enable them.
