# Idioma de la landing PAWWER

## Reglas para el visitante

| Llegada | Resultado |
| --- | --- |
| Portada genérica desde México, aunque el navegador prefiera inglés | Español en `/` |
| Portada genérica desde otro país válido, incluso España o Colombia | Inglés en `/en` mediante un solo 307 temporal |
| País desconocido | Se respeta el idioma disponible con mayor peso en `Accept-Language`. Si solo se declara otro idioma, se ofrece inglés. Sin datos utilizables, español. |
| Selección de ES o EN | El selector guarda `locale=manual-es` o `locale=manual-en` durante un año en ese host. La elección prevalece sobre el país y el navegador. Los valores antiguos `es` y `en` se ignoran porque se escribían por ruta. |
| Enlace explícito de campaña | `/?lang=es` abre la portada española y `/en` la inglesa desde cualquier país. `/?lang=en` también lleva a inglés. Estas visitas no reemplazan el idioma elegido. |
| Navegación interna | Se respetan los enlaces a la portada española y sus secciones, incluidos `/#planes` y `/#contacto`, y los enlaces ingleses a `/en`. Las demás rutas continúan en su idioma. |

La detección usa [el código de país de Vercel](https://vercel.com/docs/headers/request-headers#x-vercel-ip-country). Una VPN puede cambiar ese dato. El selector permite corregirlo. No se solicita ubicación al dispositivo ni se consulta un servicio de geolocalización. La cookie solo se escribe al usar el selector con JavaScript. Con cookies bloqueadas no se puede recordar la elección entre visitas. El idioma automático se vuelve a evaluar en las entradas genéricas.

La respuesta de la raíz usa `private, no-store` para evitar que la decisión de un visitante pase a otro. El resto de las páginas y recursos conserva su política de caché. La redirección mantiene los parámetros de la campaña. El fragmento lo conserva el navegador. El selector también mantiene la consulta y la sección, eliminando cualquier instrucción anterior de idioma.

## SEO y reversión

[Google Search Central](https://developers.google.com/search/docs/specialty/international/managing-multi-regional-sites) recomienda evitar redirecciones automáticas entre idiomas. El 307 responde a la preferencia comercial de PAWWER. Un rastreo de la portada desde fuera de México puede seguirlo y consolidar señales en la versión inglesa. Las parejas de URLs conservan sus canónicos, alternas y sitemap. No hay excepciones por agente de usuario. El acceso español explícito conserva el canónico de `/`.

Tras autorización y despliegue, verificar la caché de Vercel desde México y otro país y comparar en Search Console la URL seleccionada por Google para ambas portadas. Revisar cobertura e impresiones por país a los 7, 14 y 28 días. Si la portada española pierde cobertura, desactivar la detección por país y navegador y proponer el idioma mediante un aviso opcional. No modificar los canónicos de las páginas de producto para compensar.

## Verificación del candidato sobre `02c1699`

- Compilación con Node 22.24.0 y Next 15.5.25, 45 páginas generadas. Los 20 casos HTTP pasaron.
- Chrome aislado, ocho combinaciones de país e idioma. México con navegador en inglés abrió español. Estados Unidos con navegador en español y cookie antigua abrió inglés. Canadá, España, Colombia y Brasil abrieron inglés. Sin país, se comprobaron ambos idiomas del navegador.
- El selector se mantuvo en escritorio y móvil tras volver a entrar. Las URLs explícitas siguieron accesibles. Se comprobaron la campaña, los parámetros repetidos, el periodo y el fragmento. Cada visita inicial generó un único evento de llegada en el interceptor local.
- Con rechazo de opcionales no se intentaron cargar GA4 ni Meta. Con aceptación se comprobaron las solicitudes interceptadas, las colas de eventos y el destino del enlace al CRM sin navegar a él. El identificador publicitario se incluyó únicamente con consentimiento.
- Las 36 URLs del sitemap pasaron la revisión local de HTML, alternas y canónicos. La prueba visual de escritorio y móvil no reportó errores. Queda pendiente verificar Vercel y el rastreo real tras la aprobación de publicación.

## Repetir las pruebas

Usar Node 22, `npm ci`, `npm run build`, Playwright disponible en el entorno de pruebas y Chrome instalado. Sin archivos de credenciales.

1. Ejecutar `node scripts/idioma-review.cjs`. Levanta y cierra una copia local en un puerto temporal. Simula países antes de cargar cada página y captura localmente las solicitudes de medición. Un proxy sin servicio y el bloqueo DNS evitan salidas a los proveedores. No se envían datos ni conversiones reales.
2. Ejecutar `npm run start -- -H 127.0.0.1 -p 3129` y, en otra consola, `node scripts/seo-review.cjs`. La prueba fija México para recorrer el sitemap sin redireccionar la portada española. Las capturas se guardan en `.next/`.
3. Para revisar manualmente la versión compilada en ese puerto usar `http://localhost:3129/` en un navegador de pruebas con tráfico externo bloqueado. Next normaliza la IP local a localhost en las redirecciones y el navegador guarda las cookies por host. La prueba de idiomas usa un host .test local para mantener un único origen.
