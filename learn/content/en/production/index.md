---
title: Production shaders
summary: Build the complete look of a game, pass by pass, and take it to your engine.
order: 0
---

In the three previous tutorials you learned to write a shader, to turn an idea into a formula and to understand the graphics card. Here you will put everything together to build **the complete image of a game**: the character, the world, the final image and a special attack.

![A metal dragon, lit only by the sky around it](../../assets/production/cielo.jpg)

## What changes in this tutorial

Until now, each shader solved one effect. In a finished game there are many shaders working together: one stores data, another calculates the light and another prepares the image for the screen. The result of one is the input of the next.

That is why, in every chapter, you will ask yourself two questions:

1. **What does this pass receive, and what does it deliver?**
2. **How many milliseconds does it cost?** A game at 60 images per second has 16.7 for everything.

## The path

| Part | Chapters | What you build |
| --- | --- | --- |
| Light and materials | 1 to 4 | Light without a limit, correct materials, the light of the sky and hundreds of lamps |
| The character | 5 to 8 | Anime style, face, skin, cloth and movement |
| The world | 9 to 13 | Terrain, water, sky, rain and marks on surfaces |
| The final image | 14 to 18 | Contact shadows, reflections, glow, clean edges and color |
| The special attack | 19 to 22 | From the plan to the finish, with all the passes together |
| Into the game | 23 to 26 | The passes in your engine, the budget, the errors and your own attack |

Chapters 1 to 22 are done in the Shader Viewer, where you see every change at once. In the last part you choose your engine.

## Prepare the project

You need Yotsuba Shader Hub, version **1.4.2** or higher, and the .NET SDK. The download links are in [Prepare the Hub and the project](../advanced/setup.md).

```bash
dotnet new classlib -f net8.0 -n ProductionShaders
```

```bash
cd ProductionShaders
```

```bash
dotnet add package YotsubaShader.GlslSyntax
```

```bash
dotnet add package YotsubaShader.IDE.Analyzer
```

Delete `Class1.cs` and add these four files. You already know almost everything in them.

`Data.cs` has the data of the model and of the scene:

```csharp title="Data.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ProductionShaders;

// What comes from the model, once per vertex.
public struct VertexIn
{
    [location(0)] public vec3 Position;
    [location(1)] public vec3 Normal;
    [location(2)] public vec2 Uv;
}

// What comes out of the Vertex method.
public struct Pixel
{
    [gl_Position] public vec4 Screen;
    [location(0)] public vec3 Point;
    [location(1)] public vec3 Normal;
    [location(2)] public vec2 Uv;
}

// What the Fragment method receives: the same data, without the position on the screen.
public struct PixelIn
{
    [location(0)] public vec3 Point;
    [location(1)] public vec3 Normal;
    [location(2)] public vec2 Uv;
}

// The values that the Shader Viewer fills in every frame.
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

`Scene.cs` is the base of the shaders that draw a model:

```csharp title="Scene.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ProductionShaders;

public abstract class Scene
{
    [uniform, layout(0, 0)]
    protected SceneData Data;

    // Takes a vertex of the model to the screen.
    protected Pixel Place(VertexIn vertex)
    {
        vec4 world = Data.World * new vec4(vertex.Position, 1f);

        Pixel pixel;
        pixel.Screen = Data.ViewProjection * world;
        pixel.Point = Three(world);
        pixel.Normal = Three(Data.World * new vec4(vertex.Normal, 0f));
        pixel.Uv = vertex.Uv;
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

`Canvas.cs` is the base of the shaders that cover the screen. Each pixel receives its place in two forms: `Uv` is for reading images and `Clip` is for calculating with the camera.

```csharp title="Canvas.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ProductionShaders;

public struct CanvasPixel
{
    [gl_Position] public vec4 Screen;
    [location(0)] public vec2 Uv;      // to read images: from 0 to 1
    [location(1)] public vec2 Clip;    // to use the camera: from -1 to 1
}

public struct CanvasPixelIn
{
    [location(0)] public vec2 Uv;      // to read images: from 0 to 1
    [location(1)] public vec2 Clip;    // to use the camera: from -1 to 1
}

public struct CanvasData
{
    public vec2 Resolution;
    public float Time;
}

public abstract class Canvas
{
    [uniform, layout(0, 0)]
    protected CanvasData Data;

    // Three vertices without any buffer: (-1,-1), (3,-1) and (-1,3).
    protected static CanvasPixel Cover(int index)
    {
        float x = index == 1 ? 3f : -1f;
        float y = index == 2 ? 3f : -1f;

        CanvasPixel pixel;
        pixel.Screen = new vec4(x, y, 0f, 1f);
        pixel.Uv = new vec2(x, y) * 0.5f + 0.5f;
        pixel.Clip = new vec2(x, y);
        return pixel;
    }

    // The first three numbers of a vec4.
    protected static vec3 Three(vec4 v)
    {
        return new vec3(v.X, v.Y, v.Z);
    }

    // The center is 0 and the height goes from -1 to 1. A circle comes out round in any window.
    protected vec2 Center(vec2 uv)
    {
        vec2 p = uv * 2f - 1f;
        return new vec2(p.X * Data.Resolution.X / Data.Resolution.Y, p.Y);
    }

    // A shift on the canvas, written as a UV shift.
    protected vec2 InUv(vec2 v)
    {
        return new vec2(v.X * Data.Resolution.Y / Data.Resolution.X, v.Y) * 0.5f;
    }
}
```

`Noise.cs` gives numbers that look random:

```csharp title="Noise.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ProductionShaders;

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

## The models and the sky

You will use the three models of Advanced shaders and a sky:

- [dragon.glb](/assets/advanced/models/dragon.glb)
- [sword.glb](/assets/advanced/models/sword.glb)
- [jar.glb](/assets/advanced/models/jar.glb)
- [atardecer.hdr](/assets/production/atardecer.hdr)

`atardecer.hdr` is a special image: it stores amounts of light. The sun is worth 1500 and a cloud is worth 1. It was made with formulas, without any photo, so you can use it in your games.

Open the project folder in the Shader Viewer. There is no shader in the list yet: the first one arrives in the next chapter.

```buttons
[Start](color.md)
```
