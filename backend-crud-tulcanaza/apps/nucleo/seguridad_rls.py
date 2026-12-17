"""Seguridad a nivel de fila (RLS) en Supabase."""
from django.db import connections


def activar_rls_en_todas_las_tablas(sender, using="default", **kwargs):
    """Activa RLS en todas las tablas del esquema público después de cada migrate."""
    conexion = connections[using]
    if conexion.vendor != "postgresql":
        return

    with conexion.cursor() as cursor:
        for tabla in conexion.introspection.table_names(cursor):
            cursor.execute(
                f"ALTER TABLE {conexion.ops.quote_name(tabla)} ENABLE ROW LEVEL SECURITY"
            )
