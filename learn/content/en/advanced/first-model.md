---
title: A model on the screen
summary: What data a 3D model brings, how each vertex gets to the screen and how to look at a value with colors.
order: 2
---

**What you want to achieve:** see the dragon on the screen, drawn by a shader of yours.

**What do you need?** Two things: to know what data the model brings, and to know how each point of the model gets to the screen.

## What data a model brings

A 3D model is a list of points joined in triangles. Each point is called a **vertex**, and from each vertex we will read three values:

- **Position**: the place of the vertex, with three numbers: `X`, `Y` and `Z`.
- **Normal**: the direction the surface faces at that place. It is an arrow of length 1 that points straight out.
- **Uv**: the place of the texture that belongs to that vertex.

Create `Data.cs`. This file keeps the structures that all the shaders of the tutorial will use:

```csharp title="Data.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace AdvancedShaders;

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

// What the Fragment method receives: the same data, without the screen position.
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

`VertexIn` is what comes in. `Pixel` is what leaves `Vertex`. `PixelIn` is what `Fragment` receives: it has the same fields as `Pixel`, except the screen position, {{glsl spirv: because a shader of this style cannot read `[gl_Position]` again as an input}}{{hlsl msl wgsl: because `Fragment` does not need it in this tutorial}}.{{hlsl:  `[POSITION]`, `[NORMAL]` and `[TEXCOORD(0)]` say which data of the model goes into each field.}}

`SceneData` keeps values that are the same for the whole model. The Shader Viewer recognizes these names and fills them in by itself: `World`, `InverseWorld`, `ViewProjection`, `CameraPosition` and `Time`. The comment `// ui: color` tells the Shader Viewer to show a color picker.

## How a vertex gets to the screen

The model keeps its positions measured from its own center. The screen needs something else: to know where in the image each vertex falls. Going from one to the other takes two matrices.

A **matrix** is a table of numbers that transforms one point into another point. When you multiply a matrix by a point, the point changes place.{{hlsl:  In HLSL that multiplication is written with a function: `mul(matrix, point)`.}}

1. `World` puts the model in the scene: it moves it and turns it. The result is the **position in the world**.
2. `ViewProjection` goes from the world to the screen, depending on where the camera is and where it looks.

That change is made with a `vec4`, which has a fourth number. That number decides whether the matrix can move the value:

- With `1f`, the value is a **place**, and the matrix moves it and turns it.
- With `0f`, the value is a **direction**, and the matrix only turns it. A direction is not anywhere, so moving it makes no sense.

That is why the position has `1f` and the normal has `0f`.

## The shader

Create `Normals.cs`:

```csharp title="Normals.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace AdvancedShaders;

public class Normals
{
    [uniform, layout(0, 0)]
    protected SceneData Data;

    [ShaderStage(Stage.Vertex)]
    public Pixel Vertex(VertexIn vertex)
    {
        vec3 p = vertex.Position;
        vec3 n = vertex.Normal;
        vec4 world = Data.World * new vec4(p, 1f);
        vec4 normal = Data.World * new vec4(n, 0f);

        Pixel pixel;
        pixel.Screen = Data.ViewProjection * world;
        pixel.Point = new vec3(world.X, world.Y, world.Z);
        pixel.Normal = new vec3(normal.X, normal.Y, normal.Z);
        pixel.Uv = vertex.Uv;
        pixel.Local = p;
        return pixel;
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelIn pixel)
    {
        vec3 n = normalize(pixel.Normal);
        return new vec4(n * 0.5f + 0.5f, 1f);
    }
}
```

## Look at a value with colors

The last line contains a technique that you will always use: **turn a number into a color so you can see it**.

Each part of the normal goes from `-1` to `1`. A color goes from `0` to `1`. You have to go from one range to the other, in two steps:

| Value of the normal | Times 0.5 | Plus 0.5 |
| --- | --- | --- |
| -1 | -0.5 | 0 |
| 0 | 0 | 0.5 |
| 1 | 0.5 | 1 |

You see `X` in red, `Y` in green and `Z` in blue. If an area is very green, its normal points up.

## See it in the Shader Viewer

1. Save the files and choose **Normals** in the list of shaders.
2. Drag `dragon.glb` onto the image.
3. Drag with the mouse to turn it, and use the wheel to get closer.

![Choose Normals, drag the dragon onto the image, turn it and get closer](../../assets/advanced/en/see-model.mp4)

![The dragon, the sword and the jar painted with the color of their normals](../../assets/advanced/normales.jpg)

With the **Mesh**, **Normals** and **UV** buttons you can see the triangles, the normals and the UV coordinates of the model without writing code. Use them when a model looks strange: you will know whether the problem is in the model or in your shader.

![Press Mesh, Normals and UV](../../assets/advanced/en/see-views.mp4)

## Challenges

1. Show the position instead of the normal: use `pixel.Local * 0.5f + 0.5f`. Which part of the model is greener? Why?
2. Show the UVs with `new vec4(pixel.Uv.X, pixel.Uv.Y, 0f, 1f)`. Why does the color jump in some places? Hint: look at the **UV** button.
3. Multiply the position by `1.5f` inside `Vertex`, before you use `World`. Before you save, say out loud what is going to happen.
