# Revisión local de SEO de PAWWER

La landing está en apptimgo-ux/pawwer-landing. La rama revision/seo-pawwer es una copia local para revisión. No publicar, modificar el CRM, cambiar precios o checkout, solicitar indexación ni vincular servicios sin autorización. No incorporar datos privados de Search Console en archivos públicos.

Leer [auditoría y plan de publicación](docs/SEO-LANDING.md). Resolver primero la diferencia de catálogo documentada con negocio. Usar content/es.json y content/en.json para metadatos de inicio, app/solutions.ts para cada pareja, app/solution-view.tsx para plantillas y enlaces, app/seo.ts para JSON-LD y app/sitemap.ts para el catálogo de rutas. Mantener slug estable, textos útiles y ejemplos identificados. No crear páginas por permutaciones de palabras.

## Validación local

Usar Node 22 y el lockfile existente. Ejecutar npm ci y npm run build. En Windows, si las fuentes requieren el almacén de certificados del sistema, iniciar Node con --use-system-ca. Ejecutar npm run start -- -H 127.0.0.1 -p 3129 y desde otra consola node scripts/seo-review.cjs. Playwright debe estar disponible mediante NODE_PATH o en el entorno de pruebas, con Chrome instalado. La prueba bloquea servicios externos del navegador, no envía formularios y escribe las capturas en `.next/`. Para verificar la portada por país y las elecciones manuales, ejecutar también `node scripts/idioma-review.cjs` según [la guía de idiomas](docs/IDIOMA.md). Ajustar la expectativa de 36 URL solo si se aprueban nuevas rutas.

Verificar la portada con idioma inglés, la versión /en, soluciones, el enlace a planes y el selector de idioma a 390 y 1440 px. Confirmar que la página pública y la copia comparten versión antes de proponer una publicación. No guardar tokens, archivos .env ni datos de clientes en la copia.
