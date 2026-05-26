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

## Zrzuty ekranu:
<img width="459" height="938" alt="Zrzut ekranu z 2026-05-26 13-50-57" src="https://github.com/user-attachments/assets/038239fd-6498-431f-be7c-5456d614659e" />
<img width="459" height="938" alt="Zrzut ekranu z 2026-05-26 13-51-18" src="https://github.com/user-attachments/assets/3394e678-7a19-48d6-a035-5201df00f15a" />
<img width="459" height="938" alt="Zrzut ekranu z 2026-05-26 13-51-26" src="https://github.com/user-attachments/assets/2738c1d0-8f5c-41de-b405-945c87f7b6ec" />
<img width="459" height="938" alt="Zrzut ekranu z 2026-05-26 13-51-56" src="https://github.com/user-attachments/assets/780c8b7d-185a-4622-a58e-e82a13864457" />
<img width="459" height="938" alt="Zrzut ekranu z 2026-05-26 13-52-21" src="https://github.com/user-attachments/assets/46b0b398-514a-4b2f-9cda-96ead22a59d0" />


## 🛠️ Stack technologiczny:

### Backend

- **Django** - Python REST API
- **MySQL** - Relacyjna baza danych
- **Firebase** - Autentykacja użytkowników
- **Google Gemini AI** - OCR (czytanie paragonów)

### Frontend

- **React** + **TypeScript** - Web Dashboard
- **React Native** + **Expo** - Aplikacja mobilna
- **Vite** - Build tool dla web
- **TailwindCSS** - Stylowanie
- **Axios** - HTTP client

### DevOps & Infrastructure

- **Docker** + **Docker Compose** - Konteneryzacja
- **Dokploy** - Deployment platform (production)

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

## 🤝 Contributing:

Projekt jest częścią pracy inżynierskiej.

## 📄 Licencja:

Projekt studencki - Politechnika Poznańska 2025/2026. Członkowie zespołu posiadają wszelkie prawa autorskie.
