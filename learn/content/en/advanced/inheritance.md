---
title: Write only the stages
summary: Use a base class to declare the resources and the functions once and share them between all your shaders.
order: 3
---

**What you want to achieve:** write many shaders without repeating the same lines in each one.

In the previous chapter, `Normals` had the `Data` buffer and the code that takes the vertex to the screen. The next shader will need the same. And so will the one after it. If you copy those lines twenty times, one change makes you fix twenty files.

**What do you need?** A place to write the common part only once. In C# that place is a **base class**.

## What inheritance is

A class can **derive** from another one. The new class receives the fields and the methods of the base class, and it only adds what is missing. That is called inheritance.

```csharp
public class Normals : Scene
```

The colon means that `Normals` derives from `Scene`. Everything that `Scene` declares as `protected` can be used inside `Normals`, without writing it again.

## The base class

Create `Scene.cs`:

```csharp title="Scene.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace AdvancedShaders;

public abstract class Scene
{
    [uniform, layout(0, 0)]
    protected SceneData Data;

    // Takes a vertex of the model to the screen.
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

It has one resource and several functions:

- `Data` is the uniform buffer. We declare it here and nowhere else.
- `Place` does the work of the previous chapter: it takes a vertex to the screen.
- `ToCamera` and `ToLightSource` return directions. Subtracting two points, `camera - point`, gives the arrow that goes from the point to the camera. `normalize` leaves that arrow with length 1.
- `Three` keeps the first three numbers of a `vec4`.
- `Saturate` forces a number to stay between `0` and `1`.

The word `abstract` means that `Scene` is not used alone. Because it has no method with `[ShaderStage]`, it does not appear in the list of the Shader Viewer either.

## The shader, short now

Replace all the content of `Normals.cs`:

```csharp title="Normals.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace AdvancedShaders;

public class Normals : Scene
{
    [ShaderStage(Stage.Vertex)]
    public Pixel Vertex(VertexIn vertex)
    {
        return Place(vertex.Position, vertex.Normal, vertex);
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

The image is the same. What changes is the file: only the two **stages** are left, that is, the `Vertex` and `Fragment` methods. When you open this file a month from now, you will only see what makes this shader special.

## How the compiler understands it

When it compiles `Normals`, Yotsuba Shader gathers the resources of the whole chain of classes: first those of the base and then those of the derived class. The result is a complete shader, the same as if you had written everything in one file. The game notices no difference, and there is no cost at run time.

Three rules to remember:

- **Each resource needs a different {{glsl msl wgsl spirv: number}}{{hlsl: register}}.** `layout(0, 0)` is already taken by `Data`. The settings of each shader will use `layout(0, 1)`, and the textures {{glsl msl wgsl spirv: from `2` on}}{{hlsl: `register("t0")`, `register("t1")` and so on}}. If you repeat a {{glsl msl wgsl spirv: number}}{{hlsl: register}} in the chain, the compiler stops with the error `YS0302`.
- **Stages are not inherited.** Each shader writes its own `Vertex` and its own `Fragment`. If two shaders share a calculation, that calculation goes in a function of the base and the stages call it.
- **You cannot use `virtual`, `abstract` or `override` methods** in the shader code. A GPU needs to know from the beginning which function is called.

The [Inheritance](../reference/inheritance.md) page explains the rest of the details.

## The tree you will build

```text
Scene                  scene data, Place, directions
├── Normals, BasicLight, Workshop, Aura, Shield, Seal
├── Particle           texture of the particle and its look
│   └── OneParticle, Rise
└── Model              the three textures of the model
    ├── ViewTextures, Relief
    └── Material       the light calculation
        └── Realistic, Hit, Dissolve, Materialize, Veins, Galaxy, Ice
```

Look at `Ice`: it derives from `Material`, which derives from `Model`, which derives from `Scene`. It receives the buffer, the textures and the light without declaring anything. It only writes the ice.

## How to decide what goes in the base

Ask yourself this question: **does more than one shader need it?** If the answer is yes, it goes in the base. If it is no, it stays in the shader. Do not try to guess it in advance: write the function in the shader, and move it to the base when a second shader needs it.

## Challenges

1. Add to `Scene` a function `protected static vec3 ViewDirection(vec3 v)` that returns `v * 0.5f + 0.5f`, and use it in `Normals`.
2. Add a new field inside `Normals` with `[uniform, layout(0, 0)]`, the number that is already taken, and read the error. Then undo the change. Recognizing that message will save you time.
