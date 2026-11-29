# self-card

A personal website styled like a retro grayscale desktop window. Plain HTML, CSS and JavaScript, no libraries and no build step.

> **Work in progress.** This project is still being built, so things may change or move around.

**Live site:** https://loovingjuu.github.io/self-card/

## Features

- Retro window with a title bar, panels, tabs (01, 02, 03), and a status bar
- Custom scrollbars, working tabs, and a message box
- Music player with play/pause, volume, and mute, plus animated MP3 bars
- Click-to-copy link in the title bar
- CPU readout that estimates how busy the device is (an estimate, not the real value)
- Layout adapts to phone screens

## Project structure

```
self-card/
├── index.html
├── css/style.css
├── js/script.js
├── img/          (profile photo)
└── music/        (mp3 files)
```

## Run it locally

Download or clone the repo, then open `index.html` in a browser. No install needed.

```bash
git clone https://github.com/loovingjuu/self-card.git
```

## Customize

- **Profile text and messages:** edit `index.html`
- **Profile photo:** put an image in `img/` and set `photo.src` in `js/script.js`
- **Music:** put `.mp3` files in `music/` and list them in `js/script.js`:
  ```js
  const MUSIC = ['music/song1.mp3', 'music/song2.mp3'];
  ```
- **Colors and sizes:** change the CSS variables at the top of `css/style.css`

## Deploy

Hosted with GitHub Pages: Settings, Pages, deploy from the `main` branch, `/ (root)` folder. Every push to `main` updates the site automatically.

## Credits

Design inspired by a retro desktop-style layout I found on Pinterest. The code is written from scratch.

Fonts: [Pixelify Sans](https://fonts.google.com/specimen/Pixelify+Sans) and [Archivo Narrow](https://fonts.google.com/specimen/Archivo+Narrow) from Google Fonts.

## Author

Made by Justin ([@loovingjuu](https://github.com/loovingjuu)).
