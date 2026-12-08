# Jak serwer buduje stronę przy każdym wdrożeniu (Coolify robi to automatycznie po pushu).

# Krok 1: z oryginalnych JPG powstają lżejsze wersje WebP (narzedzia/zdjecia.py),
#         a style i numer wersji trafiają do plików strony (narzedzia/strona.py)
FROM python:3.12-slim AS zdjecia
RUN pip install --no-cache-dir pillow
WORKDIR /strona
COPY . .
RUN python narzedzia/zdjecia.py && python narzedzia/strona.py && rm -rf narzedzia Dockerfile nginx.conf .dockerignore .gitignore

# Krok 2: lekki serwer nginx z gotową stroną
FROM nginx:1.27-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=zdjecia /strona /usr/share/nginx/html
