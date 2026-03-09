# Place Photos Assets Folder

This folder contains location images for cities and places displayed in the Route Planner.

## How to Add Place Photos

1. Add your place photos to this folder (`frontend/public/assets/places/`)
2. Name your images using lowercase with underscores or hyphens (e.g., `delhi.jpg`, `mumbai.jpg`, `new_york.jpg`)
3. Update the `cityImages` mapping in `frontend/src/config/cityImages.js` to include your new images

## Supported Image Formats

- `.jpg` / `.jpeg`
- `.png`
- `.webp`

## Example

If you add an image named `delhi.jpg`:
- Place it in: `frontend/public/assets/places/delhi.jpg`
- Update `cityImages.js`:
  ```javascript
  'Delhi': '/assets/places/delhi.jpg',
  ```

## Default Image

If a city doesn't have a matching image, the system will use a placeholder. You can add a `default.jpg` file to this folder to use as the default image.

