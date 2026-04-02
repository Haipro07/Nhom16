
## rembg microservice

The `/api/remove-bg` route now forwards image processing to a local Python `rembg` service.

1. Install Python dependencies:
   `pip install -r services/rembg_service/requirements.txt`
   Or install directly with CPU backend:
   `pip install "rembg[cpu]" Pillow`
2. Start the service:
   `python services/rembg_service/app.py`
3. Keep `REMBG_SERVICE_URL=http://127.0.0.1:5001/remove-bg` in your `.env`.
4. Start Next.js normally with `npm run dev`.

Optional environment variables:
- `REMBG_MODEL` default: `u2net`
- `REMBG_HOST` default: `127.0.0.1`
- `REMBG_PORT` default: `5001`
