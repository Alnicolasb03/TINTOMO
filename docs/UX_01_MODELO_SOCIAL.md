# UX-01 — Modelo social y de visibilidad

Estado: prototipo local con datos ficticios. No hay servidor, cuentas ni base de datos. Lo marcado como futuro es diseño, no implementación.

## Principios

- **Seguir es unilateral.** No hay solicitudes de amistad recíprocas.
- **Compartir es un acto explícito.** Una publicación solo existe si alguien la crea. Ningún registro de lectura o ejemplar genera actividad por sí mismo.
- **Privado por defecto.** Los registros de lectura nacen con `private`.
- **Ante la duda, se oculta.** Si no se puede comprobar un permiso, el contenido no se muestra.
- **Un total también revela.** Las estadísticas de un perfil ajeno solo cuentan lo que quien mira puede ver.

## Niveles de visibilidad

| Nivel | Interfaz | Quién lo ve | Prototipo |
|---|---|---|---|
| `public` | Público | Cualquier persona | Funcional |
| `followers` | Solo seguidores autorizados | Autor y seguidores que aprobó | Solo diseñado: hoy lo ve únicamente su autor |
| `private` | Solo yo | Su autor | Funcional |

La regla está en `mobile/src/domain/visibility.ts` (`canView`). Se aplica a reseñas, listas, actividad, registros de lectura y colección.

Un evento de actividad público no basta: también se comprueba el contenido al que apunta. Si una reseña pasa a Solo yo, su evento deja de verse.

## Vistas

- **Siguiendo:** actividad compartida por las personas a las que sigue quien mira.
- **Explorar:** reseñas y listas públicas de toda la comunidad.
- **Perfil propio:** todo el contenido del propietario, con selector de visibilidad.
- **Perfil ajeno:** solo lo visible para quien mira. La colección aparece si su dueño la comparte.

Las rutas directas (`/lista/[id]`, `/coleccion/[handle]`) repiten la comprobación: un enlace no se salta la visibilidad.

## Seguidores autorizados (fase posterior)

Seguir es libre, pero acceder a contenido restringido no debe serlo. Hará falta:

1. Un estado de autorización por relación, decidido por quien recibe el seguimiento.
2. Una acción para conceder y retirar el acceso.
3. Una regla clara para cuando alguien deja de seguir o pierde la autorización.
4. Decidir si el nivel se aplica por contenido o por cuenta.

Hasta entonces el selector no ofrece esta opción. La demo incluye contenido `followers` de otras personas para comprobar que permanece oculto.

## Seguridad futura

Nada de esto está implementado.

- **Bloquear:** debe ocultar contenido en ambos sentidos y romper el seguimiento. Debe aplicarse en el servidor, no solo en la interfaz.
- **Denunciar:** reseñas, listas y perfiles. Necesita motivos, cola de moderación y registro de decisiones, con atención a las obligaciones legales aplicables en la UE, que deben revisarse.
- **Spoilers:** hoy los marca su autor. Habrá que prever cómo actuar si no lo hace.
- **Supabase RLS:** `canView` es una ayuda de interfaz, no una barrera de seguridad. Un cliente puede manipularse, así que cada tabla necesitará políticas RLS equivalentes y pruebas por rol: anónimo, propietario, seguidor, seguidor autorizado y bloqueado.
- **Identificador único:** `@usuario` necesitará reserva en el servidor, y normas de cambio y suplantación.
- **Fotografías:** subirlas exige almacenamiento, moderación y permisos.

## Fuera de alcance

Mensajería privada, red social conectada, notificaciones, comentarios y "me gusta".
