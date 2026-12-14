# en foco

Planificador diario personal construido con React y Vite. Los datos viven en `localStorage` del navegador y del dispositivo; no hay cuenta, servidor ni sincronización automática.

## Ejecutar

```sh
npm install
npm run dev
npm test
npm run build
```

## Publicar en GitHub Pages

El flujo de GitHub Actions construye y publica `main`. En el repositorio, configura **Settings → Pages → Build and deployment → Source: GitHub Actions**. El `base` relativo de Vite permite servir la aplicación desde el subdirectorio del repositorio. Para instalarla en Mac, abre la URL publicada en Safari y elige **Archivo → Añadir al Dock** (o usa la opción de instalación del navegador compatible).

## Avisos y límites

Solicita el permiso de notificaciones desde la campana. Mantén la app abierta y el Mac despierto: los temporizadores pueden retrasarse en segundo plano y no funcionan con la app cerrada o el equipo suspendido. Un sitio estático con datos exclusivamente locales no puede garantizar alarmas con la app cerrada; para ello haría falta un servicio de notificaciones push con servidor o una aplicación nativa. La primera interacción con la app puede ser necesaria para habilitar sonido. El modo concentración y la configuración de macOS también afectan las notificaciones.

Los recordatorios simples permiten dos posposiciones de diez minutos. El primer aviso es suave, a los diez minutos aparece un diálogo con sonido y a los veinte una pantalla bloqueante; se atiende solo un aviso a la vez. Trabajo pregunta por una subtarea cada 45 minutos dentro de sus horarios. El gimnasio tiene rutinas editables para cada día de lunes a viernes y descanso por defecto el fin de semana. Cada rutina incluye el calentamiento y queda fijada al comenzar. Las rutinas anteriores se conservan en Ajustes para copiar sus ejercicios. Las síntesis requieren tres líneas no vacías; los videos también requieren registrar al menos cinco. Lectura, videos y skincare nocturno respetan el orden configurado. El historial comienza con los días en que se usa la app y se guarda en este navegador.
