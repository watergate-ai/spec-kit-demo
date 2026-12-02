# Student Budget Tracker
Minimalny starter do warsztatu „AI pisze kod. A kto myśli?”. Nie zawiera gotowej aplikacji ani wygenerowanych specyfikacji.

## Przed warsztatem
Wymagania: Git, Node.js 22.12+, npm, uv, zalogowany Claude Code.

```bash
git init
uv tool install specify-cli --from git+https://github.com/github/spec-kit.git
specify init --help
specify init --here --integration claude
npm install
npm run dev
```
Jeśli starsza wersja CLI używa `--ai claude`, zastosuj tę opcję zamiast `--integration claude`. Zatwierdź inicjalizację w niepustym katalogu, jeżeli CLI o to poprosi. Sprawdź dostępne komendy w Claude przez `/`. Aktualne integracje mogą używać `/speckit-specify`, starsze `/speckit.specify`. W tym warsztacie stosujemy wariant z myślnikiem.
Zapisz wersję CLI i lockfile po próbie. Zatrzymaj serwer Ctrl+C, wykonaj `git add . && git commit -m 'Workshop baseline'`, uruchom `claude`.

Przebieg i prompty: [WORKSHOP.md](WORKSHOP.md).
Źródło: https://github.com/github/spec-kit
