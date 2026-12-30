---
title: Your first compute shader
summary: A shader that draws nothing. It receives a thread number, calculates, and writes the result wherever you say.
order: 14
---

**The problem:** until now, a shader could only answer one question: what color is this pixel? But sometimes you want to calculate something else: where each particle is, which objects are seen, or how much light the image has. Those are not pixels.

This chapter and the next four form a single lesson. Read them in order: each one adds one idea.

## What changes

Compare the two types of shader:

| | ⟦Fragment⟧ | Compute |
| --- | --- | --- |
| Who decides how many times it runs? | The triangles: once for each pixel they cover | **You**, with a number |
| What does it receive? | The UVs, the normal… from the vertex | Only a number: which thread it is |
| Where does it write? | In its pixel, and nowhere else | **Wherever it wants**, in a buffer or a texture |
| What does it return? | A color | Nothing |

The two important rows are the first and the third. You decide how many threads there are, and each thread decides where it writes.

## The three pieces

**1. A place to write.** A **buffer** is a list of numbered cells: 0, 1, 2… It lives in the memory of the GPU. In C# you write it as an array:

```csharp
[buffer, layout(0, 0)] protected float[] Heights;
```

This buffer stores a decimal number in each cell. But it can also store a `vec4` or a struct of your own.

**2. A number for each thread.** The GPU runs the same method many times. The only thing that makes one run different from another is its number, `id`. Thread 0 receives `0`, thread 1 receives `1`, and so on until the last one.

**3. A rule that joins the two.** The simplest one: **thread `i` takes care of cell `i`**.

```csharp
Heights[(int)id.X] = /* whatever you want to calculate */;
```

With those three pieces you already have a complete compute.

## The same work, with a `for` and without it

In normal C# you would write this to fill 64 cells:

```csharp
for (int i = 0; i < 64; i++)
{
    heights[i] = 0.5f + 0.3f * MathF.Sin(i * 0.1f);
}
```

In a compute **the `for` disappears**. Only what was inside remains. The GPU does the counting: it hands out the numbers to the threads and runs them at the same time:

| Thread | `id.X` | Writes in | Value |
| --- | --- | --- | --- |
| 0 | 0 | `Heights[0]` | 0.5 |
| 1 | 1 | `Heights[1]` | 0.53 |
| 2 | 2 | `Heights[2]` | 0.56 |
| 10 | 10 | `Heights[10]` | 0.75 |

Remember this sentence, because it tells you when to use a compute: **if you can write it as a `for` where no turn needs the others, it can be a compute shader.**

## The shader

This compute writes 64 heights that move with time. A second shader draws them as bars. Create `FirstCompute.cs`:

```csharp title="Group.cs" for="msl spirv"
// Your style has no attribute for the group size.
// You declare it once, in this file. WorkgroupSizeMethod says
// what it means: how many threads work together in X, Y and Z.
using System;
using YotsubaShader.Concepts;
using YotsubaShader.Concepts.Compute;

namespace ExpertShaders;

[AttributeUsage(AttributeTargets.Method)]
[WorkgroupSizeMethod]
public class group_size(uint x, uint y = 1, uint z = 1) : YotsubaShaderConcept;
```

```csharp title="FirstCompute.cs"
using System.Collections.Immutable;
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ExpertShaders;

// The smallest compute: it writes a number in each cell of a buffer.
public class FirstCompute
{
    [buffer, layout(0, 0)] protected float[] Heights;
    [uniform, layout(0, 1)] protected FirstSettings Settings;

    [ShaderStage(Stage.Compute)]
    [layout_local_size(64)]
    public void Compute([gl_GlobalInvocationID] uvec3 id)
    {
        float i = id.X;
        Heights[(int)id.X] = 0.5f + 0.3f * sin(i * 0.1f + Settings.Time * 2f) + 0.12f * sin(i * 0.31f - Settings.Time * 3f);
    }
}

public struct FirstSettings
{
    public float Time;
}

public struct BarsSettings
{
    public int Count;     // ui: 8..256 default 64
}

// Draws the heights of the buffer as bars.
public class Bars : Canvas
{
    [uniform, layout(0, 1)] protected BarsSettings Settings;
    [buffer, layout(0, 2)] protected ImmutableArray<float> Heights;

    [ShaderStage(Stage.Vertex)]
    public CanvasPixel Vertex([gl_VertexIndex] int index)
    {
        return Cover(index);
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(CanvasPixelIn pixel)
    {
        float place = pixel.Uv.X * Settings.Count;
        int cell = (int)floor(place);
        float height = Heights[cell];
        float y = Center(pixel.Uv).Y * 0.5f + 0.5f;    // 0 at the bottom, 1 at the top
        float inside = step(0.12f, fract(place)) * step(y, height);
        vec3 tone = mix(new vec3(0.15f, 0.3f, 0.9f), new vec3(0.3f, 1f, 0.8f), y);
        return new vec4(mix(new vec3(0.02f, 0.025f, 0.05f), tone, inside), 1f);
    }
}
```

In `Bars` the same buffer appears as `ImmutableArray<float>`. That means **read only**. The first one writes and the second one only reads, and saying so helps the GPU.

Notice that `Bars` does not receive the heights from anywhere else. They do not go through the processor or through C#. The compute left them in the memory of the GPU, and the drawing reads them from there. That is one of the great advantages: **the data does not travel**.

![The 64 heights calculated by the compute, drawn as bars](../../assets/expert/primer-compute.jpg)

## See it

1. Choose `FirstCompute`. The image is empty, and that is correct: a compute does not draw.
2. In **Drawing** you will see **Compute groups**. Write `1`, `1` and `1`. In the next chapter you will know what it means. In **Buffers**, set `Heights` to `64`.
3. Add `Bars`. The `Heights` buffer connects by itself, because it has the same name in both.
4. Press play.
5. In `Bars`, change `Count` to `128`. The 64 bars on the right read cells that do not exist. Here they repeat the last one; on another graphics card a different number may come out. **Never read outside the buffer.**

![Adding Bars to the compute and changing how many are drawn](../../assets/expert/en/see-compute-first.mp4)

## When to use a compute and when not to

| Use compute | Use ⟦Fragment⟧ |
| --- | --- |
| The result is not an image | You paint the surface of a model |
| A thread has to write in a place that is not "its pixel" | Each pixel calculates only its own color |
| You calculate something once and read it many times | You need depth, blending or derivatives |

## Challenges

1. Make the bars form a triangle: high in the center and low at the sides.
2. Write in each cell the distance to cell `32`. Which formula do you need?
3. Change the buffer to `vec4[]` and also store one color per bar.

## Explain it yourself

Explain what a compute shader does to someone who only knows `for` loops.
