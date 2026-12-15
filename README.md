# en foco

Planificador diario personal construido con React y Vite. Los datos se guardan en `localStorage` y pueden sincronizarse entre dispositivos mediante una cuenta y Supabase.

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

## Sincronización con Supabase

La sincronización es opcional y requiere configurar un proyecto de Supabase. El contenido del planificador se almacena localmente y en una tabla privada de la cuenta; cada dispositivo debe iniciar sesión con el mismo correo y contraseña de la app. La cuenta de la app es distinta de la cuenta del panel de Supabase.

1. Crear un proyecto con Data API activa y ejecutar `supabase/schema.sql` en su SQL Editor. Este script activa la seguridad por filas y permite que cada persona autenticada acceda solamente a su fila.
2. Configurar la URL del proyecto y la **publishable key** (o la clave `anon`) en `src/cloud-config.js` antes de compilar, o introducirlas en Ajustes en cada dispositivo. Nunca usar ni publicar claves secretas o `service_role`.
3. En Authentication → URL Configuration, configurar la URL publicada de la app para la confirmación por correo.
4. En Ajustes → Sincronización, crear una cuenta, confirmar el correo e iniciar sesión con ella en los dispositivos.

La primera conexión conserva una copia local previa y combina los cambios independientes. Si ambos dispositivos cambiaron el mismo dato de manera incompatible, la sincronización se detiene y pide elegir qué versión usar para los conflictos; conserva una copia local de ambas versiones. Una revisión condicional evita sobrescribir silenciosamente un cambio simultáneo en el servidor. Sin conexión, los cambios permanecen locales y se intenta sincronizarlos al volver a conectar. El plan gratuito de Supabase puede pausar proyectos con poca actividad.
