# ESW Video Generator

MVP AI-first para generar vídeos promocionales con Next.js, TypeScript, Tailwind CSS y OpenAI Video API.

## Funcionalidad actual

- Workspace oscura con navegación, panel de generación, resultados e historial.
- Modos Texto a vídeo e Imagen a vídeo.
- Modelos Sora 2 y Sora 2 Pro.
- Validación de prompt, resolución, duración e imágenes JPEG/PNG/WEBP.
- Polling de trabajos asíncronos.
- Reproductor HTML5 para MP4 generados.
- Descarga de MP4 desde el endpoint local.
- Historial local de metadatos con favoritos.
- Biblioteca local básica de recursos.
- Mock mode opcional para probar el flujo sin consumir API.

## Arquitectura

```txt
src/app                      App Router, layout, página principal y rutas API
src/app/api/ai-video         generate, status, content, config, history
src/components/layout        Shell de aplicación
src/components/generation    Formulario y controles de generación
src/components/results       Resultado, reproductor, historial y recursos
src/components/ui            Primitivos visuales del MVP
src/hooks                    Preferencias, historial, polling y generación
src/lib/ai-video             Proveedor OpenAI, mock, validación y opciones
src/lib/storage              Persistencia local de metadatos
src/types                    Tipos compartidos de generación
```

## Variables de entorno

Crea `.env.local` a partir de `.env.example`:

```env
OPENAI_API_KEY=
OPENAI_VIDEO_MODEL=sora-2
AI_VIDEO_MOCK_MODE=false
```

`OPENAI_API_KEY` solo se usa en rutas del servidor. Nunca se expone al navegador.

## Desarrollo local

```bash
npm install
npm run dev
```

Abre `http://localhost:3000`.

## Mock mode

Para probar el flujo completo sin API real:

```env
AI_VIDEO_MOCK_MODE=true
```

El mock simula estados `queued`, `in_progress` y `completed`, y sirve `public/demo/mock-ai-video.mp4`.

## OpenAI Video API

La integración usa el SDK oficial `openai` instalado en el proyecto:

- `openai.videos.create`
- `openai.videos.retrieve`
- `openai.videos.downloadContent`

Imagen a vídeo se envía como `multipart/form-data` con `input_reference`; no se aceptan imágenes grandes en JSON.

## Seguridad y datos

- No hay autenticación todavía.
- No hay base de datos ni almacenamiento cloud.
- El historial guarda solo metadatos en `localStorage`.
- No se guardan blobs, MP4 ni imágenes en `localStorage`.
- El uso de OpenAI puede generar costes.

## Requisitos de producción

- Autenticación.
- Rate limiting.
- Cuotas de usuario.
- Facturación.
- Base de datos.
- Object storage para assets.
- Webhooks del proveedor.
- Auditoría de moderación.
- Observabilidad y alertas.

## Comandos de verificación

```bash
npm run lint
npm run build
```

## Roadmap

1. Exportación local más robusta.
2. Miniaturas de vídeo.
3. Variaciones y remixes.
4. Mejoras de prompt con IA.
5. Voces y guiones generados.
6. Usuarios, almacenamiento persistente y pagos.
