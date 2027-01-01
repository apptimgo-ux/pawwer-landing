# SEO de la landing PAWWER

## Revisión vigente

Ver [el candidato de enero de 2027](GEO-2027-01.md) para la canónica de /en identificada en Search Console, el catálogo vigente, los dos layouts estáticos y la comparación propuesta. Las cifras y la estructura a continuación corresponden al diagnóstico anterior.

## Alcance y evidencia histórica

Base local c315a473d0003d47577c23b258a2d210a92cad80 de apptimgo-ux/pawwer-landing. GitHub registró [despliegue Vercel exitoso](https://vercel.com/pawwer-landing/pawwer-landing/GqaWNo1BSAJXMYQuHfDyTewLktvT). La portada pública devolvió el título esperado y el archivo /novedades/pawwer-2-0/inicio-demo.jpg coincidió byte a byte. Verificar la asignación del dominio al SHA en el equipo de la landing antes de publicar. El equipo del CRM es independiente.

## Prioridad técnica

1. El dominio mezcla el CRM con www. Separar hosts al medir. El rastreo anterior a esta revisión encontró planes descubiertos y una discrepancia de canonical sin URL identificada. Inspeccionar la URL exacta, la elegida por Google y su HTML antes de decidir cualquier redirección. Las redirecciones de dominio y protocolo pueden ser correctas.
2. La portada genérica propone el idioma según [las reglas de entrada y sus riesgos de indexación](IDIOMA.md). El selector manual prevalece sobre la detección. Las parejas usan canonical propio, alternas es-MX/en y x-default español, con el mismo destino en sitemap. Omitimos la fecha artificial de cada compilación. La raíz HTML conserva es-MX en el layout estático, con idioma en el contenido principal inglés. Revisar idioma del encabezado y pie si se separan las plantillas por idioma.
3. El sitemap pasa de 26 a 36 rutas. Las diez nuevas se enlazan desde inicio, planes y entre sí. La vista del editor mantiene su política existente de robots. Las API y el editor quedan fuera del sitemap. La campaña Summit requiere decisión comercial sobre vigencia y destino. No modificar su indexación por omisión. Acceso, registro y checkout viven en otro host. Antes de excluir una URL comprobar sesión, parámetros, enlaces y finalidad. Robots no sustituye al control de acceso.
4. Los planes son software por suscripción. Se sustituyó Product por SoftwareApplication con Offer y editor identificado, sin envío, stock, reseñas ni políticas de mercancía. El precio mensual sale del catálogo y se puede leer incluso sin scripts. Google puede no habilitar el resultado enriquecido sin valoraciones reales. Validar la semántica y la elegibilidad por separado. El error de Merchant Listings solo podrá reevaluarse tras el rastreo.
5. Catálogo público observado en español e inglés con slugs content_creator, esencial, escala y empresarial. El archivo de configuración también contiene crecimiento. El catálogo del CRM comunicado por negocio es diferente. Conciliar nombres, planes vendibles y condiciones con el responsable comercial antes de publicar. No se modificaron importes, proveedores, checkout ni código del CRM. No anunciar SEO automático, cobertura de todas las redes, plazos de respuesta garantizados ni funciones de prueba como disponibles.
6. Auditar las afirmaciones heredadas del FAQ sobre canales incluidos y consumo de mensajes contra el contrato de cada plan. Los avisos y condiciones legales conservan su texto. Las capturas de la sección PAWWER 2.0 son demostraciones. Las cifras de anuncios son aritmética ilustrativa.

## Mapa editorial HUELLA y Ogilvy

Cada pieza debe partir de un problema real y una promesa comprobable. Abrir con la decisión del comprador, mostrar una prueba y cerrar con una acción. Evitar duplicar páginas cambiando la ciudad o el giro. La referencia para la redacción y los datos originales es la [guía de Google sobre IA](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide).

| Pregunta de compra | Ruta ES y equivalente EN | Evidencia y siguiente contenido |
|---|---|---|
| ¿Cómo dejar de perder el contexto de las consultas? | crm-con-ia / ai-crm | Tutorial para pymes con una visita inmobiliaria, asignación y cita. Comparar una hoja con el pipeline usando el mismo caso. |
| ¿Qué puede responder el agente? | automatizacion-whatsapp / whatsapp-automation | Grabar un traspaso a una persona para una renta de maquinaria y una reserva de restaurante. Explicar autorización y cargos. |
| ¿Qué campaña me trae citas? | analisis-anuncios / ad-analytics | Ejemplo de autos con igual gasto. Publicar plantilla de costo por cita, tasa de asistencia y cierre. |
| ¿Necesito CRM para producir un video? | crear-contenido-ia / ai-content-creation | Demostrar el diseño de un post y un video para servicios. Mostrar revisión de voz, nombres y marca. |
| ¿Cómo administrar varias marcas? | marketing-agencias / agency-marketing | Comparar tareas de agencia y equipo interno con un calendario y responsables. |

Después de validar la demanda, publicar una guía de SEO para convertir búsquedas en consultas medibles con una página de servicio, Search Console y seguimiento comercial. No vender una funcionalidad SEO sin evidencia. Priorizar una pieza al mes según impresiones y dudas de prospectos. Un caso real necesita permiso, periodo, inversión, muestra, fuente, limitaciones y responsable. Vincular tutorial, solución y plan en ambos sentidos. Retirar o corregir afirmaciones cuando cambien las condiciones.

## Medición y publicación

- Obtener autorización de publicación y verificar que el origen no avanzó. Revisar el catálogo y el diff. Compilar con Node 22 y ejecutar la prueba local de CLAUDE.md. Si falla, mantener la versión anterior. Tras publicar, comprobar HTTP 200, recursos, canonicals y cambio manual de idioma en el dominio real. Si hay regresión, restaurar la versión de la landing previamente aprobada.
- Solo tras autorización posterior, verificar el sitemap en Search Console e inspeccionar las páginas prioritarias. Solicitar indexación selectiva de inicio, CRM, WhatsApp y planes válidos. Revisar redirecciones, canonical elegido y cobertura a 7, 14 y 28 días. No hay un plazo ni posición garantizados.
- Comparar los últimos 28 días completos con los 28 anteriores. Separar www, CRM, idiomas, países y dispositivos. Anotar cambios de promoción. Para Web texto medir clics, impresiones, CTR y posición. Segmentar consultas visibles de marca con (?i)(pawwer|pawer|pawaer|pawwr|pauwer) y revisar variantes manualmente. Informar las consultas no visibles como limitación. No sumar páginas para reconstruir la propiedad.
- Para IA usar [Search Analytics](https://developers.google.com/search/blog/2026/12/search-console-api-ai-platforms) con type web, scope generativeAi y dimensiones page o date. Informar clics, impresiones y CTR por separado. Sin posición ni palabras individuales. No sumar IA al tráfico web como visitas netas nuevas.
- Embudo propuesto para analítica con consentimiento. Sesión orgánica de entrada → clic en plan → alta verificada → activación. Para ventas asistidas medir lead único → cita → cliente. Definir activación como primer uso de la función contratada. Dividir cada volumen entre el paso previo de la misma cohorte. Distinguir tasas sin denominador y registrar cobertura de consentimiento. Validar medición entre dominios y deduplicación antes de atribuir ventas. No agregar datos personales a URLs. Este cambio no añade eventos ni etiquetas.
- Si hay impresiones sin clics, revisar intención y título. Si hay visitas sin avance a planes, comprobar claridad del ejemplo y pertinencia del enlace. Si hay altas sin activación, auditar incorporación. Sin datos de campo de Core Web Vitals, medir en laboratorio antes de inferir rendimiento real.

Referencias adicionales de Google [software](https://developers.google.com/search/docs/appearance/structured-data/software-app) e [idiomas](https://developers.google.com/search/docs/specialty/international/localized-versions).
