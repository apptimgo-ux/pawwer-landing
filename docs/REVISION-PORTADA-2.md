# Revisión local de PAWWER 2.0

Repositorio `apptimgo-ux/pawwer-landing`. La portada vive en `app/landing.tsx` y `app/portada.tsx`. Los recursos propios de esta versión están en `public/portada/`. Las fichas y la selección de periodo comparten el catálogo de `app/site-content.ts`. Revisar también [idioma](IDIOMA.md) y [SEO](SEO-LANDING.md).

## Comprobación previa a publicación

1. Compilar con `npm run build` y servir la compilación local en un puerto libre. Por ejemplo, `npm run start -- -H 127.0.0.1 -p 4185`. Para revisar en navegador bloquear la analítica, el píxel y los beacons al CRM en el entorno de pruebas.
2. Ejecutar `node scripts/portada-review.cjs 4185`. Valida el sitemap de 36 rutas, títulos, descripciones, canonicals, alternancias de idioma, FAQ, ofertas, muestras y redirecciones locales. Si se agregan rutas legítimas, actualizar el número esperado y revisar el enlazado.
3. Recorrer `/?lang=es` y `/en` en escritorio y móvil. Revisar la franja de Katie, la reproducción y la pausa de la galería. El perfume pertenece a Belleza. Gastronomía debe mostrar comida. UGC, Comerciales y Bienes raíces ocupan el centro. Confirmar autorización para difundir las piezas con marcas de terceros antes de publicarlas.
4. Entrar a los planes por el menú, cambiar entre mensual y anual, abrir una ficha y alternar el idioma. Los dos botones al CRM deben coincidir en `plan` y `periodo`. La oferta de Crecimiento en `/summit-inmobiliario/crecimiento` conserva su ruta independiente. Revisar las membresías en `/distribuidores`.
5. El registro y la captura del pago pertenecen a `crm.pawwerapp.com`. Validar allí por separado el diseño, los métodos habilitados y el total antes de cobrar. No combinar el descuento anual con meses sin intereses. Revisar las referencias antiguas al proveedor de pagos en los textos legales antes de sustituirlas.
