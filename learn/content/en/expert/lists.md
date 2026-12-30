---
title: Counting and filling lists with thousands of threads
summary: When everyone wants to write in the same cell, you need an addition that nobody can interrupt.
order: 18
---

**The problem:** you want to know whether an image is dark or bright to adjust the brightness, as the eye does when leaving a cave. You have to count how many pixels there are of each tone. Thousands of threads will add in the same cells.

**What is new in this chapter:** until now, each thread wrote in a different place. Now **they all write in the same one**.

## Why a normal addition fails

`count = count + 1` looks like a single action, but it is three: read, add and write. Look at what happens with two threads at the same time:

| Moment | Thread A | Thread B | In memory |
| --- | --- | --- | --- |
| 1 | Reads 5 | | 5 |
| 2 | | Reads 5 | 5 |
| 3 | Writes 6 | | 6 |
| 4 | | Writes 6 | **6** |

Two threads added one, and the result went up by one. One count was lost. With thousands of threads, thousands are lost.

## The atomic addition

An **atomic** operation does the three steps without letting anyone get in the middle:

```csharp
atomicAdd(ref Bins[bin], 1u);
```

If two threads arrive at the same time, one waits for the other. The result is always correct.

| Operation | What it is for |
| --- | --- |
| Add | Counting |
| Minimum and maximum | Finding the smallest or largest value |
| Exchange | Putting in a value and receiving the one that was there |

They only work with **whole** numbers. To add decimals, multiply them first by 1000, for example, and divide at the end.

## Counting the tones of an image

**What do I need?** How many pixels there are of each tone.

**And for that?** 64 cells, one for each group of tones. This is called a **histogram**, and each cell is called a *bin*.

**What does each thread do?** It reads a pixel, calculates its brightness and adds one in the bin it belongs to:

| Brightness | × 64 | Bin |
| --- | --- | --- |
| 0 | 0 | 0 |
| 0.5 | 32 | 32 |
| 0.73 | 46.7 | 46 |
| 1 | 64 | 63, because `clamp` limits it |

Create `Histogram.cs`:

```csharp title="Histogram.cs"
using System.Collections.Immutable;
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.GlslSyntax;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ExpertShaders;

// Sets the 64 bins to zero before counting.
public class ClearCount
{
    [buffer, layout(0, 0)] protected uint[] Bins;

    [ShaderStage(Stage.Compute)]
    [layout_local_size(64)]
    public void Compute([gl_GlobalInvocationID] uvec3 id)
    {
        Bins[(int)id.X] = 0u;
    }
}

// One thread for each sample of the image, 256 x 256 in total. They all add to the same 64 bins.
public class CountTones
{
    [buffer, layout(0, 0)] protected uint[] Bins;
    [layout(0, 1)] protected sampler2D Photo;

    [ShaderStage(Stage.Compute)]
    [layout_local_size(8, 8, 1)]
    public void Compute([gl_GlobalInvocationID] uvec3 id)
    {
        vec2 uv = new vec2(id.X + 0.5f, id.Y + 0.5f) / 256f;
        if (uv.X >= 1f || uv.Y >= 1f) { return; }
        vec4 c = textureLod(Photo, uv, 0f);
        float light = dot(new vec3(c.X, c.Y, c.Z), new vec3(0.2126f, 0.7152f, 0.0722f));
        int bin = (int)clamp(light * 64f, 0f, 63f);
        atomicAdd(ref Bins[bin], 1u);
    }
}

public struct HistogramSettings
{
    public float Adjust;    // ui: 0..1 default 0
}

// Draws the photo with the 64 bars below. With Adjust at 1, it spreads the light using the count.
public class ShowHistogram : Canvas
{
    [uniform, layout(0, 1)] protected HistogramSettings Settings;
    [buffer, layout(0, 2)] protected ImmutableArray<uint> Bins;
    [layout(0, 3)] protected sampler2D Photo;

    [ShaderStage(Stage.Vertex)]
    public CanvasPixel Vertex([gl_VertexIndex] int index)
    {
        return Cover(index);
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(CanvasPixelIn pixel)
    {
        // The tone that leaves 2 % of the pixels below it, and the one that leaves 98 % below it.
        float total = 65536f;
        float sum = 0f;
        float low = 0f;
        float high = 1f;
        float highest = 1f;
        for (int i = 0; i < 64; i++)
        {
            float count = (float)Bins[i];
            float before = sum;
            sum += count;
            highest = max(highest, count);
            if (before < total * 0.02f && sum >= total * 0.02f) { low = i / 64f; }
            if (before < total * 0.98f && sum >= total * 0.98f) { high = (i + 1f) / 64f; }
        }

        float y = Center(pixel.Uv).Y * 0.5f + 0.5f;    // 0 at the bottom, 1 at the top
        vec4 c = textureLod(Photo, new vec2(pixel.Uv.X, 1f - y), 0f);    // the first row of the photo is the top one
        vec3 color = new vec3(c.X, c.Y, c.Z);
        vec3 spread = clamp((color - low) / max(high - low, 0.05f), new vec3(0f), new vec3(1f));
        color = mix(color, spread, Settings.Adjust);

        float place = pixel.Uv.X * 64f;
        float bar = (float)Bins[(int)clamp(floor(place), 0f, 63f)] / highest * 0.3f;
        if (y < 0.33f)
        {
            float inside = step(0.12f, fract(place)) * step(y, bar);
            color = mix(color * 0.12f, new vec3(0.35f, 1f, 0.8f), inside);
        }
        return new vec4(color, 1f);
    }
}
```

`ClearCount` is separate for the reason given in chapter 15. If each thread of `CountTones` set its bin to zero before adding, it would erase what others had already added. First **everything** is cleared, then you wait, and then you count.

`ShowHistogram` looks for two tones: the one that leaves 2 % of the pixels below it and the one that leaves 98 % below it. Then it stretches the image so that the first is black and the second is white.

**Why does it not use the darkest and the brightest?** Because a single white pixel, a reflection for example, would already spoil the result. The 2 % ignores rare cases.

![The image with its histogram, without adjusting and with the light spread out](../../assets/expert/histograma.jpg)

{{wgsl msl: In this style, the code uses the ⟦GLSL⟧ function with the name `Atomic`. Add its package with `dotnet add package YotsubaShader.GlslSyntax`. The result is the same.}}

## See it

1. Choose `ClearCount` and set the `Bins` buffer to `64`.
2. Add `CountTones`. Set **Compute groups** to `32`, `32` and `1`, and choose an image for `Photo`.
3. Add `ShowHistogram` with the same image. For `Bins`, choose **Shared with ClearCount**.
4. Raise `Adjust` to `1`.
5. Change the image in both passes and see how the bars change.

![Counting the tones of an image and spreading out its light](../../assets/expert/en/see-lists.mp4)

## From counting to filling a list

`atomicAdd` does something more: **it returns the number that was there before adding**. It looks like a detail, but it is the base of a very important technique.

{{hlsl: In HLSL, that number arrives through the last parameter, the one with `out`.}}

Suppose many threads want to add something to a list. Each one asks: "which cell is mine?".

```csharp
uint cell = atomicAdd(ref Count[0], 1u);
List[(int)cell] = mine;
```

| Thread | The counter was | Receives | The counter is now |
| --- | --- | --- | --- |
| 80 | 0 | cell 0 | 1 |
| 12 | 1 | cell 1 | 2 |
| 45 | 2 | cell 2 | 3 |

Each thread receives a different number, so they never write in the same place. At the end, the counter says how many elements there are, and the list has no gaps.

The **order** of the list is not known, and it changes on every frame. If it matters to you, you also have to store where each element came from.

In chapter 20 you will use exactly this to draw only the grass that is seen.

## What it costs

An atomic operation makes the threads that want the same cell wait. Three tips:

1. **Do not use it if each thread has its own cell.** A normal write is faster.
2. **Spread the work.** 64 cells cause fewer waits than a single one.
3. **Count less.** `CountTones` does not read every pixel of the screen: 65536 samples already tell you the brightness.

## Compute review

You have finished the five chapters. These are the questions to ask yourself when you write one:

| Question | It decides |
| --- | --- |
| What does one thread do? | The body of the method |
| How many do I need? | The group size and `Dispatch` |
| Where does each one write? | If it is always a different place, there is no danger |
| Does it read the cells of others? | You need two buffers |
| Do several write in the same one? | You need an atomic operation |
| Does another pass use the result? | You need a barrier |

## Challenges

1. Find the brightest pixel with an atomic maximum.
2. Fill a list with the positions of the very bright pixels and draw a flash on each one.
3. Make `Adjust` change little by little, so that the light does not jump. Where do you store the value from the previous frame?

## Explain it yourself

Explain why `count = count + 1` loses counts. Use the table of the two threads, but with your own numbers.
