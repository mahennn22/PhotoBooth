# Photobooth Pro

Fullstack browser photobooth project.

## Stack
- Frontend: HTML, CSS, JavaScript, Canvas API
- Backend: Node.js + Express
- Uploads: Multer
- QR: qrcode
- Gallery storage: local JSON metadata and PNG files

## Install and run
1. Install Node.js 18+.
2. Extract ZIP and open the folder in VS Code.
3. Terminal:
   ```bash
   npm install
   npm start
   ```
4. Browse `http://localhost:3000`
5. Allow camera permissions.

## Features
- Camera live preview, switch camera (front/back)
- 3/5/10-second countdown
- 3 or 4-photo sessions
- 12 filters
- 10 frames/templates
- Caption and sticker options
- Generate photostrip in Canvas
- PNG download, mobile share
- Save to server gallery, gallery refresh and delete
- QR generator endpoint
- Responsive desktop/mobile interface

## API
- `GET /api/health`
- `GET /api/templates`
- `GET /api/gallery`
- `POST /api/save` multipart field `photo`, optional `label`
- `DELETE /api/gallery/:id`
- `GET /api/qr?url=...`

## Notes
Camera access requires localhost or HTTPS. Opening `index.html` directly is not supported. Uploaded images are stored in `saved/`; gallery metadata is in `data/gallery.json`. This demo gallery is server-wide, not user-account protected. Do not deploy publicly with private photos until authentication and access controls are added. The QR endpoint creates a QR for the site URL, not a unique private photo link.
