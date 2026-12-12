# Riego Central — Encuesta posservicio (TaskView #746)

## Candidato y operación
- ES: /encuesta/; EN: /en/survey/.
- POST /api/survey; sin API pública de lectura. Noindex y fuera del sitemap.
- Tabla survey_responses, migración migrations/0001_survey.sql.
- Binding de Pages: SURVEY_DB. D1 de producción: riego-central-surveys (5dbc2d14-2f6b-4a20-8f76-c32198824e73). Migración 0001 aplicada y binding de producción comprobado el 11/12/2026. No reutilizar bases de otros proyectos.
- Reutilizar configuración institucional existente: CONTACT_FROM_EMAIL, CONTACT_TO_EMAIL, RESEND_API_KEY, TURNSTILE_SECRET_KEY y TURNSTILE_ALLOWED_HOSTNAMES. Turnstile usa acción independiente service-survey; no modificar CONTACT ni TURNSTILE_EXPECTED_ACTION de contacto.
- Build de producción debe usar la clave pública real del proyecto; nunca el sitekey de pruebas. No versionar secretos.
- Guardar primero en D1; enviar notificación por Resend al destinatario institucional configurado. Estado accepted significa aceptación por API, no confirmación de entrega. Revisar registros pending/failed y reconciliar con Resend antes de reintentar. No hay reenvío automático ni CRM.
- Identificador de respuesta aleatorio, único; repetir la misma solicitud no duplica filas ni notificaciones. Si se pierde la respuesta HTTP, reintentar sin editar las respuestas.
- Consentimiento de comunicaciones separado, voluntario, con fecha y versión. No iniciar campañas automáticamente. Antes de cualquier campaña, definir retención, gestión de bajas y registro operativo de revocaciones; atender solicitudes a info@riegocentral.com. El correo es opcional salvo si se desea recibir comunicaciones.
- Enlace de reseñas disponible para todas las calificaciones, antes y después de enviar la encuesta.
- Los textos de privacidad ES/EN incluyen el nuevo tratamiento; revisar antes de publicar.

## QA
npm run test; npm run build. Validar el flujo de navegador, D1 persistente y aceptación de notificación. La prueba local usa datos sintéticos, una D1 emulada y servicios externos simulados.
Antes de cada despliegue: comprobar binding y configuración real de Pages, compilar con sitekey real, verificar envío real por Turnstile/Resend y confirmar la recepción institucional. Smoke test del contacto existente, encuestas ES/EN y política de privacidad. El entorno local no demuestra entrega real.
