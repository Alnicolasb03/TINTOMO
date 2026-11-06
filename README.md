# COMIC_APP — nuevo comienzo controlado

Proyecto de app social para cómics, manga y novela gráfica. Mercado inicial: España; Android primero e iOS después.

**Tecnología aprobada:** React Native + Expo + TypeScript; Supabase/PostgreSQL previsto, aún sin conectar; Node.js + TypeScript para herramientas de catálogo. Desarrollo en VS Code con Claude Code; Android Studio para emulador y SDK.

## Estado
Solo están aprobados producto inicial, principios Freemium y pila tecnológica. El catálogo, licencias, esquema definitivo y MVP detallado están pendientes de validación.

## Arranque
1. Extraer esta carpeta en una ubicación nueva, distinta del proyecto antiguo. No copiar `node_modules`, `.env`, contraseñas ni código legado.
2. Abrir la carpeta raíz con VS Code; abrir terminal PowerShell.
3. Comprobar `node --version`, `npm --version`, `git --version`, `claude --version`.
4. Ejecutar `claude` desde ESTA carpeta y darle el prompt de arranque definitivo proporcionado por ChatGPT (también en `docs/PROMPT_CLAUDE_ARRANQUE.md`).
5. Claude instalará el proyecto Expo dentro de `mobile/` y organizará las herramientas en `tools/catalog-audit/`.

No usar este material como prueba de que una API permite una explotación comercial. Las fuentes de datos deben verificarse contra su documentación oficial antes de consumirlas.
