---
title: Prepara el Hub y el proyecto
summary: Actualiza Yotsuba Shader Hub, crea el proyecto y descarga los modelos.
order: 1
---

Necesitas dos cosas: el programa donde vas a ver los shaders y un proyecto con los archivos.

## Paso 1: actualiza Yotsuba Shader Hub

El Shader Viewer es una función nueva de Yotsuba Shader Hub, así que **necesitas la última versión**. Si ya tienes el Hub instalado, ábrelo y pulsa **Update** en la barra lateral. Si ese botón no aparece, ya estás al día.

También puedes instalar la última versión a mano. Descarga el archivo de tu sistema y ábrelo:

| Sistema | Archivo |
| --- | --- |
| Windows (la mayoría de los equipos) | [Yotsuba-Shader-Hub-win-x64.exe](https://github.com/KMemphis/Yotsuba-Shader-Hub/releases/latest/download/Yotsuba-Shader-Hub-win-x64.exe) |
| Windows con procesador ARM | [Yotsuba-Shader-Hub-win-arm64.exe](https://github.com/KMemphis/Yotsuba-Shader-Hub/releases/latest/download/Yotsuba-Shader-Hub-win-arm64.exe) |
| macOS con Apple Silicon | [Yotsuba-Shader-Hub-osx-arm64.pkg](https://github.com/KMemphis/Yotsuba-Shader-Hub/releases/latest/download/Yotsuba-Shader-Hub-osx-arm64.pkg) |
| macOS con Intel | [Yotsuba-Shader-Hub-osx-x64.pkg](https://github.com/KMemphis/Yotsuba-Shader-Hub/releases/latest/download/Yotsuba-Shader-Hub-osx-x64.pkg) |
| Linux x64 | [Yotsuba-Shader-Hub-linux-x64.AppImage](https://github.com/KMemphis/Yotsuba-Shader-Hub/releases/latest/download/Yotsuba-Shader-Hub-linux-x64.AppImage) |
| Linux ARM | [Yotsuba-Shader-Hub-linux-arm64.AppImage](https://github.com/KMemphis/Yotsuba-Shader-Hub/releases/latest/download/Yotsuba-Shader-Hub-linux-arm64.AppImage) |

Esos enlaces descargan siempre la versión más reciente. En [la página de la última versión](https://github.com/KMemphis/Yotsuba-Shader-Hub/releases/latest) están todos los archivos y la lista de cambios.

El Hub ya trae el compilador de Yotsuba Shader, así que no tienes que instalarlo aparte. Lo único que necesitas además es el SDK de .NET, el mismo que usaste en [Get Started](../get-started/setup.md).

## Paso 2: crea el proyecto

```bash
dotnet new classlib -f net8.0 -n ShadersAvanzados
```

```bash
cd ShadersAvanzados
```

```bash
dotnet add package YotsubaShader.GlslSyntax
```

```bash
dotnet add package YotsubaShader.IDE.Analyzer
```

El primer paquete permite escribir shaders en C# con el estilo de ⟦GLSL⟧. El segundo avisa de los errores mientras escribes. Borra `Class1.cs`, porque no lo vas a usar.

## Paso 3: descarga los modelos

| Modelo | Cómo es | Descarga |
| --- | --- | --- |
| Dragón | Llamativo, con muchos detalles | [dragon.glb](/assets/advanced/models/dragon.glb) |
| Espada | De hierro, vieja y sencilla | [sword.glb](/assets/advanced/models/sword.glb) |
| Vasija | De barro, sin adornos | [jar.glb](/assets/advanced/models/jar.glb) |

Un archivo `.glb` guarda la forma del modelo y también sus texturas. Los tres modelos se generaron con [Tripo](https://www.tripo3d.ai). Si prefieres usar un modelo tuyo, el Shader Viewer abre archivos GLB, glTF y OBJ, y los shaders de este tutorial no dependen de un modelo concreto.

## Paso 4: abre el proyecto en el Shader Viewer

1. Abre Yotsuba Shader Hub y entra en **Shader Viewer**.
2. Pulsa **Open project** y elige `ShadersAvanzados.csproj`.

![Abrir el Shader Viewer y elegir el proyecto](../../assets/advanced/es/see-open.mp4)

> En los vídeos de este tutorial, el recuadro rosa marca dónde pulsar. Cuando se mueve un valor, ese control aparece ampliado debajo de la imagen.

La lista de shaders está vacía, porque todavía no has escrito ninguno. En el capítulo siguiente aparecerá el primero.

Deja el Hub abierto. Cada vez que guardes un archivo `.cs`, el Shader Viewer vuelve a compilar y la imagen cambia sola.
