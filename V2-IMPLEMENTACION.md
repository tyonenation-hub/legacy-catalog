# LEGACY Store V2 (rama de revisión)

No desplegar a producción hasta comprobar la migración y el panel en un entorno de prueba.
- Catálogo: Streetwear en 4 colores oficiales; Anime exclusivamente en negro. Los registros antiguos de otros colores no se eliminan. Incluye búsqueda, novedades, selección de talla, carrito y pedido WhatsApp.
- Precio propuesto: docenas a 288, grupos de 4 a 100, unidades restantes a 30 soles. Revisar regla comercial antes de publicar.
- Administración: carpetas virtuales por colección/color, selección múltiple, papelera recuperable sin borrado de archivos, nombres/códigos, etiqueta NUEVO automática 14 días o manual.
- Nuevas fotos: versión WebP de máximo 1400 px + miniatura 480 px. Acción Optimizar fotos para modelos existentes; conserva los originales en Storage.
- El respaldo local del catálogo es por dispositivo, no un respaldo remoto ni sustituto de exportar la base.
- Antes de publicar: respaldo de Supabase; ejecutar supabase/migracion_v2.sql una vez (no borra registros); revisar usuarios y preparar supabase/seguridad_v2.sql reemplazando UUID por el real. Revisar otras políticas activas de la base, que no se conocen desde este repositorio. No ejecutar seguridad con UUID de ejemplo.
- Verificar VITE_WHATSAPP_NUMBER y las variables existentes de Supabase.
- Pruebas manuales: Android, precios 1/4/12/13/24, envío WhatsApp, subir fotos, papelera y restauración, novedad manual, red sin conexión y recuperación. No se puede confirmar latencia sin datos reales.
- Pendiente: carga masiva de pares, purga automática de papelera, exportación remota, analítica, optimización masiva y prueba integrada en Supabase.
