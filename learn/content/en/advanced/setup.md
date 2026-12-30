---
title: Prepare the Hub and the project
summary: Update Yotsuba Shader Hub, create the project and download the models.
order: 1
---

You need two things: the program where you will see the shaders and a project with the files.

## Step 1: update Yotsuba Shader Hub

The Shader Viewer is a new feature of Yotsuba Shader Hub, so **you need the latest version**. If you already have the Hub, open it and press **Update** in the sidebar. If that button is not there, you are up to date.

You can also install the latest version by hand. Download the file for your system and open it:

| System | File |
| --- | --- |
| Windows (most computers) | [Yotsuba-Shader-Hub-win-x64.exe](https://github.com/KMemphis/Yotsuba-Shader-Hub/releases/latest/download/Yotsuba-Shader-Hub-win-x64.exe) |
| Windows with an ARM processor | [Yotsuba-Shader-Hub-win-arm64.exe](https://github.com/KMemphis/Yotsuba-Shader-Hub/releases/latest/download/Yotsuba-Shader-Hub-win-arm64.exe) |
| macOS with Apple Silicon | [Yotsuba-Shader-Hub-osx-arm64.pkg](https://github.com/KMemphis/Yotsuba-Shader-Hub/releases/latest/download/Yotsuba-Shader-Hub-osx-arm64.pkg) |
| macOS with Intel | [Yotsuba-Shader-Hub-osx-x64.pkg](https://github.com/KMemphis/Yotsuba-Shader-Hub/releases/latest/download/Yotsuba-Shader-Hub-osx-x64.pkg) |
| Linux x64 | [Yotsuba-Shader-Hub-linux-x64.AppImage](https://github.com/KMemphis/Yotsuba-Shader-Hub/releases/latest/download/Yotsuba-Shader-Hub-linux-x64.AppImage) |
| Linux ARM | [Yotsuba-Shader-Hub-linux-arm64.AppImage](https://github.com/KMemphis/Yotsuba-Shader-Hub/releases/latest/download/Yotsuba-Shader-Hub-linux-arm64.AppImage) |

Those links always download the most recent version. [The page of the latest version](https://github.com/KMemphis/Yotsuba-Shader-Hub/releases/latest) has all the files and the list of changes.

The Hub already includes the Yotsuba Shader compiler, so you do not have to install it separately. The only other thing you need is the .NET SDK, the same one you used in [Get Started](../get-started/setup.md).

## Step 2: create the project

```bash
dotnet new classlib -f net8.0 -n AdvancedShaders
```

```bash
cd AdvancedShaders
```

```bash
dotnet add package YotsubaShader.GlslSyntax
```

```bash
dotnet add package YotsubaShader.IDE.Analyzer
```

The first package lets you write shaders in C# with the ⟦GLSL⟧ style. The second one reports mistakes while you write. Delete `Class1.cs`, because you will not use it.

## Step 3: download the models

| Model | What it is like | Download |
| --- | --- | --- |
| Dragon | Striking, with many details | [dragon.glb](/assets/advanced/models/dragon.glb) |
| Sword | Made of iron, old and plain | [sword.glb](/assets/advanced/models/sword.glb) |
| Jar | Made of clay, without ornaments | [jar.glb](/assets/advanced/models/jar.glb) |

A `.glb` file keeps the shape of the model and also its textures. The three models were generated with [Tripo](https://www.tripo3d.ai). If you prefer a model of your own, the Shader Viewer opens GLB, glTF and OBJ files, and the shaders of this tutorial do not depend on a specific model.

## Step 4: open the project in the Shader Viewer

1. Open Yotsuba Shader Hub and go to **Shader Viewer**.
2. Press **Open project** and choose `AdvancedShaders.csproj`.

![Open the Shader Viewer and choose the project](../../assets/advanced/en/see-open.mp4)

> In the videos of this tutorial, the pink outline shows where to press. When a value moves, that control appears enlarged below the image.

The list of shaders is empty, because you have not written any yet. The first one will appear in the next chapter.

Leave the Hub open. Every time you save a `.cs` file, the Shader Viewer compiles again and the image changes by itself.
