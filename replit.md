# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

The root directory also contains a Python Flask API for the VeriFake 10th-grade science project. It exposes image and video deepfake checking endpoints and now uses a three-model Hugging Face ensemble for AI/fake image detection, with an optional fine-tuning script for labeled real/AI image folders.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)
- **Python API**: Flask + Flask-CORS
- **AI/vision**: PyTorch, Transformers, `umm-maybe/ai-image-detector`, `Organika/sdxl-detector`, `Wvolf/ViT_Deepfake_Detection`, OpenCV, Pillow, NumPy, SciPy

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally
- `python main.py` — run the VeriFake Flask API on port 8080

## VeriFake API

- `main.py` — Flask server with `/api/check_image`, `/api/check_video`, `/api/model_info`, and `/api/healthz`
- `model.py` — three-model ensemble loading, label normalization, image prediction, and video frame majority voting
- `scripts/train_detector.py` — optional local fine-tuning script for datasets arranged as real/AI image folders
- `requirements.txt` — Python dependencies for local and production setup
- `uploads/` — upload folder
- `temp/` — temporary video processing folder
