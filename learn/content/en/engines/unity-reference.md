---
title: Unity reference
summary: "Unity: the compile command, the file it writes, vertex data, uniforms, textures and how to load the shader."
order: 12
---

Unity reads shaders written in ShaderLab, in `.shader` files, and compute shaders in `.compute` files. The Yotsuba Shader `unity` plugin generates both from your C# shader. There is no package to install inside Unity: the file is written into `Assets/` and Unity imports it. For the step-by-step walkthrough, use the Unity route of [Get Started](../get-started/index.md).

## At a glance

| | |
| --- | --- |
| Plugin and target | `unity` (`--target unity`) |
| Output | `<Class>.shader` (vertex and fragment) or `<Class>.compute` (compute), in a folder named after the namespace |
| Shader name in Unity | Namespace and class separated by `/`, for example `MyShaders/Sweep` |
| Generated method (`add`) | `ToUnity(UnityShader)`, returns a `string` (`ShaderLab` or `Compute`) |
| Uniform names | `<Field>_<Member>`, for example `Time_Seconds` |
| Render pipeline | Built-In |
| Tested with | Unity 6.7 LTS (6000.7.1f1) on macOS |

## Compile

```bash
yotsuba compile MyShaders/MyShaders.csproj --target unity --output ../UnityGame/Assets/Shaders
```

The `--output` path is relative to the folder of the `.csproj`. The first time, the CLI downloads the `YotsubaShader.Extensions.Unity` plugin from NuGet. Run the command again every time you change a shader; Unity imports the file again when its window gets the focus.

## The shader

Vertex data is declared with `[location(n)]`. This shader draws a band of light that crosses the screen according to a time uniform:

```csharp
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;

namespace MyShaders;

public struct Corner
{
    [location(0)] public vec2 Position;
    [location(1)] public vec2 Uv;
}

public struct Pixel
{
    [gl_Position] public vec4 Position;
    [location(0)] public vec2 Uv;
}

public struct PixelIn
{
    [location(0)] public vec2 Uv;
}

public struct Stopwatch
{
    public float Seconds;
}

public class Sweep
{
    [uniform, layout(0, 0)]
    public Stopwatch Time;

    [ShaderStage(Stage.Vertex)]
    public Pixel Vertex(Corner corner)
    {
        Pixel pixel;
        pixel.Position = new vec4(corner.Position.X, corner.Position.Y, 0f, 1f);
        pixel.Uv = corner.Uv;
        return pixel;
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelIn pixel)
    {
        float distance = pixel.Uv.X - Time.Seconds * 0.5f;
        if (distance < 0f)
        {
            distance = -distance;
        }

        float brightness = 1f - distance * 5f;
        if (brightness < 0f)
        {
            brightness = 0f;
        }

        return new vec4(brightness, brightness * 0.5f, 0.15f + 0.35f * pixel.Uv.Y, 1f);
    }
}
```

## What is generated

`Sweep.shader` has this structure:

```shaderlab
Shader "MyShaders/Sweep"
{
  Properties
  {
      Time_Seconds ("Seconds", Float) = 0
  }
  SubShader
  {
      Tags { "RenderType"="Opaque" "Queue"="Geometry" }
      Pass
      {
          Tags { "LightMode"="Always" }
          CGPROGRAM
          #pragma vertex Vertex
          #pragma fragment Fragment
          #pragma target 5.0
          // ... the HLSL code of your two methods
          ENDCG
      }
  }
}
```

- Every member of a uniform becomes an entry in `Properties`, so it appears in the material Inspector.
- `Vertex` and `Fragment` keep their names and the two names must be different.
- The position you return is in **clip space** (`-1` to `1`). Unity does **not** apply the model, view and projection matrices to it; pass them as `float4` uniforms if you need them.
- The shader uses `CGPROGRAM` and the `LightMode = Always` tag, which belong to the Built-In Render Pipeline. URP and HDRP do not run passes with that tag.
- The file does not declare `Cull Off`: a mesh seen from behind needs its triangles in both windings.

## Vertex data

The number in `[location(n)]` becomes the HLSL semantic `TEXCOORDn`. In Unity, `TEXCOORD0` is UV channel 0 of the mesh, `TEXCOORD1` is UV channel 1, and so on. That is why the struct above receives the position through `mesh.SetUVs(0, ...)` and `Uv` through `mesh.SetUVs(1, ...)`.

If you write the shader with the HLSL syntax, the semantics you declare (`[POSITION]`, `[TEXCOORD(0)]`) are kept, and `[POSITION]` receives the vertices of the mesh.

## Uniforms

A `[uniform]` struct produces one property per member, named `<Field>_<Member>`: `public Stopwatch Time;` with `Seconds` is `Time_Seconds`. Set it with `material.SetFloat("Time_Seconds", value)`.

| C# type | Unity property | Set with |
| --- | --- | --- |
| `float` | `Float` | `SetFloat` |
| `int` | `Integer` | `SetInteger` |
| `vec2`, `vec3`, `vec4` | `Vector` (`Color` if the name contains `Color`) | `SetVector` or `SetColor` |

Matrices and arrays cannot be declared as properties: the compiler stops with an error. For a matrix, declare four `vec4` members and multiply in the shader.

## Textures

The plugin needs the texture and the sampler declared separately, with the types of the HLSL syntax. A GLSL `sampler2D` produces the error `IR/HLSL texture mismatch`.

```csharp
using YotsubaShader.HlslSyntax.Resources.Types;
using YotsubaShader.HlslSyntax.Types;
using static YotsubaShader.HlslSyntax.Methods.Intrinsic;

[layout(0, 1)]
public Texture2D Photo;

[layout(0, 2)]
public SamplerState sampler_Photo;

// inside the fragment
float4 color = Photo.Sample(sampler_Photo, new float2(u, v));
```

The name `sampler_` followed by the texture name is required: that is how Unity applies the filtering and wrapping set on the image to the sampler. Assign the texture with `material.SetTexture("Photo", image)`. Unity numbers the rows of a texture from the bottom; if your shader counts `Uv.Y` from the top, flip the image as the tutorial viewer does.

## Compute shaders

A `[ShaderStage(Stage.Compute)]` method produces `<Class>.compute`, with `#pragma kernel <method>` and `#pragma target 5.0`. Load it as a `ComputeShader` and get the kernel with `FindKernel`.

## Load it in Unity

```csharp
var material = new Material(Shader.Find("MyShaders/Sweep"));
GetComponent<MeshRenderer>().sharedMaterial = material;
// every frame
material.SetFloat("Time_Seconds", Time.time);
```

`Shader.Find` finds any shader of the project inside the editor. In a build, Unity only includes the shaders that some material or scene uses: create a material with the shader, or add it in **Project Settings → Graphics → Always Included Shaders**.

The complete viewer is in the [viewer chapter](../get-started/visor.md) of the Unity route.

## If something fails

| What you see | What it means | What to do |
| --- | --- | --- |
| The object is magenta | Unity could not compile the shader. | Select the `.shader` file and read the error in the Inspector or the Console. |
| Nothing is drawn | The project uses URP or HDRP, or the mesh has no UV channels. | Use a Built-In project and check the `SetUVs` calls. |
| `IR/HLSL texture mismatch` | The shader declares a GLSL `sampler2D`. | Declare `Texture2D` and `SamplerState`. |
| The image is upside down | Unity counts the texture rows from the bottom. | Flip the texture before giving it to the material. |
