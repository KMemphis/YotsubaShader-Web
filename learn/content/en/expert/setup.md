---
title: Prepare the project
summary: Create the project, add four files you already know and open it in the Shader Viewer.
order: 1
---

You will use Yotsuba Shader Hub and the .NET SDK, just as in Advanced shaders. If the Hub shows the **Update** button in the side bar, press it: you need version **1.4.2** or higher. If you do not have it yet, [Prepare the Hub and the project](../advanced/setup.md) has the download links for each system.

## Step 1: create the project

```bash
dotnet new classlib -f net8.0 -n ExpertShaders
```

```bash
cd ExpertShaders
```

```bash
dotnet add package YotsubaShader.GlslSyntax
```

```bash
dotnet add package YotsubaShader.IDE.Analyzer
```

Delete `Class1.cs`.

## Step 2: add the base files

These are four files you already know from the previous tutorial. They contain what almost every shader shares: the data, the camera, the color and the noise. The other files use them, and that way nothing is repeated.

```csharp title="Data.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ExpertShaders;

// What comes from the model, once per vertex.
public struct VertexIn
{
    [location(0)] public vec3 Position;
    [location(1)] public vec3 Normal;
    [location(2)] public vec2 Uv;
}

// What the Vertex method returns.
public struct Pixel
{
    [gl_Position] public vec4 Screen;
    [location(0)] public vec3 Point;
    [location(1)] public vec3 Normal;
    [location(2)] public vec2 Uv;
    [location(3)] public vec3 Local;
}

// What the Fragment method receives: the same data, without the position on the screen.
public struct PixelIn
{
    [location(0)] public vec3 Point;
    [location(1)] public vec3 Normal;
    [location(2)] public vec2 Uv;
    [location(3)] public vec3 Local;
}

// The values that the Shader Viewer fills in on every frame.
public struct SceneData
{
    public mat4 World;
    public mat4 InverseWorld;
    public mat4 ViewProjection;
    public vec4 CameraPosition;
    public vec4 LightDirection;
    public vec4 LightColor;      // ui: color
    public float Time;
}
```

```csharp title="Scene.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ExpertShaders;

public abstract class Scene
{
    [uniform, layout(0, 0)]
    protected SceneData Data;

    // Takes a vertex from the model to the screen.
    protected Pixel Place(vec3 position, vec3 normal, VertexIn vertex)
    {
        vec4 world = Data.World * new vec4(position, 1f);

        Pixel pixel;
        pixel.Screen = Data.ViewProjection * world;
        pixel.Point = Three(world);
        pixel.Normal = Three(Data.World * new vec4(normal, 0f));
        pixel.Uv = vertex.Uv;
        pixel.Local = position;
        return pixel;
    }

    // Direction from a point to the camera.
    protected vec3 ToCamera(vec3 point)
    {
        return normalize(Three(Data.CameraPosition) - point);
    }

    // Direction from the model to the light.
    protected vec3 ToLightSource()
    {
        return normalize(Three(Data.LightDirection));
    }

    // The first three numbers of a vec4.
    protected static vec3 Three(vec4 v)
    {
        return new vec3(v.X, v.Y, v.Z);
    }

    // A number between 0 and 1.
    protected static float Saturate(float x)
    {
        return clamp(x, 0f, 1f);
    }
}
```

```csharp title="Color.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ExpertShaders;

public static class Color
{
    // The color of an image becomes an amount of light, so that you can calculate with it.
    public static vec3 ToLight(vec3 color)
    {
        return pow(color, new vec3(2.2f));
    }

    // The amount of light becomes a screen color, between 0 and 1.
    public static vec3 ToScreen(vec3 light)
    {
        vec3 x = light * 0.8f;
        vec3 curve = x * (x * 2.51f + 0.03f) / (x * (x * 2.43f + 0.59f) + 0.14f);
        return pow(clamp(curve, new vec3(0f), new vec3(1f)), new vec3(1f / 2.2f));
    }
}
```

```csharp title="Noise.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ExpertShaders;

public static class Noise
{
    // A number between 0 and 1 that looks random. The same cell always gives the same number.
    public static float Random(vec3 cell)
    {
        vec3 p = fract(cell * 0.1031f);
        p = p + dot(p, new vec3(p.Y, p.Z, p.X) + 33.33f);
        return fract((p.X + p.Y) * p.Z);
    }

    // Mixes the numbers of the eight corners of the cell.
    public static float Smooth(vec3 p)
    {
        vec3 cell = floor(p);
        vec3 f = fract(p);
        vec3 u = f * f * (3f - 2f * f);

        float a = mix(Random(cell), Random(cell + new vec3(1f, 0f, 0f)), u.X);
        float b = mix(Random(cell + new vec3(0f, 1f, 0f)), Random(cell + new vec3(1f, 1f, 0f)), u.X);
        float c = mix(Random(cell + new vec3(0f, 0f, 1f)), Random(cell + new vec3(1f, 0f, 1f)), u.X);
        float d = mix(Random(cell + new vec3(0f, 1f, 1f)), Random(cell + new vec3(1f, 1f, 1f)), u.X);

        return mix(mix(a, b, u.Y), mix(c, d, u.Y), u.Z);
    }

    // Adds several layers of noise, each one smaller and weaker than the one before.
    public static float Layers(vec3 p, int amount)
    {
        float sum = 0f;
        float strength = 0.5f;
        float total = 0f;
        for (int i = 0; i < amount; i++)
        {
            sum += Smooth(p) * strength;
            total += strength;
            p = p * 2.03f + 17.1f;
            strength *= 0.5f;
        }
        return sum / total;
    }
}
```

A quick review of what each one does:

| File | What it is for |
| --- | --- |
| `Data.cs` | Says what comes from the model, what goes from one stage to the next, and which values the Shader Viewer fills in |
| `Scene.cs` | Places a model on the screen and calculates the directions to the camera and to the light |
| `Color.cs` | Converts between amount of light and screen color |
| `Noise.cs` | Gives numbers that look random and change smoothly |


## Step 3: download the models

They are the same three models as in the previous tutorial: the [dragon](/assets/advanced/models/dragon.glb), the [sword](/assets/advanced/models/sword.glb) and the [jar](/assets/advanced/models/jar.glb). Many chapters of this tutorial use no model at all, because the shape comes from the shader itself.

## Step 4: open the project

1. Open Yotsuba Shader Hub and go to **Shader Viewer**.
2. Press **Open project** and choose `ExpertShaders.csproj`.

![Opening the project in the Shader Viewer](../../assets/advanced/en/see-open.mp4)

The list of shaders is empty. Those four files draw nothing on their own: the first shader comes in chapter 3. Before that, it helps to know what the graphics card does with it.
