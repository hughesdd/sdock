# SDock

Настольное Windows-приложение для заметок на бесконечном canvas.
Тёмная тема, минимализм в стиле macOS, монохромные line-иконки, без эмодзи.

## Стек

- Electron (main + preload, contextIsolation)
- Vite + React 18 + TypeScript
- @xyflow/react — canvas, ноды, рёбра
- Zustand — состояние
- Tailwind CSS — стили
- html-to-image — экспорт PNG

## Запуск

    npm install
    npm run dev

## Сборка

    npm run build
    npm start

## Где лежат данные

`%APPDATA%/sdock/boards/<id>.json` — по одному JSON на доску.

## Горячие клавиши

- Ctrl+K — command palette
- Esc — закрыть command palette
- Мышь: pan — drag по фону, zoom — колесо
- Двойной клик по пункту чек-листа — удалить пункт

## Что реализовано

- Бесконечный canvas с pan/zoom, миникартой и контролами
- Карточки: заметка, чек-лист, изображение, PDF
- Связи между карточками (стрелки)
- Теги, цвет, заголовок в инспекторе
- Несколько досок, поиск по доскам
- Автосохранение в JSON в userData
- Command palette (Ctrl+K)
- Экспорт текущей доски в PNG
- Тёмная тема, минималистичный UI

## Что не реализовано (задел на будущее)

- Группы и фреймы
- Аннотации к изображениям и PDF
- OCR и поиск по содержимому
- Graph view
- Focus mode / presentation mode
- История версий