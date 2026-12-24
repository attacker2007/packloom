# Packloom

A private, visual box-packing workbench for moving, storage, and shipping prep. Measure the inside of a box, add belongings, and arrange their footprints on a top-down canvas.

## Try it

Open `index.html` in a modern browser or serve this folder with any static web server. No build step, account, or network connection is needed.

```sh
python -m http.server 8000
```

Visit http://localhost:8000.

## Features

- Create boxes with custom inside dimensions and switch between them.
- Add, edit, delete, rotate, and drag items with collision and boundary checks.
- Automatically arrange the current box and unplaced items using a deterministic, largest-first heuristic.
- Move focused pieces with the arrow keys, and select them with Enter or Space.
- Undo changes, print the active view, and import or export a JSON plan.
- Plans are saved in browser local storage when available.

## Measurement notes

All dimensions are in centimeters. This is a 2D footprint planner and does not model stacking, weight, cushioning, or irregular shapes. Leave appropriate clearance when measuring real objects. Automatic arrangement is a heuristic and may miss a feasible layout.

## Development

The site uses plain HTML, CSS, and JavaScript. Geometry tests use Node.js 18 or newer.

```sh
node --test tests/packing.test.js
```

Publish the repository root with GitHub Pages using the main branch and the root folder. The `.nojekyll` file allows the static files to be served directly.

## License

MIT. See [LICENSE](LICENSE).
