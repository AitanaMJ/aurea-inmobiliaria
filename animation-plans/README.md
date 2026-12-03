# Auditoría de movimiento — ÁUREA

Registro de la aplicación de las skills `find-animation-opportunities` e `improve-animations`
(criterio de Emil Kowalski). Todos los planes de esta tabla están **implementados**.

## Recon

- Motor: GSAP 3 + ScrollTrigger (entradas, máscaras, parallax, transiciones de página); CSS para microinteracciones; Lenis sólo con puntero fino.
- Tokens: `--ease-out-expo` `cubic-bezier(0.16,1,0.3,1)`, `--ease-out-quart`, `--ease-in-out-quart` (CSS) y `EASE`/`DUR` en `src/lib/motion.ts` (GSAP `expo.out`, `power3.inOut`).
- Personalidad: editorial y calmo. Movimiento lento sólo en momentos raros (hero, primeras entradas); rápido en todo lo que se repite.
- Frecuencia: filtros del catálogo y favoritos = decenas/sesión; menú, cajón, visor = ocasional; hero y entradas = una vez por visita.

## Hallazgos y planes

| # | Severidad | Categoría | Ubicación | Hallazgo | Corrección aplicada |
|---|---|---|---|---|---|
| 1 | MEDIA | Interrupción / espacio | `Header.tsx`, `CatalogPage.tsx`, `Gallery.tsx` | Menú, cajón de filtros y visor entraban animados pero desaparecían de golpe | Salida por el mismo borde: menú `clip-path` 400ms `power3.inOut`; cajón `yPercent:100` 280ms `power2.out` + velo; visor fundido 200ms |
| 2 | MEDIA | Accesibilidad | `index.css` | La regla global de movimiento reducido anulaba también color y opacidad | Se limitan las transiciones a color/fondo/opacidad: se quitan desplazamientos, se conserva la retroalimentación |
| 3 | MEDIA | Frecuencia / duración | `CatalogPage.tsx` | Reentrada de tarjetas al filtrar: 600ms + 40ms × n (hasta ~1,2s) | 350ms, `y:10`, escalonado total ≤ 240ms |
| 4 | BAJA | Duración | `Header.tsx`, `index.css`, `Button.tsx`, `Toast.tsx`, `Gallery.tsx`, `Layout.tsx` | Hovers de 500–700ms en elementos de uso frecuente; cambio de foto de galería 800ms con destello | Subrayado nav 300ms, enlace 450ms, flecha 350ms, aviso 400ms, galería 450ms desde opacidad 0,35, página 450ms |
| 5 | BAJA | Retroalimentación | `Segmented.tsx`, `HeroSearch.tsx`, chips del catálogo, miniaturas | Elementos presionables sin estado `:active` | `active:scale-[0.97]`, 100–150ms |

## Oportunidades nuevas (aprobadas por el filtro)

| Ubicación | Propósito | Frecuencia | Movimiento |
|---|---|---|---|
| Fotos de secciones (`data-reveal-mask`) | Evitar aparición brusca | Una vez por visita | `clip-path: inset(0 0 100% 0)` → 0, 1,2s `power3.inOut`, la imagen baja de `scale 1.12` |
| Tarjeta de tasación | Explicación / deleite | Una vez | Se endereza de 4° a 2° ligada al scroll (`scrub 0.6`) |
| Contador de favoritos | Retroalimentación | Ocasional | `count-pop` 450ms con leve rebote |

## Candidatos rechazados

- **Precios que cuentan hacia arriba** — dato que se lee y compara; la decoración estorba.
- **Animar el select de orden o los campos de precio** — controles de formulario de uso frecuente.
- **Parallax en las tarjetas del catálogo** — información densa; el movimiento compite con la lectura.
- **Cursor personalizado / efectos que siguen al mouse** — sin propósito en la lista de la puerta.

## Auditoría final (`review-animations`)

La skill `review-animations` **no está disponible** en este entorno. La auditoría final se hizo con el
catálogo de `improve-animations/AUDIT.md` y la skill `emil-design-eng`, más verificación en navegador
(ver README principal).

### Revisión con el checklist de `emil-design-eng`

| Antes | Después | Por qué |
| --- | --- | --- |
| Menú móvil se cerraba sin transición | Se recoge hacia arriba en 400ms | Coherencia espacial: sale por donde entró |
| Cajón de filtros desaparecía al cerrar | Baja `translateY(100%)` en 280ms, salida más rápida que la entrada (450ms) | Salida más rápida que entrada; porcentajes, no píxeles |
| Visor de fotos se cerraba de golpe | Fundido de 200ms | Evitar un corte brusco |
| Reentrada al filtrar ~1,2s | 350ms, escalonado ≤ 240ms | Acción frecuente: no debe sentirse lenta |
| Segmentados, chips y miniaturas sin `:active` | `scale(0.97)` 100–150ms | Todo lo presionable responde al toque |
| Hovers de 500–700ms | 300–450ms | Elementos de uso frecuente |
| Movimiento reducido = todo a 0ms | Se conservan color y opacidad, se quitan desplazamientos | Menos y más suave, no cero |
| Encabezado oculto/visible 500ms | 400ms | Respuesta más inmediata al scroll |

Sin hallazgos de `transition: all`, `scale(0)` ni `ease-in` en la interfaz. Los hovers están
condicionados a `@media (hover: hover)` (variante `hover:` de Tailwind v4 y regla propia en `.text-link`).
