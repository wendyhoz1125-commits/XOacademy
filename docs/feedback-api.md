# Comentarios de los artículos: conexión con la plataforma de administración

El sitio recoge la respuesta a "Was this helpful?" y el comentario opcional. La gestión (guardar, revisar,
moderar y reportar) se hace en la plataforma de administración, que se desarrolla aparte.

## Qué debe ofrecer la plataforma

Una dirección HTTPS que reciba un `POST` con `Content-Type: application/json`:

```json
{
  "id": "3f6c1e0a-8d0b-4a55-9a53-2f4f2a1c9b7e",
  "article": "why-an-optimizer",
  "vote": "down",
  "comment": "I could not find the export step.",
  "sentAt": "2026-12-03T15:04:05.000Z"
}
```

| Campo | Descripción |
|---|---|
| `id` | Identifica la respuesta de un navegador a un artículo. Si llega repetido, reemplaza la anterior (usar el `sentAt` más reciente). |
| `article` | Identificador (slug) del artículo, el mismo de su URL. |
| `vote` | `"up"`, `"down"` o `null` cuando la persona retira su voto. |
| `comment` | Texto de hasta 500 caracteres; vacío si no escribió nada. Solo acompaña a `"down"`. |
| `sentAt` | Fecha y hora del envío en formato ISO 8601. |

- Responder con un estado `2xx` si se aceptó. Cualquier otro se muestra como error al enviar un comentario.
- Permitir CORS desde el dominio donde esté publicado el sitio, incluida la petición previa `OPTIONS`
  con la cabecera `Content-Type`.
- La dirección es pública: no requiere ni debe incluir claves. La plataforma debe validar los datos,
  limitar la frecuencia de envíos y tratar el comentario como texto no confiable.
- El sitio pide no escribir datos personales, pero no puede impedirlo.

## Cómo activar el envío

1. En GitHub: Settings > Secrets and variables > Actions > Variables, crear `FEEDBACK_URL` con la dirección.
2. Volver a publicar el sitio (Actions > Deploy to GitHub Pages > Run workflow).

Para probar en local, crear `.env.local` con `VITE_FEEDBACK_URL=https://...`.

Mientras la dirección no esté configurada, las respuestas quedan solo en el navegador de cada visitante y
el botón dice "Save comment". Esas respuestas no se envían después.
