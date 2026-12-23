---
title: Quick setup
summary: Install the compiler, create a shader project and compile a test shader. No game engine needed.
order: 0
---

This guide takes you from an empty folder to a compiled shader. It does not depend on any game engine: at the end you choose the tutorial for yours.

## 1. What you need

- **The .NET 10 SDK or newer.** Run `dotnet --version` in a terminal. If the number is lower than 10, download a newer one from [dotnet.microsoft.com](https://dotnet.microsoft.com/download).
- **A code editor.** Rider, Visual Studio or Visual Studio Code.

## 2. Install the compiler

The compiler is a command line program called `yotsuba`. Install it with .NET:

```bash
dotnet tool install --global YotsubaShader.Compiler.CLI
```

Check that the terminal finds it:

```bash
yotsuba --version
```

If the terminal says it cannot find `yotsuba`, close it and open a new one.

> [!TIP]
> You can also install it with the Yotsuba Shader Hub, an application with an installer for macOS, Windows and Linux. Download it from the [latest release](https://github.com/KMemphis/YotsubaShader/releases/latest).

## 3. Create the project

Shaders are written in an ordinary C# class library:

```bash
mkdir QuickSetup
```

```bash
cd QuickSetup
```

```bash
dotnet new classlib -n MyShaders -f net8.0
```

The template creates a `Class1.cs` file that you do not need: delete it. Then add the two packages:

```bash
dotnet add MyShaders package YotsubaShader.GlslSyntax
```

```bash
dotnet add MyShaders package YotsubaShader.IDE.Analyzer
```

| Package | What it does |
| --- | --- |
| `YotsubaShader.GlslSyntax` | The types and attributes you write the shader with: `vec4`, `[location]`, `[gl_Position]`. |
| `YotsubaShader.IDE.Analyzer` | Shows shader errors in your editor and in `dotnet build`. |

This guide uses the GLSL style. There are also HLSL, Metal, Vulkan and WGSL styles, explained in [Other writing styles](../get-started/how-it-works.md).

## 4. Write a test shader

Create the file `MyShaders/Gradient.cs`:

```csharp title="MyShaders/Gradient.cs"
using YotsubaShader.Compiler.Metadata;
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;

namespace MyShaders;

public struct Vertex
{
    [location(0)] public vec2 Position;
    [location(1)] public vec2 Uv;
}

public struct VertexOutput
{
    [gl_Position] public vec4 Position;
    [location(0)] public vec2 Uv;
}

public struct FragmentInput
{
    [location(0)] public vec2 Uv;
}

[ShaderTargets(Target.Vulkan_13 | Target.OpenGL_33 | Target.DirectX_11 | Target.Metal_2 | Target.WebGpu)]
public class Gradient
{
    [ShaderStage(Stage.Vertex)]
    public VertexOutput VertexShader(Vertex input)
    {
        VertexOutput output;
        output.Position = new vec4(input.Position.X, input.Position.Y, 0f, 1f);
        output.Uv = input.Uv;
        return output;
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 FragmentShader(FragmentInput input)
    {
        return new vec4(input.Uv.X, input.Uv.Y, 0.5f, 1f);
    }
}
```

The shader has two methods, each marked with `[ShaderStage]`:

- `VertexShader` runs once per vertex. It returns the position of the vertex and passes on its `Uv` coordinates.
- `FragmentShader` runs once per pixel. It returns the color: red grows with `Uv.X`, green grows with `Uv.Y`, and blue is always `0.5`.

[How a shader is built](../get-started/how-a-shader-is-built.md) explains each part in detail.

## 5. Compile to files with compile

`compile` writes one or more files per shader. Use it when the program that loads the shaders is not written in C#, or when you want to read the result.

From the `QuickSetup` folder:

```bash
yotsuba compile MyShaders/MyShaders.csproj --target spirv --target glsl --target hlsl --target msl --target wgsl --output out
```

The `--output` folder is counted from the folder of the `.csproj`:

```text
MyShaders/out/MyShaders/
├── Gradient.Fragment.glsl
├── Gradient.Fragment.hlsl
├── Gradient.Fragment.msl
├── Gradient.Vertex.glsl
├── Gradient.Vertex.hlsl
├── Gradient.Vertex.msl
├── Gradient.spv
└── Gradient.wgsl
```

SPIR-V and WGSL put both stages in one file. GLSL, HLSL and Metal write one file per stage.

## 6. Compile into your program with add

`add` writes the result into a C# file, `YotsubaShader.g.cs`, inside the shader project. Each shader class gets methods that return the compiled shader.

```bash
yotsuba add MyShaders/MyShaders.csproj --target spirv
```

To try it, create a console program that references the library:

```bash
dotnet new console -n TryIt -f net8.0
```

```bash
dotnet add TryIt reference MyShaders/MyShaders.csproj
```

Replace the contents of `TryIt/Program.cs`:

```csharp title="TryIt/Program.cs"
using YotsubaShader;
using YotsubaShader.Language;

var gradient = new MyShaders.Gradient();

byte[] spirv = gradient.ToSpirV();
Console.WriteLine($"SPIR-V: {spirv.Length} bytes");
Console.WriteLine(gradient.ToGlsl(Stage.Fragment));
```

```bash
dotnet run --project TryIt
```

The terminal prints the size of the SPIR-V and then the GLSL of the fragment shader, which starts with `#version 450`.

| Method | Returns | For |
| --- | --- | --- |
| `ToSpirV()` | `byte[]` | Vulkan |
| `ToGlsl(Stage)` | `string` | OpenGL |
| `ToGlslEs(Stage)` | `string` | OpenGL ES and WebGL |
| `ToHlsl(Stage)` | `string` | DirectX |
| `ToMSL(Stage)` | `string` | Metal |
| `ToWgsl()` | `string` | WebGPU. Only with `--target wgsl`. |

Run `add` again every time you change a shader. [The add command](../reference/add.md#run-it-on-every-build) shows how to run it automatically on each build.

## 7. Shader targets

`--target` chooses the format to generate. You can repeat it.

| `--target` | Generates |
| --- | --- |
| `spirv` | SPIR-V, for Vulkan |
| `glsl` | GLSL, for OpenGL |
| `gles` | GLSL ES, for mobile and web |
| `hlsl` | HLSL, for DirectX |
| `msl` | Metal Shading Language |
| `wgsl` | WGSL, for WebGPU |
| `cpp` | C++ |
| `monogame`, `kni`, `fna`, `godot`, `unity`, `cuda` | The format of that engine or platform. Each one is a plugin that `yotsuba` downloads the first time you ask for it. |

To choose the language version, write it after a colon: `--target glsl:330` or `--target spirv:1.3`. The full list is in [the compile command](../reference/compile.md#language-versions).

## 8. Validations

`--target` decides what is generated. `[ShaderTargets]`, the line above the `Gradient` class, decides what is checked: you list the graphics APIs your shader has to run on, and you get an error when you use something that one of them does not have.

Try it. Replace the `return` of `FragmentShader` with these two lines:

```csharp
double red = input.Uv.X;
return new vec4((float)red, input.Uv.Y, 0.5f, 1f);
```

```bash
dotnet build MyShaders
```

The build fails with an error like this:

```text
error YS0701: 'double' is not available in all graphics APIs: Vulkan 1.3: optional (shaderFloat64); OpenGL 3.3: needs ARB_gpu_shader_fp64 (offered by most drivers, not macOS); Direct3D 11: optional (D3D11_FEATURE_DOUBLES); Metal 2: MSL has no double; WebGPU 1.0: does not exist in WGSL. Affects: Vulkan 1.3, OpenGL 3.3, Direct3D 11, Metal 2, WebGPU 1.0.
```

`compile` and `add` report the same error and end with exit code `1`. Restore the original line before you continue.

[Graphics APIs and engines](../reference/targets.md) explains every value of `Target`, and [Diagnostics](../reference/diagnostics.md) lists every error and warning.

## 9. Choose your tutorial

You can now write and compile a shader. To draw it on screen, continue with the tutorial for your engine or framework:

| Tutorial | What you use |
| --- | --- |
| [MonoGame](/en/get-started/) | MonoGame DesktopGL |
| [KNI](/en/get-started/kni/) | KNI with SDL2 and OpenGL |
| [FNA](/en/get-started/fna/) | FNA with SDL3 |
| [Godot](/en/get-started/godot/) | Godot 4, with GDScript or C# |
| [Unity](/en/get-started/unity/) | Unity 6, Built-In Render Pipeline |
| [raylib-cs](/en/get-started/raylib/) | raylib-cs with OpenGL 3.3 |
| [Silk.NET](/en/get-started/silknet/) | OpenGL, OpenGL ES, Vulkan or WebGPU |

If you have your own engine, read [Implement in your own engine](../custom-engine/index.md).
