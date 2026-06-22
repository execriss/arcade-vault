# SPEC 03 — Página Acerca de con envío de correo

> **Status:** Implementado · **Depends on:** 02-home-landing · **Date:** 2026-06-21
> **Objective:** Implementar la página Acerca de en `/acerca` con secciones Hero y Contacto, formulario funcional con envío de correo vía Resend (Server Action), rate limiting por IP, y actualizar el nav con el link correspondiente.

## Scope

**In:**

- Página `/acerca` con dos secciones: Hero (misión + 3 highlights) y Contacto (formulario + terminal de éxito/error)
- Server Action `sendContactEmail` que envía correo vía Resend usando `resend.emails.send()`
- Rate limiting: 3 envíos por IP por minuto (Map en memoria)
- Variables de entorno: `RESEND_API_KEY` (ya existente), `CONTACT_EMAIL` (default `egc.criss@gmail.com`)
- From address: `onboarding@resend.dev` (modo test sin dominio verificado)
- Terminal de éxito con animación (cuando Resend responde OK)
- Terminal de error con glitch visual (cuando Resend falla o se excede rate limit)
- Shake animation en el formulario si campos vacíos
- Iconos SVG pixel (HighlightIcon): HEART, BROWSER, PLANT
- Divider banner con animación de pixeles entre Hero y Contacto
- Hook `useReveal` existente en `/acerca` (patrón ya usado en home)
- Actualizar `app/nav.tsx`: agregar link "Acerca de" en desktop y mobile
- CSS ya migrado en `globals.css` (clases `.about`, `.about-hero`, `.about-contact`, etc.)

**Out of scope:**

- Verificación de dominio en Resend (modo test por ahora)
- Turnstile/CAPTCHA (se puede agregar en spec futuro)
- Persistencia de mensajes enviados (no hay DB)
- Respuesta automática al remitente (solo envío unidireccional)
- Página de confirmación separada (todo inline en la terminal)

## Data model

No se introducen nuevas estructuras en cliente.

**Server Action — firma:**

```typescript
// app/actions/sendContactEmail.ts
"use server";

export type ContactFormData = {
  name: string;
  email: string;
  msg: string;
};

export type SendResult =
  | { ok: true }
  | { ok: false; error: "validation" | "rate_limit" | "send_failed" };

export async function sendContactEmail(
  data: ContactFormData
): Promise<SendResult>;
```

**Variables de entorno:**

| Variable | Default | Uso |
|---|---|---|
| `RESEND_API_KEY` | (ya existente) | API key de Resend |
| `CONTACT_EMAIL` | `egc.criss@gmail.com` | Destino del correo |

**Rate limiting:**

- `Map<string, number[]>` en memoria dentro de la Server Action
- Key: IP del request (`x-forwarded-for` header)
- Regla: máximo 3 timestamps en ventana de 60 segundos
- No persiste entre deploys (aceptable para MVP)

## Implementation plan

1. **Crear Server Action** `app/actions/sendContactEmail.ts`:
   - Validar campos (name, email, msg no vacíos)
   - Rate limiting: Map de IPs con timestamps, rechazar si >3 en 60s
   - Llamar `resend.emails.send()` con from `onboarding@resend.dev`, to desde `CONTACT_EMAIL`, replyTo al email del usuario, subject "Mensaje de {name} desde Arcade Vault"
   - Retornar `{ ok: true }` o `{ ok: false, error }` según resultado

2. **Crear página** `app/acerca/page.tsx` como `"use client"`:
   - Componente `About` con las dos secciones: Hero (kicker, título, misión, 3 highlights) y Contacto (intro, tips, formulario, terminal)
   - Componente auxiliar `HighlightIcon` con los 3 SVGs pixel (HEART, BROWSER, PLANT)
   - Hook `useReveal` (mismo patrón que home: IntersectionObserver en `.reveal`)
   - Estado local del form: `name`, `email`, `msg`, `sent` (string|null), `shake`, `sending` (boolean), `error` (string|null)
   - Submit handler: validar campos → llamar Server Action → mostrar terminal de éxito o error
   - Terminal de éxito: idéntico al template (VAULT-OS // TERMINAL con logs simulados)
   - Terminal de error: mismo diseño pero con texto de error y botón "INTENTAR DE NUEVO"
   - Shake animation si campos vacíos

3. **Actualizar nav** `app/nav.tsx`:
   - Agregar link "Acerca de" (href `/acerca`) en `.links` (desktop) y en el panel mobile
   - `isActive` debe considerar `/acerca` como ruta activa

4. **Verificar build y lint:** `npm run build` y `npm run lint` sin errores

## Acceptance criteria

- [ ] `npm run build` compila sin errores ni warnings
- [ ] `npm run lint` pasa sin errores
- [ ] Navegar a `/acerca` muestra la página con las secciones Hero y Contacto
- [ ] Hero: kicker "▸ ACERCA DE" visible
- [ ] Hero: título "ACERCA DE ARCADE VAULT" con gradiente cyan
- [ ] Hero: párrafo de misión visible
- [ ] Hero: 3 highlights (HEART magenta, BROWSER cyan, PLANT green) con iconos SVG pixel
- [ ] Highlights: hover eleva la card y aplica borde del color correspondiente
- [ ] Divider banner con pixeles animados visible entre Hero y Contacto
- [ ] Contacto: kicker "▸ CONTACTO", título "CONTÁCTANOS", subtítulo y 3 tips con LEDs visibles
- [ ] Contacto: formulario con campos NOMBRE, CORREO ELECTRÓNICO, MENSAJE y botón "ENVIAR MENSAJE"
- [ ] Contacto: campos vacíos + submit → shake animation y no se envía
- [ ] Contacto: submit con campos llenos → llama Server Action, muestra terminal de éxito
- [ ] Contacto: terminal de éxito muestra logs simulados y "MENSAJE RECIBIDO. GRACIAS, {NOMBRE}."
- [ ] Contacto: botón "ENVIAR OTRO MENSAJE" resetea el form y vuelve al formulario
- [ ] Contacto: si Resend falla, muestra terminal de error con mensaje descriptivo
- [ ] Rate limiting: 4 envíos en <60s desde misma IP → el 4to muestra error de rate limit
- [ ] Secciones con `reveal` aparecen con fade-in al hacer scroll (IntersectionObserver)
- [ ] Nav: link "Acerca de" visible en desktop y mobile
- [ ] Nav: link "Acerca de" con clase `active` cuando la ruta es `/acerca`
- [ ] Responsive: highlight-row colapsa a 1 columna en <820px
- [ ] Responsive: contact-grid colapsa a 1 columna en <900px
- [ ] Playwright: screenshot desktop (1920x1080) de `/acerca` con Hero y Contacto visibles
- [ ] Playwright: screenshot mobile (375x812) de `/acerca` con nav hamburguesa

## Decisions

- **Sí:** Server Action para envío de correo. La API key de Resend queda en servidor, nunca se expone al cliente. Simple y seguro.
- **Sí:** `onboarding@resend.dev` como from address. Es el dominio de test de Resend, no requiere verificación. Solo envía a direcciones verificadas en el dashboard (en este caso `egc.criss@gmail.com`).
- **Sí:** Rate limiting con `Map` en memoria. Cero dependencias, reinicia en cada deploy. Para MVP es suficiente. Si escala, se migra a Redis/KV.
- **Sí:** Ruta `/acerca` en español. Consistente con `/biblioteca`, `/salon`, `/auth`.
- **Sí:** `"use client"` en la página. Usa `useReveal` (IntersectionObserver), estado de formulario, y animaciones. Sin beneficio de RSC.
- **Sí:** Componentes `About` y `HighlightIcon` en `app/acerca/page.tsx`.`HighlightIcon` es específico de about, no se reutiliza.
- **Sí:** Terminal de error con diseño idéntico al de éxito pero contenido de error. El usuario ve feedback claro si algo falla.
- **Sí:** Agregar "Acerca de" al nav (desktop + mobile) siguiendo el mismo patrón que los links existentes en `nav.tsx`.
- **No:** Validación de email del remitente (regex). Solo se valida que no esté vacío. Resend rechazará emails inválidos si corresponde.
- **No:** Persistencia de mensajes. Sin DB, los mensajes solo viajan por email.
- **No:** Turnstile/CAPTCHA en este spec. El rate limiting por IP es la primera línea de defensa. Se puede agregar después.
- **No:** Modificar `globals.css`. Las clases de about ya fueron migradas en spec 01.

## Risks

| Risk | Mitigation |
| ---- | ---------- |
| Resend rechaza el envío (API key inválida, dominio no verificado, cuota excedida) | La Server Action captura el error y retorna `{ ok: false, error: "send_failed" }`. El cliente muestra terminal de error. No crashea. |
| `RESEND_API_KEY` no definida en producción | La Server Action verifica la variable al inicio. Si falta, retorna error. El build no falla porque la variable es runtime. |
| Rate limiting en memoria se pierde entre deploys | Aceptable para MVP. El Map se reinicia en cada deploy, lo cual no es crítico para un formulario de contacto de bajo tráfico. |
| `x-forwarded-for` puede ser spoofeado o no estar presente | Si no hay IP, se usa `"unknown"` como key. El rate limiting es disuasivo, no de seguridad. Turnstile lo complementará. |
| CSS de about no está completamente migrado en `globals.css` | Verificar con Playwright al final de la implementación. Si falta alguna clase, se agrega. |
