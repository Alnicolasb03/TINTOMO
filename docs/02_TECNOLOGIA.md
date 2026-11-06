# Arquitectura inicial — decisión técnica

App `mobile/`: React Native + Expo + TypeScript estricto + Expo Router. Gestionar npm y lockfile de forma consistente. VS Code para código, Android Studio para SDK/emulador, Claude Code como agente que opera sobre el directorio.

Catálogo `tools/catalog-audit/`: Node.js + TypeScript, cliente por proveedor, CLI, esquemas tipados, pruebas, registro de procedencia y métricas. Separa caché temporal de datos aprobados; respeta términos y límites.

Supabase/PostgreSQL: objetivo de backend, aún no desplegar ni conectar. Definir migraciones después de auditar fuentes y relaciones; seguridad mediante RLS y pruebas más adelante.

No crear dos interfaces nativas ni mezclar Python por defecto. Kotlin solo para un módulo Android nativo si llega a ser imprescindible.
