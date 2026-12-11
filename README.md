# WebFoundry

WebFoundry is a free, browser-local web-development learning platform built with Vite and plain JavaScript.

## Run

```powershell
npm install
npm run dev
```

Open the local address printed by Vite.

## Build and test

```powershell
npm run test
npm run build
npm run preview
```

## Learning data

Course and lesson content lives in `src/data/courses.js`. Progress and drafts use a versioned `localStorage` key: `webfoundry.progress.v1`.

## Safety

The combined HTML/CSS/JavaScript preview uses a sandboxed iframe with `allow-scripts` and without `allow-same-origin`. JavaScript is never executed in the parent application. The preview has a restrictive Content Security Policy, captures console and runtime errors, recreates its iframe on each Run, and validates preview messages against the iframe source.

JavaScript-only exercises can use `src/playground/worker.js`, which runs code in a Blob-backed Web Worker and terminates it on completion or timeout. Worker isolation prevents infinite loops from freezing the interface.

This is a learning environment, not a hardened public code execution service. A production platform serving arbitrary public code should use a separate origin, strong network/resource controls, and server-managed containers or sandbox infrastructure.
