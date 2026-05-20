# Image Prediction API

A polished React + TypeScript frontend for an image prediction API, backed by a Supabase Edge Function that analyzes uploaded images and returns structured predictions such as captions, labels, dominant colors, and detected text.

## What It Does

- Upload or drag and drop an image
- Send the image to the prediction API
- Render captions, labels, categories, colors, and OCR text
- Show request and response examples for API consumers

## Tech Stack

- React, TypeScript, Vite
- Tailwind CSS and shadcn/ui
- Supabase Edge Functions
- Lovable AI Gateway

## Local Development

```bash
npm install
npm run dev
```

The app runs with Vite and expects the Supabase environment variables used by the frontend and Edge Function.

## API Overview

The Edge Function lives at `supabase/functions/predict-image/index.ts` and accepts a JSON payload like:

```json
{
  "image": "data:image/...;base64,..."
}
```

It returns structured JSON containing:

- `caption`
- `labels`
- `categories`
- `dominant_colors`
- `detected_text`
- `nsfw`
- `safe_for_work`

## Project Structure

- `src/pages/Index.tsx` - main image upload and prediction UI
- `supabase/functions/predict-image/index.ts` - image prediction endpoint
- `src/components/ui` - reusable UI primitives

## Notes

- `.env` is intentionally ignored so local secrets are not pushed.
- The project builds and lints cleanly before submission.
