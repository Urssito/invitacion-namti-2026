# Invitación Namti 2026

Invitación desarrollada con React y Vite.

## Desarrollo con Dev Container

Requisitos: Docker en ejecución y VS Code con la extensión
[Dev Containers](https://marketplace.visualstudio.com/items?itemName=ms-vscode-remote.remote-containers).

1. Abrí este repositorio en VS Code.
2. Ejecutá **Dev Containers: Reopen in Container** desde la paleta de comandos.
3. Esperá a que se cree el contenedor con Node.js 22 y se instalen las dependencias
   automáticamente con `npm ci`.
4. En una terminal dentro del contenedor, ejecutá:

   ```sh
   npm run dev -- --host 0.0.0.0 --port 5173 --strictPort
   ```

5. Abrí [http://localhost:5173](http://localhost:5173). El puerto 5173 está
   configurado para reenviarse al equipo local.

La opción `--host 0.0.0.0` permite acceder a Vite desde fuera del contenedor.
Para generar la versión de producción, ejecutá `npm run build`.

## Confirmaciones de asistencia

Cada invitado responde desde su enlace personal. La página envía la respuesta a
Vercel Functions y la función escribe en una hoja privada de Google Sheets.
Desde `/admin` podés agregar invitados, copiar sus enlaces y consultar los
totales de aceptados, declinados y pendientes.

### 1. Prepará Google Sheets

1. Creá una hoja de cálculo con una pestaña llamada `Invitados`.
2. En la primera fila, pegá estos encabezados desde la celda `A1`.

   ```text
   Nombre	Código	Estado	Actualizado	Avatar
   ```

3. En [Google Cloud Console](https://console.cloud.google.com/), creá o elegí un
   proyecto y [habilitá Google Sheets API](https://console.cloud.google.com/apis/library/sheets.googleapis.com).
4. En **IAM y administración → Cuentas de servicio**, creá una cuenta de
   servicio. En la pestaña **Claves**, elegí **Agregar clave → Crear clave nueva → JSON**.
   Guardá el archivo fuera del repositorio.
5. En Google Sheets, compartí la hoja como **Editor** con el correo
   `client_email` que figura en ese JSON. En **Acceso general**, dejá **Restringido**.
6. Copiá el ID de la hoja de cálculo. Es la parte entre `/d/` y `/edit` en la URL,
   antes de cualquier parámetro como `gid`.

Si ya tenés una hoja con las primeras cuatro columnas, la primera confirmación con
avatar agrega el encabezado `Avatar` en `E1` cuando la columna `E` está vacía.
También podés escribir ese encabezado manualmente si la columna está disponible.

[Instrucciones de Google para crear una cuenta de servicio](https://developers.google.com/workspace/guides/create-credentials#service-account)

### 2. Configurá Vercel

Importá el repositorio como proyecto **Vite** y cargá las siguientes variables en
**Settings → Environment Variables** para **Production**. Guardá las credenciales
y secretos como variables secretas y apuntá cualquier entorno de pruebas a una
hoja diferente si vas a registrar respuestas de prueba.

| Variable | Valor |
| --- | --- |
| `GOOGLE_SHEETS_ID` | ID de la hoja de cálculo. |
| `GOOGLE_SERVICE_ACCOUNT_JSON` | Contenido completo del archivo JSON de la cuenta de servicio. |
| `GOOGLE_SHEETS_TAB` | Opcional. Nombre de la pestaña si elegiste uno distinto de `Invitados`. |
| `ADMIN_PASSWORD` | Contraseña privada para entrar en `/admin`, de al menos 16 caracteres. |
| `ADMIN_SESSION_SECRET` | Secreto independiente para firmar la sesión, de al menos 32 caracteres. |

Podés generar la contraseña y el secreto ejecutando `openssl rand -hex 32` dos
veces y usando un resultado distinto para cada variable. Cargá los valores en
Vercel con los nombres de la tabla, sin el prefijo `VITE_`. Hacé un nuevo
despliegue después de guardar las variables.

[Configuración de variables en Vercel](https://vercel.com/docs/environment-variables)

### 3. Probá el flujo

1. Abrí `https://<tu-dominio>/admin`, ingresá la contraseña y creá un invitado.
2. Copiá su enlace y abrilo en una ventana privada. Entrá en **Ver invitación**,
   tocá **Voy**, elegí un avatar y tocá **Confirmar asistencia**. También podés
   elegir **Confirmar sin avatar** o responder **No puedo ir**.
3. Comprobá que **La pandilla** muestre el primer nombre y el avatar de quien
   confirmó. Al cambiar la respuesta a **No puedo ir**, esa persona sale de la
   pandilla.
4. Volvé al panel, actualizá la lista y corroborá el estado. Podés abrir el mismo
   enlace para cambiar la respuesta. El código personal permite responder y
   cambiar la respuesta, así que compartilo solo con su destinatario.

Agregá los invitados desde el panel. Usá la pestaña `Invitados` para consultar
los datos y evitá mover, ordenar o borrar filas mientras se reciben respuestas.

Para probar también la API en local, configurá las variables en **Development**
y ejecutá `npx vercel dev` desde el proyecto vinculado. `npm run dev` levanta
solo la interfaz de Vite.

## Agregar imágenes al catálogo de avatares

1. Guardá las imágenes terminadas en `public/avatares/`.
2. En `shared/avatares.js`, agregá una entrada por imagen al catálogo con un
   `id` único, un `nombre` y el nombre exacto del `archivo`.

   ```js
   { id: 'zorro', nombre: 'Zorro', archivo: 'zorro.webp' }
   ```

3. Desplegá el cambio para que aparezcan las nuevas opciones.

Google Sheets guarda el `id` elegido. Conservá el identificador si actualizás
la imagen o el nombre de un avatar que alguien ya eligió.
