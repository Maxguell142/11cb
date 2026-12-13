# Perfiles compartidos en Vercel

1. En Supabase, ejecutá [`schema.sql`](./schema.sql) desde el SQL Editor.
2. En Supabase, abrí **Project Settings → API Keys** y copiá una **Secret key** (no la Publishable key).
3. En Vercel, abrí el proyecto `11cb` y agregá estas variables en **Settings → Environment Variables**:
   - `SUPABASE_URL`: Project URL de Supabase.
   - `SUPABASE_SECRET_KEY`: Secret key de Supabase. Es secreta y debe quedar solo en el servidor.
4. Aplicá las variables a Production y Preview y volvé a desplegar.

La app conserva el modo local hasta que detecta ambas variables. Al conectarse, copia a Supabase los perfiles locales que todavía no existan y usa la base compartida para las siguientes sesiones.
El servidor también acepta `SUPABASE_SERVICE_ROLE_KEY` para instalaciones existentes que todavía usan una clave legacy.

El acceso elegido es solo por nombre, sin contraseña ni PIN. Cualquier persona que conozca o adivine un nombre puede abrir, modificar o borrar ese perfil.
