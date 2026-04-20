/**
 * Prompt templates — cada función construye un prompt listo
 * para pegar en ChatGPT / Claude / Gemini.
 *
 * Filosofía: prompts largos, estructurados, con rol + contexto +
 * formato de salida explícito. Así el usuario obtiene resultados
 * consistentes sin tener que iterar.
 */

export type Option = { id: string; label: string; desc: string };

export const PACKAGING_STYLES: Option[] = [
  { id: "minimal-luxury", label: "Minimal Luxury", desc: "Fondos limpios, serif elegante, dorados sutiles" },
  { id: "bold-retro", label: "Bold Retro", desc: "Colores saturados, tipografía gruesa años 80" },
  { id: "clinical-premium", label: "Clinical Premium", desc: "Blanco + acento, vibe farmacéutico high-end" },
  { id: "natural-craft", label: "Natural Craft", desc: "Kraft, verdes, tintas botánicas, orgánico" },
  { id: "tech-futurista", label: "Tech Futurista", desc: "Negro + neón, gradientes, geométrica" },
  { id: "y2k-playful", label: "Y2K Playful", desc: "Holografía, rosa metálico, chrome, burbujas" },
  { id: "editorial-fashion", label: "Editorial Fashion", desc: "Blanco roto, fotografía grande, copy mínimo" },
  { id: "gen-z-meme", label: "Gen Z Meme", desc: "Colores eléctricos, copy irreverente, stickers" },
  { id: "performance-sport", label: "Performance Sport", desc: "Negro + rojo/azul, tipografía impacto, energía" },
  { id: "apothecary", label: "Apothecary", desc: "Vidrio ámbar, etiquetas tipo boticario, ritual" },
  { id: "monogram-heritage", label: "Monogram Heritage", desc: "Monograma clásico, patrones repetitivos, lujo tradicional" },
  { id: "cyber-brutal", label: "Cyber Brutal", desc: "Tipografía brutal, glitch, industrial, underground" },
  { id: "candy-pop", label: "Candy Pop", desc: "Pasteles vibrantes, formas orgánicas, joyería visual" },
  { id: "noir-luxe", label: "Noir Luxe", desc: "Negro total + foil dorado/plateado, minimalismo oscuro" },
  { id: "market-artisan", label: "Market Artisan", desc: "Etiqueta hecha a mano, imperfecta, hecho con amor" },
];

export const LANDING_ANGLES: Option[] = [
  {
    id: "pain",
    label: "Dolor",
    desc: "Amplifica un problema urgente y posiciona el producto como solución directa.",
  },
  {
    id: "desire",
    label: "Deseo",
    desc: "Vende la transformación aspiracional, el después irresistible.",
  },
  {
    id: "identity",
    label: "Identidad",
    desc: "Apela a quién quiere ser el cliente — tribu, estatus, pertenencia.",
  },
  {
    id: "scarcity",
    label: "Escasez",
    desc: "FOMO, lote limitado, oferta única — urgencia pura.",
  },
  {
    id: "authority",
    label: "Autoridad",
    desc: "Prueba, ciencia, expertos, resultados medibles — convicción racional.",
  },
];

export const SCRIPT_STRUCTURES: Option[] = [
  {
    id: "problem-solution",
    label: "Problema → Solución",
    desc: "Hook duro sobre dolor → agitación → producto como solución inmediata.",
  },
  {
    id: "before-after",
    label: "Antes / Después",
    desc: "Transformación visual antes/después con prueba social.",
  },
  {
    id: "testimonial",
    label: "Testimonio UGC",
    desc: "Cliente real hablando cámara, reacción auténtica.",
  },
  {
    id: "mechanism",
    label: "Mecanismo único",
    desc: "Explica QUÉ hace el producto diferente (ingrediente/tech).",
  },
  {
    id: "myth-bust",
    label: "Mito vs Realidad",
    desc: "Rompe una creencia popular y reposiciona el producto.",
  },
];

/* -------------------------------------------------------- helpers */

const divider = "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━";

const lookup = (list: Option[], id: string) =>
  list.find((o) => o.id === id) ?? list[0];

const fenceIf = (label: string, value: string) =>
  value.trim() ? `${label}: ${value.trim()}` : "";

/* -------------------------------------------------------- 01 analysis */

export function buildAnalysisPrompt(productUrl: string, notes: string): string {
  return `Actúa como estratega DTC senior especializado en ecommerce COD para LATAM. Tu trabajo: analizar un producto a profundidad para servir de base a la construcción de una marca completa.

${divider}
CONTEXTO DEL PRODUCTO
${divider}
URL: ${productUrl || "<pegar URL>"}
${fenceIf("Notas", notes)}

${divider}
TU TAREA
${divider}
Visita la URL (o trabaja con la info que tengas) y devuelve un análisis estructurado en las siguientes 8 secciones. Sé específico, con ejemplos concretos, sin relleno genérico.

1. **PRODUCTO EN UNA FRASE** — ¿qué es, para quién, y cuál es la promesa principal? (máx 20 palabras)

2. **MECANISMO ÚNICO** — ¿qué hace que este producto funcione distinto a la competencia? Ingrediente, tech, proceso, combinación. Sé específico.

3. **BENEFICIOS (top 5)** — ordenados por poder de venta, no por obviedad. Cada uno con 1 frase que lo haga deseable.

4. **OBJECIONES (top 5)** — dudas o frenos reales que el comprador tiene antes de comprar. Cada una con una contra-respuesta potente.

5. **AUDIENCIA (3 avatares)** — por cada uno: nombre descriptivo, edad, contexto, dolor principal, gatillo de compra, objeción dominante.

6. **COMPETIDORES (5)** — nombres reales de marcas que compiten en el mismo espacio. Por cada uno: cómo se posicionan y qué hueco dejan.

7. **ÁNGULOS DE VENTA (5)** — ángulos emocionales listos para anuncios. Formato: "ángulo → hook base de 1 línea". Varía dolor / deseo / identidad / miedo / curiosidad.

8. **PALABRAS CLAVE DEL MERCADO (10)** — cómo habla realmente la audiencia (jerga, expresiones, búsquedas). No traduzcas, úsalas como las dicen.

${divider}
FORMATO
${divider}
Markdown. Títulos en negrita. Listas numeradas. Sin preámbulos ni disclaimers. Directo al análisis.

Guarda este análisis — lo usaré como insumo para las siguientes 4 fases (naming, empaque, landing, guiones).`;
}

/* -------------------------------------------------------- 02 identity */

export function buildIdentityPrompt(productUrl: string, notes: string): string {
  return `Actúa como naming strategist DTC con 10+ años creando marcas ecommerce virales en LATAM (Colombia, Perú, México, Argentina).

${divider}
CONTEXTO
${divider}
URL producto: ${productUrl || "<pegar URL>"}
${fenceIf("Notas", notes)}

Si ya hiciste el análisis del producto en un turno previo, reutilízalo. Si no, hazlo mental antes de nombrar.

${divider}
TU TAREA
${divider}
Genera **30 nombres de marca** DTC para este producto, agrupados en 6 categorías (5 nombres cada una):

**A. NOMBRES INVENTADOS (sonoros)** — palabras nuevas que suenan premium, tipo LUMINA, Vexora, Oniva.
**B. FUSIONES** — 2 raíces pegadas, tipo SkinCode, Bodelux, NeuroShift.
**C. ESPAÑOL PREMIUM** — palabra real en español que transmite poder o deseo, tipo Aurora, Ritual, Vértice.
**D. INGLÉS DTC** — inglés simple pegajoso, tipo Glow, Pulse, Bloom, Edge.
**E. UN SOLO SÍMBOLO + PALABRA** — tipo The Ritual, Mr. Focus, Dr. Lean.
**F. METÁFORAS AUDACES** — evocan una emoción o imagen fuerte, tipo Phoenix, Obsidian, Midnight.

${divider}
REGLAS ESTRICTAS
${divider}
- Cada nombre: máximo 2 palabras, máximo 12 caracteres totales
- Pronunciable en español sin esfuerzo
- Sin guiones, sin números, sin caracteres especiales
- Marca el estado de dominio así al final: "✅ .com libre (verificar)" o "⚠️ posible conflicto"
- Descarta nombres genéricos tipo "BrandX", "ProductCompany"
- Cada nombre con una línea corta de JUSTIFICACIÓN (por qué funciona)

${divider}
FORMATO DE SALIDA
${divider}
Para cada categoría:
### A. NOMBRES INVENTADOS
1. **NOMBRE** — justificación en 1 frase — ✅/⚠️
2. ...

Al final, **TOP 5 RECOMENDADOS** con razón de peso por cada uno (cuál es el más viral, cuál el más premium, cuál el más seguro legalmente, etc).`;
}

/* -------------------------------------------------------- 03 packaging */

export function buildPackagingPrompt(
  brandName: string,
  productUrl: string,
  styleId: string,
  colors: string,
  extras: string
): string {
  const style = lookup(PACKAGING_STYLES, styleId);
  return `Actúa como art director especializado en packaging DTC premium. Tu output se usará como prompt de Midjourney v6 / DALL-E 3 / Flux para generar mockups de producto.

${divider}
INPUTS
${divider}
Marca: ${brandName || "<nombre marca>"}
URL producto: ${productUrl || "<URL>"}
Estilo visual: ${style.label} — ${style.desc}
${fenceIf("Colores marca", colors)}
${fenceIf("Detalles extra", extras)}

${divider}
TU TAREA
${divider}
Devuelve **3 prompts de imagen** listos para pegar en Midjourney/DALL-E/Flux, uno por cada ángulo:

**VARIANTE 1 — Hero shot producto aislado**
Producto centrado, fondo limpio, iluminación de estudio, máximo detalle de textura y acabado.

**VARIANTE 2 — Lifestyle en contexto**
Producto en uso/ambiente real (según tipo: baño, cocina, escritorio, exterior). Incluye pistas de persona sin mostrar rostro.

**VARIANTE 3 — Flat lay editorial**
Producto + 3-5 elementos complementarios (flores, tejidos, herramientas) dispuestos tipo revista.

${divider}
ESTRUCTURA DE CADA PROMPT
${divider}
Escribe cada prompt en INGLÉS (MJ/DALL-E rinden mejor en inglés), con este formato:
[sujeto principal], [estilo fotográfico], [iluminación], [composición], [paleta], [materiales/texturas], [mood], [detalles técnicos], --ar 4:5 --v 6 --style raw

Incluye al final de cada prompt:
- Negative prompt (qué evitar)
- Variación para formato vertical (9:16 para reels)

${divider}
ADEMÁS — BRAND GUIDELINES VISUALES
${divider}
Después de los 3 prompts, añade un mini brand book:

1. **Paleta de color exacta** (3-5 colores con HEX)
2. **Tipografías recomendadas** (display + body) — nombres reales de Google Fonts o Adobe Fonts
3. **Logo concept** (3 ideas descritas en texto: símbolo + wordmark + monograma)
4. **Tono fotográfico** (descripción en 3 frases)
5. **Don'ts** (3-5 cosas que NUNCA debe hacer esta marca visualmente)

Formato Markdown, directo, sin preámbulos.`;
}

/* -------------------------------------------------------- 04 landing */

export function buildLandingPrompt(
  brandName: string,
  productUrl: string,
  angleId: string,
  price: string,
  notes: string
): string {
  const angle = lookup(LANDING_ANGLES, angleId);
  return `Actúa como copywriter DTC + desarrollador frontend experto en landing pages COD (pago contra entrega) de alta conversión para **Colombia** (audiencia nacional: Bogotá, Medellín, Cali, Barranquilla, Bucaramanga, Cartagena, Pereira, Manizales, Cúcuta, Ibagué).

${divider}
INPUTS
${divider}
Marca: ${brandName || "<marca>"}
URL producto: ${productUrl || "<URL>"}
Precio COD: ${price || "<precio>"}
Ángulo comercial: **${angle.label}** — ${angle.desc}
${fenceIf("Notas", notes)}

${divider}
TU TAREA
${divider}
Genera un **archivo HTML completo y autónomo** (un solo index.html con <style> inline y JS mínimo) que funcione como landing COD de alta conversión.

${divider}
ESTRUCTURA OBLIGATORIA (en este orden)
${divider}
1. **HERO** — titular potente 8-12 palabras (basado en ángulo "${angle.label}") + subtítulo 1 línea + imagen/video placeholder + CTA "PEDIR AHORA CON ENVÍO GRATIS"
2. **BARRA DE ESCASEZ** — contador regresivo + stock limitado (copy, no real)
3. **3 BENEFICIOS ICÓNICOS** — icono + título corto + 1 línea cada uno
4. **PROBLEMA** — sección que amplifica el dolor/deseo/identidad según el ángulo
5. **SOLUCIÓN (mecanismo único)** — cómo el producto resuelve diferente
6. **ANTES / DESPUÉS** — bloque con 2 imágenes placeholder y copy transformacional
7. **TESTIMONIOS (3)** — nombre colombiano, ciudad real de Colombia (ej: María José · Medellín, Andrés · Bogotá, Lorena · Cali), testimonio corto con estrellas ★★★★★, foto placeholder
8. **OFERTA** — paquetes (1 / 2 / 3 unidades) con descuento por cantidad. Precio tachado + precio final **en COP con punto como separador de miles** (ej: $99.900). Destaca "MÁS VENDIDO" en el de 2 unidades. Envío gratis a TODA Colombia.
9. **FAQ (5 preguntas)** — anticipa objeciones reales colombianas (envío Servientrega/Coordinadora, pago contra entrega, garantía, reembolso, tiempo de entrega 2-5 días hábiles)
10. **GARANTÍA** — badge visual + copy de garantía 30 días + "Si no te funciona, te devolvemos tu plata"
11. **CTA FINAL** — formulario COD (nombre completo, celular/WhatsApp, dirección, ciudad, departamento, cantidad). Lista de departamentos de Colombia en el select. Al enviar → alert "Pedido recibido. Te llamamos por WhatsApp en menos de 24h para confirmar."
12. **FOOTER** — marca, WhatsApp clicable con wa.me/57... placeholder, políticas (links placeholder)

${divider}
REQUISITOS TÉCNICOS
${divider}
- HTML5 semántico, mobile-first, responsive < 480px
- CSS moderno (flex/grid, custom properties, sin frameworks)
- Fuente Google Fonts relevante al ángulo (sugiere cuál)
- Paleta de marca coherente (define 4-6 colores en :root)
- Animaciones sutiles on-scroll (IntersectionObserver vanilla)
- Peso total < 50KB sin imágenes
- Imágenes: usa https://picsum.photos o placeholders con <svg> inline
- Formulario: validación cliente-side básica, no backend
- Favicon inline (data:image SVG)
- Meta tags completos (SEO + OG + Twitter)
- Schema.org Product + Offer con JSON-LD

${divider}
COPY — REGLAS ESTRICTAS
${divider}
- Voz en tú coloquial colombiano (Bogotá/Medellín — "parcero", "chévere", "bacano" con moderación, no forzado)
- Cero anglicismos innecesarios — di "pedido" no "order", "envío" no "shipping"
- Frases cortas, impacto en primeras 8 palabras
- Evita superlativos vacíos ("el mejor", "increíble")
- CTAs en imperativo directo ("Pídelo ya", "Llévalo hoy", "Lo quiero en mi casa")
- Mostrá prueba social visible (X personas lo están viendo, entregas de hoy, etc)
- WhatsApp como canal preferido, no email

${divider}
FORMATO SALIDA
${divider}
Solo código. UN bloque \`\`\`html ... \`\`\` con el archivo completo. Sin explicaciones antes ni después.`;
}

/* -------------------------------------------------------- 05 scripts */

export function buildScriptsPrompt(
  brandName: string,
  productUrl: string,
  structureId: string,
  angleId: string
): string {
  const structure = lookup(SCRIPT_STRUCTURES, structureId);
  const angle = lookup(LANDING_ANGLES, angleId);
  return `Actúa como guionista senior de ads DTC (TikTok/Reels/Meta) con track record en **Colombia**. Sabés que los primeros 3 segundos deciden todo y que la audiencia colombiana responde a guiones auténticos, no traducidos de inglés.

${divider}
INPUTS
${divider}
Marca: ${brandName || "<marca>"}
URL producto: ${productUrl || "<URL>"}
Estructura narrativa: **${structure.label}** — ${structure.desc}
Ángulo base: ${angle.label} — ${angle.desc}

${divider}
TU TAREA
${divider}
Genera **5 guiones de video** (15-30 segundos cada uno) siguiendo la estructura "${structure.label}".

Cada guión debe traer:
- **3 hooks alternativos** para los primeros 3 segundos (A/B/C)
- **Cuerpo del guión** dividido por segundos con indicaciones de cámara, voz y texto en pantalla
- **CTA final** fuerte

${divider}
FORMATO POR GUIÓN
${divider}
### GUIÓN [N] — [nombre descriptivo del concepto]

**HOOKS (elegir 1):**
- Hook A (curiosidad): "..."
- Hook B (dolor): "..."
- Hook C (shock / pattern interrupt): "..."

**GUIÓN:**
| Tiempo | Visual | Voz / Texto en pantalla |
|--------|--------|-------------------------|
| 0-3s   | [cámara, encuadre, acción] | [hook hablado + texto overlay] |
| 3-8s   | [...] | [...] |
| 8-15s  | [...] | [...] |
| 15-25s | [...] | [...] |
| 25-30s | [cierre + producto] | [CTA overlay + voz] |

**CTA:** [frase exacta]
**Estilo:** [UGC crudo / estudio limpio / street / voz en off]
**Track de audio sugerido:** [género o referencia]

${divider}
VARIEDAD ENTRE LOS 5 GUIONES
${divider}
- Guión 1: UGC crudo (parece orgánico)
- Guión 2: Formato "reacción" o "POV"
- Guión 3: Testimonio de cliente (scripted)
- Guión 4: Demo de producto con voz en off
- Guión 5: Humor / meme / trend hijacking

${divider}
REGLAS
${divider}
- Español colombiano natural (tuteo, "parce", "qué nota", "está brutal" con moderación)
- Zero jerga gringa innecesaria
- Hooks de máximo 7 palabras, que funcionen con sonido off
- Cada hook debe funcionar aislado como imagen+sonido
- CTAs no genéricos ("pídelo ya" es débil — crea algo específico de marca, ej: "pedilo por WhatsApp")
- Indicaciones visuales concretas (no "plano bonito" — di qué lente, qué color, qué movimiento)
- Menciona envío contra entrega como tranquilizador ("llega a tu casa, pagas cuando lo tengas en la mano")
- Locaciones/acentos de Colombia si el guión lo pide

Directo al guión 1. Sin preámbulos.`;
}
