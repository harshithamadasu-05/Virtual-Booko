Virtual Book Storage — demo

Open `index.html` in your browser to view the animated bookshelf.

Files:
- index.html — main page
- css/styles.css — styles and animations
- js/script.js — sample data and interactivity

Features:
- Add books via the `+ Add Book` button.
- Drag and drop books to reorder the shelf.
- Books persist in `localStorage` so they remain after refresh.
- Clear all stored books with `Clear All`.

Usage:
1. Start the local server from the project folder:

```bash
python -m http.server 8000
```

2. Open `http://localhost:8000` in your browser.
3. Use `+ Add Book` to add entries, drag to reorder, and click a book to view details.

To run locally:
1. Open the folder in your file explorer.
2. Double-click `index.html` or serve via a static server (e.g., `npx http-server` or `python -m http.server`).

Want me to add: upload form to add books, persistence (localStorage), or deploy to GitHub Pages? Reply which one.