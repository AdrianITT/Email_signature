# Signature Studio

Aplicacion de escritorio multiplataforma para crear, guardar, previsualizar y exportar firmas de correo con Tauri 2, React, TypeScript, Vite y npm.

## Funciones principales

- Edicion visual de firmas con preview en vivo
- Perfiles locales con guardado, duplicado, importacion y exportacion JSON
- Exportacion a HTML limpio y PNG
- Copia de HTML al portapapeles
- Intento de copia de imagen al portapapeles cuando el WebView lo soporta
- Ayuda rapida para uso en Gmail y Outlook

## Requisitos generales

- Node.js 20 o superior
- npm
- Rust estable
- Tauri 2 y sus dependencias nativas por sistema operativo

## Requisitos por sistema operativo

### Windows

- Toolchain `stable-x86_64-pc-windows-msvc`
- Microsoft C++ Build Tools o Visual Studio con herramientas C++
- Microsoft Edge WebView2 Runtime

### macOS

- Xcode Command Line Tools
- Toolchain Rust para macOS

### Linux

- `build-essential`
- `webkit2gtk`
- `libgtk-3-dev`
- `libayatana-appindicator3-dev` o equivalente segun la distro
- `librsvg2-dev`
- Toolchain Rust para Linux

## Instalacion

```powershell
npm install
```

## Desarrollo

```powershell
npm run tauri dev
```

Esto levanta Vite y abre la app de escritorio en modo desarrollo.

## Build local

```powershell
npm run tauri build
```

La compilacion final debe hacerse en el sistema operativo objetivo.

### Build en Windows

```powershell
npm install
npm run tauri build
```

Salida esperada: instaladores y artefactos Windows dentro de `src-tauri/target/release/bundle/`.

### Build en macOS

```bash
npm install
npm run tauri build
```

Salida esperada: `.app`, `.dmg` u otros artefactos macOS dentro de `src-tauri/target/release/bundle/`.

### Build en Linux

```bash
npm install
npm run tauri build
```

Salida esperada: `AppImage`, `deb`, `rpm` u otros artefactos Linux dentro de `src-tauri/target/release/bundle/`, segun dependencias disponibles.

## Exportacion y portapapeles

- `Exportar HTML`: genera un archivo `.html` limpio y listo para usar
- `Exportar PNG`: descarga una imagen `.png` de la preview
- `Copiar HTML`: intenta copiar HTML al portapapeles
- `Copiar imagen`: intenta copiar la preview como imagen PNG al portapapeles

Si el WebView no soporta portapapeles de imagen, la app muestra un mensaje claro y recomienda usar `Exportar PNG`.

## Pruebas manuales recomendadas

1. Ejecuta `npm run tauri dev`.
2. Crea o selecciona un perfil y modifica nombre, puesto, empresa, razon social, telefono, celular, sitio web, direccion, logo y colores corporativos.
3. Confirma que la preview cambia en vivo despues de editar cada campo.
4. Usa `Guardar`, cierra la app y vuelve a abrirla para validar que el ultimo perfil usado sigue disponible.
5. Usa `Exportar HTML` y abre el archivo para comprobar que se renderiza sin depender de la app.
6. Usa `Exportar PNG` y comprueba que el archivo se abre correctamente como imagen.
7. Usa `Copiar HTML` y pegalo en un editor o cliente compatible.
8. Usa `Copiar imagen` y pegala en una aplicacion compatible. Si falla, verifica que la app muestre el mensaje de fallback.
9. Exporta perfiles a JSON, importa el archivo y confirma que vuelven a aparecer en la lista.
10. Abre `Ayuda` y revisa que las instrucciones de Gmail, Outlook, HTML y PNG sean claras.

## Iconos y bundle

- Nombre de producto: `Signature Studio`
- Configuracion principal de bundle: [`src-tauri/tauri.conf.json`](D:\Usuarios\Adrian\Proyecto\Firma\src-tauri\tauri.conf.json)
- Icono fuente: [`src-tauri/app-icon.svg`](D:\Usuarios\Adrian\Proyecto\Firma\src-tauri\app-icon.svg)
- Iconos generados: [`src-tauri/icons`](D:\Usuarios\Adrian\Proyecto\Firma\src-tauri\icons)

## Checklist de release

- `npm install` sin errores
- `npm run tauri dev` sin errores
- `npm run tauri build` sin errores en la plataforma objetivo
- Nombre del producto y ventana como `Signature Studio`
- Iconos actualizados en el bundle
- README actualizado
- Ayuda visible en la app
- Perfiles locales funcionando
- Exportacion HTML y PNG funcionando
- Portapapeles HTML funcionando
- Mensajes claros cuando copiar imagen no sea compatible

## Estructura principal

- `src/`: frontend React
- `src/components/`: componentes de interfaz
- `src/templates/`: plantillas de firma
- `src/types/`: tipos compartidos
- `src/utils/`: utilidades de dominio y exportacion
- `src/persistence/`: persistencia local
- `src-tauri/`: backend y configuracion de Tauri

## Notas

- El proyecto se creo con el flujo oficial de `create-tauri-app`.
- La compilacion cruzada no se asume por defecto: lo normal es compilar cada instalador desde su propio sistema operativo.
