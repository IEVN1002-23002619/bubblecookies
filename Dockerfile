FROM python:3.12-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1

WORKDIR /app

COPY flask/requirements.txt ./requirements.txt
RUN pip install --no-cache-dir -r requirements.txt

COPY flask/ ./

CMD ["sh", "-c", "gunicorn --workers 2 --bind 0.0.0.0:${PORT:-8080} app:app"]
