# O projekcie trip-2-share

Trip-2-share to aplikacja stworzona w ramach pracy inżynierskiej w 7. semestrze na Politechnice Poznańskiej przez czterech programistów.

## Twórcy projektu:

- Sławomir Stefański
- Maciej Andrzejewski
- Sebastian Wróbel
- Dawid Wnukiewicz

## Opis aplikacji:

Trip-2-share to narzędzie zaprojektowane do koordynacji i zarządzania wydatkami w grupie przyjaciół, a także do efektywnego planowania grupowych wyjazdów.

Aplikacja dostępna jest w dwóch wersjach:

**Wersja mobilna:** Wymaga rejestracji i utworzenia konta użytkownika.

**Wersja webowa:** Można z niej korzystać bez rejestracji, używając specjalnego linku udostępnionego przez organizatora.

## 🛠️ Stack technologiczny:

### Backend

- **Django** - Python REST API
- **MySQL** - Relacyjna baza danych
- **Firebase** - Autentykacja użytkowników
- **Google Gemini AI** - OCR (czytanie paragonów)
- **Gunicorn** - WSGI server dla produkcji

### Frontend

- **React** + **TypeScript** - Web Dashboard
- **React Native** + **Expo** - Aplikacja mobilna
- **Vite** - Build tool dla web
- **TailwindCSS** - Stylowanie
- **Axios** - HTTP client

### DevOps & Infrastructure

- **Docker** + **Docker Compose** - Konteneryzacja
- **Nginx** - Reverse proxy dla frontendu
- **Dokploy** - Deployment platform (production)
- **Traefik** - Load balancer i SSL termination

## 🚀 Deployment

### Development

```bash
# Backend — skopiuj i uzupełnij sekrety (nigdy nie commituj .env)
cp backend/.env.example backend/.env

# Start podstawowych serwisów (backend, web, MySQL)
docker compose up --build

# Backend: http://localhost:8000
# Web Dashboard: http://localhost:4000
# MySQL (tylko localhost): 127.0.0.1:3406

# Opcjonalnie — phpMyAdmin (tylko localhost):
docker compose --profile tools up

# Opcjonalnie — tunel ngrok (mobile / zewnętrzny dostęp):
cp .env.local.example .env.local
# Uzupełnij NGROK_AUTHTOKEN i NGROK_DOMAIN w .env.local
docker compose --profile tunnel up
```

## 📁 Struktura projektu:

```
trip-2-share/
├── backend/              # Django REST API
│   ├── api/              # Endpoints (activities, payments, receipts, etc.)
│   ├── firebase/         # Firebase authentication
│   └── backend/          # Django settings
├── web-dashboard/        # React web application
│   ├── src/              # Source code
│   └── Dockerfile.prod   # Production build
├── mobile/               # React Native mobile app
│   └── app/              # Expo app routes
├── react-shared/         # Shared code między web i mobile
│   ├── api/              # API clients
│   └── helpers/          # Utility functions
└── docker-compose.yml    # Development environment
```

## 🔧 Funkcjonalności:

### Zarządzanie wydatkami

- ✅ Dodawanie paragonów (ręcznie lub przez OCR)
- ✅ Automatyczne rozpoznawanie wydatków (Google Gemini AI)
- ✅ Podział kosztów między członków grupy
- ✅ Automatyczne obliczanie rozliczeń
- ✅ Historia wszystkich transakcji

### Planowanie wyjazdów

- ✅ Tworzenie eventów/wyjazdów
- ✅ Zarządzanie członkami grupy
- ✅ Aktywności grupowe
- ✅ Współdzielony dostęp (linki dla gości)

### Autentykacja

- ✅ Firebase Authentication
- ✅ Logowanie przez Google
- ✅ Email verification
- ✅ Password reset

## 🔒 Bezpieczeństwo:

- ✅ HTTPS na produkcji (Let's Encrypt)
- ✅ CORS ograniczony do dozwolonych domen
- ✅ MySQL i phpMyAdmin w dev zbindowane do `127.0.0.1`
- ✅ Sekrety tylko w `.env` / `.env.local` (gitignored) — wzorce w `*.example`
- ✅ Skan sekretów w CI (Gitleaks)
- ✅ Django security headers
- ✅ Firebase token-based authentication

Po udostępnieniu repo publicznie **zrotuj** klucze wymienione w [SECURITY.md](SECURITY.md).

## 📦 Instalacja (Development):

### Wymagania

- Docker i Docker Compose
- Git

## 🤝 Contributing:

Projekt jest częścią pracy inżynierskiej. Wszelkie sugestie i pull requesty są mile widziane!

## 📄 Licencja:

Projekt studencki - Politechnika Poznańska 2025/2026
