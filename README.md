
## rembg microservice

The shared Python service on port `5001` handles both `/remove-bg` and `/tts`.

1. Install Python dependencies:
   `pip install -r services/rembg_service/requirements.txt`
2. Start the service:
   `python services/rembg_service/app.py`
3. Keep `PY_SERVICE_BASE_URL=http://127.0.0.1:5001` in your `.env`.
4. Start Next.js normally with `npm run dev`.

Optional environment variables:
- `REMBG_MODEL` default: `u2net`
- `REMBG_HOST` default: `127.0.0.1`
- `REMBG_PORT` default: `5001`
