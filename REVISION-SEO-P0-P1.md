# Landing PAWWER · Revisión previa

Base apptimgo-ux/pawwer-landing en 76f2e29. Solo frontend de la web pública. No se han cambiado precios, enlaces de contratación, configuración de producción ni datos de clientes.

## Oferta y mensajes

Referencia de lectura del CRM en 99f3976b, src/lib/planes.config.js. Los cinco identificadores están disponibles en esa referencia. La portada presenta cuatro de ellos y conserva Crecimiento como oferta distinta de Escala. Comprobar otra vez al publicar si cambió el catálogo.

| Página ES y EN | ID del CRM | USD al mes | USD al año regular | Usuarios, canales y créditos al mes según CRM |
|---|---|---:|---:|---|
| Content Creator | content_creator | 49 | 499.80 | 1 / 3 / 750 |
| Esencial | starter | 99 | 1,009.80 | 3 / 2 / 150 |
| Crecimiento (oferta separada) | growth | 199 | 2,029.80 | 10 / 4 / 1,000 |
| Escala | pro | 349 | 3,559.80 | 25 / 8 / 1,500 |
| Empresarial | enterprise | 1,999 | 20,389.80 | 50 / 9 / 5,000 |

El importe anual regular de settings equivale a 12 mensualidades con 15 % de descuento, antes de impuestos. Revisar pago único, renovación automática y exclusión de MSI. Las campañas estacionales tienen sus propias condiciones. La revisión no valida el cobro final de proveedores ni sustituye aprobación comercial o legal. Comprobar vigencia del programa de distribuidores antes de publicar el enlace.

## Verificación de revisión

- Compilación de producción Next 15.5.25 con 45 páginas generadas. Revisar las 36 rutas del sitemap mediante GET sin JS. Comprobar canonical, H1 único, retorno de idiomas y recorrido desde la portada. Se alcanzaron las 36. Los fragmentos de la cabecera del Summit apuntan ahora a secciones existentes en la portada.
- Probar la selección mensual y anual en ambos idiomas para cada plan. Los 16 enlaces del detalle conservaron el SKU y el periodo. Sin alta ni pago.
- Probar con analítica rechazada, aceptada y revocada. El evento select_plan se emite una vez por clic permitido en precio o CTA, con plan_id (slug público), period, locale y placement. Mantener ir_a_la_app como salida. No contabilizar ninguno como alta. Normalizar el slug al ID de esta tabla al cruzar informes. La confirmación real sign_up y purchase requiere eventos deduplicados del CRM y conciliación en entorno autorizado.
- En móvil simulado local, Lighthouse midió 1,422,153 bytes, LCP 2 s, rendimiento 97 y accesibilidad 100. La revisión usa X-Robots-Tag noindex solo en el servidor local, fuera del repositorio. El diagnóstico SEO local refleja esa restricción. La prueba en cinco contextos de Chrome a 390 px transfirió 1,464,622 bytes de recursos por apertura, cero MP4 antes de interacción. Repetir en el dominio final antes de atribuir una mejora real de campo.
- Probar reproducción del fondo, pausa, galería y cambio de estilo. En la calculadora cambiar cuatro citas por cero y luego por diez. Debe evitar división entre cero y mostrar MXN 200 al introducir diez con gasto de 2,000. El ejemplo de WhatsApp es ilustrativo y no inicia conversaciones.

## Pendiente tras autorización

Confirmar catálogo con Producto y condiciones con Legal. Repetir en staging sin datos de clientes. Revisar robots y cabeceras públicas antes de publicar. Solo después, contrastar el sitemap en Search Console y Bing, verificar páginas descubiertas y canónicas, revisar el aviso histórico de Merchant y comparar 28 días con los 28 anteriores. Separar www y CRM, búsquedas de marca y resto, y visibilidad en IA. El estado de indexación real no se infiere de la prueba local.
