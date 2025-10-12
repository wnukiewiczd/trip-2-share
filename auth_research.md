
# Research: Uwierzytelnianie użytkowników w projekcie Trip2Share

## 1. Obecny stan (React web + mobile)

- W szablonie React (web) jest obsługa użytkowników: logowanie, rejestracja, tokeny JWT (access/refresh), przechowywanie w localStorage, ochrona tras (auth-guard), obsługa uprawnień i ról.
- Komunikacja z backendem przez endpointy `/auth/signin`, `/auth/signup`, `/auth/logout`, `/auth/refresh`, `/user`.
- Stan użytkownika trzymany w `userStore` (zustand + localStorage).
- Mobilka (Expo/React Native) może korzystać z tych samych endpointów i tokenów JWT (trzyma token np. w SecureStore/AsyncStorage).

## 2. Zabezpieczanie endpointów

- Standard: backend (np. Django) wymaga access tokena JWT w nagłówku `Authorization: Bearer <token>`.
- Endpointy wymagające autoryzacji sprawdzają ważność i uprawnienia tokena.
- Tokeny generowane przy logowaniu, odświeżane przez refresh token.

## 3. OAuth2 / logowanie przez Google/Microsoft

- Popularne rozwiązanie: logowanie przez Google/Microsoft (OAuth2, OpenID Connect).
- Frontend (web/mobilka) może korzystać z bibliotek do obsługi OAuth2
- Backend musi obsłużyć wymianę kodu autoryzacyjnego na token JWT (lub własny token sesyjny).
- Użytkownik może logować się zarówno przez własne konto, jak i przez Google/Microsoft.

## 4. Rekomendacje

- JWT access/refresh tokeny: szybkie, uniwersalne, działa na web i mobile.
- OAuth2 (Google/Microsoft): warto dodać jako opcję, szczególnie dla wygody użytkowników.
- Endpointy backendu zabezpieczyć przez wymaganie access tokena (Bearer).
- Przechowywanie tokenów: web (localStorage lub httpOnly cookie), mobile (SecureStore/AsyncStorage).
