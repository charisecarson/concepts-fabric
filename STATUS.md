# Статус конвейера (`concepts-fabric`)

- **Актуальный фокус:** создание 3–5 сильных, визуально разных концептов **Mini («Сайт-визитка»)** высокого качества.
- **Цикл разработки:** 7 этапов (`docs/workflow.md`):
  1. Персонаж, фото и дизайн-оси (`catalog/personas.md`, `shared/photos/`)
  2. Черновик + нейминг (`prompts/01-mini-vizitka.md`, `prompts/10-naming.md`)
  3. Улучшение дизайна (`prompts/03-improve-polish.md`, `anti-ai-checklist.md`)
  4. Полировка контента и деталей
  5. Автопроверка (`shared/tools/check_site.py`) и совместимость с `concept-shell`
  6. Обложка каталога `1600×1000 webp` (`prompts/11-cover.md`)
  7. Подготовка к публикации в `publish/<slug>/`: разделение монолита на `<slug>.html` + `assets/css,js,img,fonts` + тексты описания страницы, ACF `consept-info`, таксономии и SEO/OG мета-поля (`prompts/12-publish-prep.md`)
- **Персонажи:** 34 записи в `catalog/personas.md` (4 уже на `psy.greendiz.ru`, 8 в черновиках, **22 свободных** ФИО без повторов и без имени «Вера»).
- **Референсы и мудборд:** тяжёлые референсы хранятся отдельно в `reshetovan-sing2/psy-references` (и опциональном `moodboard-refs.zip`), чтобы рабочий репозиторий оставался лёгким.
- **Локальные черновики из онлайн-офиса:** 5 декабрьских экспериментов Mini (12–13 дек.) зафиксированы в `mini/experiments/README.md`, но сами HTML-файлы остались локально на компьютере владелицы — при желании их можно добавить в `archive/` или `mini/drafts/`.
