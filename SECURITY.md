# Bezpieczeństwo — trip-2-share

## Zgłaszanie wycieków

Jeśli znajdziesz wrażliwe dane w repozytorium lub historii git, zgłoś to właścicielowi repozytorium (issue prywatne lub mail). **Nie** otwieraj publicznego issue z pełnymi sekretami.

## Rotacja sekretów (wymagane po publicznym repo)

Jeśli repozytorium było publiczne lub współdzielone, potraktuj poniższe klucze jako potencjalnie skompromitowane i **zrotuj je ręcznie**:

| Sekret                                            | Gdzie zrotować                                                                                                               |
| ------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| Ngrok authtoken                                   | [dashboard.ngrok.com](https://dashboard.ngrok.com/) → revoke stary, nowy w `.env.local`                                      |
| Gemini API key                                    | [Google AI Studio](https://aistudio.google.com/apikey) — stary klucz był w historii git                                      |
| Firebase Web API key                              | Google Cloud Console → APIs & Services → Credentials                                                                         |
| Firebase service account (`FIREBASE_PRIVATE_KEY`) | Firebase / GCP → Service Accounts → nowy klucz                                                                               |
| `FIREBASE_CLIENT_SECRET`                          | Google Cloud OAuth client                                                                                                    |
| `DJANGO_SECRET_KEY` (produkcja)                   | Wygeneruj nowy: `python -c "from django.core.management.utils import get_random_secret_key; print(get_random_secret_key())"` |

Po rotacji zaktualizuj `backend/.env` (dev) i `.env.prod` / zmienne na serwerze produkcyjnym. **Nie commituj** plików `.env`.

## Lokalna konfiguracja (development)

```bash
cp backend/.env.example backend/.env
# Uzupełnij wartości w backend/.env

# Opcjonalnie — tunel ngrok (mobile / zewnętrzny dostęp do API):
cp .env.local.example .env.local
# Uzupełnij NGROK_AUTHTOKEN w .env.local
docker compose --profile tunnel up --build
```

## Oczyszczenie historii git

Historia lokalna została przepisana (`git filter-repo`). Aby zaktualizować GitHub:

```bash
git push origin --force --all
git push origin --force --tags
```

Jeśli GitHub blokuje force-push na `develop` (reguły repozytorium), tymczasowo wyłącz regułę lub wypchnij oczyszczoną historię na inną gałąź i scal przez PR. Gałąź `master` mogła zostać już zaktualizowana force-push.

Ponowne czyszczenie (np. na innym klonie): [`scripts/purge-secrets-from-history.sh`](scripts/purge-secrets-from-history.sh) + `purge-replacements.txt` (gitignored).

Po force-push **i tak rotuj** wszystkie klucze — nie polegaj wyłącznie na usunięciu z historii.

## CI

Pull requesty i push na `main`/`build` są skanowane przez [Gitleaks](https://github.com/gitleaks/gitleaks) (workflow `.github/workflows/gitleaks.yml`).
