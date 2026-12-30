---
title: Reading geometry from a buffer
summary: The vertex decides which data to read and where from. This is called vertex pulling.
order: 19
---

**The problem:** you want a cloth that moves, a terrain that changes or the trail of a sword. The shape is different on every frame. A model stored in a file does not work.

## The idea

Normally, the game tells the GPU how the vertices are stored, and the GPU hands each one to the ⟦Vertex⟧ method already read. Your shader **receives**.

Here it is the other way around. ⟦Vertex⟧ only receives a number, works out which data it needs, and **goes to get it** from a buffer. This is called **vertex pulling**. You already did it with the particles: each one read its cell.

What do you gain?

- A compute can write that buffer. The geometry is born on the GPU and stays there.
- A vertex can read **more than one piece of data**, for example the previous point and the next one.
- You decide how to store the data, and you can make it smaller.

## From a number to a point

The cloth has `128 × 128` points. Between them there are `127 × 127` squares, and each square is two triangles: six vertices.

**What do I need?** To know, from the vertex number, which point of the cloth is mine.

**And for that?** Three divisions, always the same:

| Question | Calculation | With vertex 1000 |
| --- | --- | --- |
| Which square am I in? | `vertex / 6` | 166 |
| Which corner am I? | What is left over from that division | 4 |
| Which row is the square in? | `square / 127` | 1 |
| Which column? | What is left over from that division | 39 |

Corner `4` is one point to the right and one row further, so the vertex reads point `(40, 2)`. The divisions are between whole numbers, and that is why the result has no decimals.

An inner point is read by six different vertices, but it is stored **only once**.

## Storing less

Each point needs a position and a normal: six numbers. With a small calculation they fit in four.

**First, the normal.** It always measures 1. If you know `X` and `Z`, you can calculate `Y`: it is the root of what is missing to reach 1. You only have to store two.

**Then, two numbers in one.** A normal does not need much precision: 4096 values per axis are enough.

| | First | Second | Stored |
| --- | --- | --- | --- |
| Value from 0 to 1 | 0.5 | 0.25 | |
| × 4095, rounded | 2048 | 1024 | |
| First × 4096 + second | | | 8389632 |

To get them back, divide by 4096: the whole part is the first one and what is left over is the second. It works because a `float` stores every whole number exactly up to about 16 million.

Is it worth it? From 24 bytes per point to 16 there is one third less memory to read. And reading memory is the slow part.

## The shader

Create `Mantle.cs`:

```csharp title="Mantle.cs"
using System.Collections.Immutable;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.GlslSyntax;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ExpertShaders;

// One point of the cloth in 16 bytes. The normal fits in a single number.
public struct MantlePoint
{
    public vec4 Value;    // xyz: position, w: the packed normal
}

public static class Pack
{
    // Two numbers between 0 and 1 inside one: the first in the high part and the second in the low part.
    public static float Join(vec2 v)
    {
        vec2 q = floor(clamp(v, new vec2(0f), new vec2(1f)) * 4095f + 0.5f);
        return q.X * 4096f + q.Y;
    }

    public static vec2 Split(float f)
    {
        float high = floor(f / 4096f);
        return new vec2(high, f - high * 4096f) / 4095f;
    }
}

public struct WeaveSettings
{
    public float Time;
    public float Height;    // ui: 0..1 default 0.5
}

// Writes the 128 x 128 points of a moving cloth.
public class WeaveMantle
{
    [uniform, layout(0, 0)] protected WeaveSettings Settings;
    [buffer, layout(0, 1)] protected MantlePoint[] Points;

    private float Height(float x, float z)
    {
        float t = Settings.Time;
        float large = sin(x * 2.1f + t * 0.8f) * cos(z * 1.7f - t * 0.6f);
        return Settings.Height * (large * 0.5f + Noise.Layers(new vec3(x * 1.6f, z * 1.6f - t * 0.35f, t * 0.12f), 3) - 0.5f);
    }

    [ShaderStage(Stage.Compute)]
    [layout_local_size(8, 8, 1)]
    public void Compute([gl_GlobalInvocationID] uvec3 id)
    {
        float x = (id.X / 127f - 0.5f) * 4.4f;
        float z = (id.Y / 127f - 0.5f) * 4.4f;
        float y = Height(x, z);

        // How much it rises after moving a little: that gives the normal.
        float e = 0.03f;
        vec3 n = normalize(new vec3(y - Height(x + e, z), e, y - Height(x, z + e)));

        MantlePoint p;
        p.Value = new vec4(x, y, z, Pack.Join(new vec2(n.X, n.Z) * 0.5f + 0.5f));
        Points[(int)id.Y * 128 + (int)id.X] = p;
    }
}

// It receives no model. Each vertex works out which point it needs and reads it from the buffer.
public class Mantle : Scene
{
    [buffer, layout(0, 1)] protected ImmutableArray<MantlePoint> Points;

    [ShaderStage(Stage.Vertex)]
    public Pixel Vertex([gl_VertexIndex] int vertex)
    {
        int square = vertex / 6;
        int corner = vertex - square * 6;
        int row = square / 127;
        int column = square - row * 127;
        column += corner == 1 || corner == 2 || corner == 4 ? 1 : 0;
        row += corner == 2 || corner == 4 || corner == 5 ? 1 : 0;

        vec4 value = Points[row * 128 + column].Value;
        vec2 n = Pack.Split(value.W) * 2f - 1f;

        Pixel pixel;
        pixel.Point = new vec3(value.X, value.Y, value.Z);
        pixel.Screen = Data.ViewProjection * new vec4(pixel.Point, 1f);
        pixel.Normal = new vec3(n.X, sqrt(max(1f - dot(n, n), 0f)), n.Y);
        pixel.Uv = new vec2(column, row) / 127f;
        pixel.Local = pixel.Point;
        return pixel;
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelIn pixel)
    {
        vec3 n = normalize(pixel.Normal);
        vec3 v = ToCamera(pixel.Point);
        n = n * sign(dot(n, v));
        float nv = max(dot(n, v), 0f);
        float light = max(dot(n, ToLightSource()), 0f);

        // Silk: brighter when seen from the side, and its color changes across the cloth.
        float silk = pow(1f - nv, 3f);
        vec3 tone = mix(new vec3(0.3f, 0.012f, 0.07f), new vec3(0.05f, 0.02f, 0.32f), smoothstep(0.2f, 0.8f, pixel.Uv.X));
        vec3 color = tone * (light * 0.9f + 0.08f) + silk * new vec3(0.6f, 0.14f, 0.3f);
        color += pow(max(dot(n, normalize(v + ToLightSource())), 0f), 60f) * new vec3(1f, 0.8f, 0.6f) * 1.4f;

        // Gold threads at regular distances, always equally thick.
        vec2 q = pixel.Uv * 24f;
        vec2 thread = abs(fract(q - 0.5f) - 0.5f) / fwidth(q);
        color += (1f - clamp(min(thread.X, thread.Y), 0f, 1f)) * new vec3(1f, 0.7f, 0.3f) * (0.08f + light * 0.35f);
        return new vec4(Color.ToScreen(color), 1f);
    }
}
```

`WeaveMantle` calculates the normal by comparing the height with that of two nearby points. `Mantle` draws the gold threads with `fwidth`, as in chapter 4, and that is why they always measure the same.

![The cloth: 16384 points calculated and drawn without leaving the GPU](../../assets/expert/manto.jpg)

## See it

1. Choose `WeaveMantle`. In **Buffers**, set `Points` to `16384`. Set **Compute groups** to `16`, `16` and `1`.
2. Add `Mantle` with **Vertices** at `96774`, which is `127 × 127 × 6`, and turn on **Depth test**.
3. Press play and move `Height`.
4. Lower the vertices to `30000`. Only the first rows are drawn.

![Setting up both passes and changing the height and the vertices](../../assets/expert/en/see-pulling.mp4)

## In a game

- **Trail of a sword:** store the last 32 positions of the blade. Each vertex reads two and forms the ribbon.
- **Grass, feathers and hair:** one point per blade; the shape is made up.
- **Many models in a single call:** all the vertices in one huge buffer, and a table that says where each one starts. This is what modern engines do.

## When to use it and when not to

| Use it | Do not use it |
| --- | --- |
| The GPU produces the geometry | A normal model with indices |
| You need to read several vertices at once | You have an old device without buffers in ⟦Vertex⟧ |

With a normal model, indices let the GPU reuse vertices it has already calculated. Without indices, as here, each corner is calculated separately. In your game you can have both: an index buffer, and ⟦Vertex⟧ reading the data by hand.

## Challenges

1. Turn the cloth into a cylinder. Only the position that the compute writes changes.
2. Make a ribbon that follows a spiral path.
3. Also store a color in the packed value. How many values per channel fit?

## Explain it yourself

Explain how you get from the number 1000 to point `(40, 2)`, with pencil and paper.
