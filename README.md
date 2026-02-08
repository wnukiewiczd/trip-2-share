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
# Start wszystkich serwisów
docker-compose up --build

# Backend będzie dostępny na: http://localhost:8000
# Web Dashboard: http://localhost:4000
# phpMyAdmin: http://localhost:8090
```

### Production

Aplikacja wdrożona na Dokploy z następującymi subdomenami:

- 🌐 **Frontend:** https://trip2share.wnukiewicz.dev
- 🔌 **Backend API:** https://trip2share.api.wnukiewicz.dev

**Dokumentacja deployment:**

- 📘 [**DEPLOYMENT.md**](DEPLOYMENT.md) - Kompletny przewodnik produkcyjnego wdrożenia
- 🚀 [**DOKPLOY_SETUP.md**](DOKPLOY_SETUP.md) - Quick start dla Dokploy
- 📝 [**PRODUCTION_CHANGES.md**](PRODUCTION_CHANGES.md) - Lista zmian dla produkcji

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
- ✅ MySQL nie jest dostępny publicznie
- ✅ Zmienne środowiskowe przechowywane bezpiecznie
- ✅ Django security headers
- ✅ Firebase token-based authentication

## 📦 Instalacja (Development):

### Wymagania

- Docker i Docker Compose
- Git

### Kroki

1. Sklonuj repozytorium:

   ```bash
   git clone https://github.com/wnukiewiczd/trip-2-share.git
   cd trip-2-share
   ```

2. Utwórz pliki `.env`:

   ```bash
   cp backend/.env.example backend/.env
   # Wypełnij zmienne środowiskowe (Firebase, Gemini API, etc.)
   ```

3. Uruchom aplikację:

   ```bash
   docker-compose up --build
   ```

4. Aplikacja będzie dostępna:
   - Backend API: http://localhost:8000
   - Web Dashboard: http://localhost:4000
   - phpMyAdmin: http://localhost:8090

## 🤝 Contributing:

Projekt jest częścią pracy inżynierskiej. Wszelkie sugestie i pull requesty są mile widziane!

## 📄 Licencja:

Projekt studencki - Politechnika Poznańska 2025/2026
