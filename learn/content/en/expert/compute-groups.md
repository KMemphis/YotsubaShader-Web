---
title: Thread groups and order
summary: Why threads go in groups, how to calculate how many to launch, and how to be sure that a result is ready.
order: 15
---

**The problem:** in the previous chapter two numbers appeared without an explanation: `64` in the shader and `1, 1, 1` in **Compute groups**. If you get them wrong, part of the work is not done, or too much is done. Let's understand them.

## Threads are launched in groups

The GPU does not launch single threads. It launches them in **groups**, because its hardware runs many at once. That is why there are **two** numbers, and each one is written in a different place:

| Number | Where it is written | Who changes it |
| --- | --- | --- |
| How many threads there are in each group | In the shader, above the method | It is fixed when you compile |
| How many groups are launched | In your game, when you call `Dispatch` | It can change on every frame |

The total is the multiplication:

```text
threads = threads per group × groups
```

In the previous chapter: `64 × 1 = 64` threads, one per bar.

## How many groups do I need

This is the calculation you will always do. Divide the work by the size of the group and **round up**:

| Work | Threads per group | Division | Groups |
| --- | --- | --- | --- |
| 64 cells | 64 | 1 | 1 |
| 1000 cells | 64 | 15.6 | 16 |
| 20000 particles | 64 | 312.5 | 313 |

Why up? With 15 groups you would have 960 threads, and 40 cells would not be calculated. With 16 you have 1024, and 24 are left over. A leftover thread has to leave without doing anything:

```csharp
if (id.X >= 1000u) { return; }
```

## Three dimensions

An image has width and height. It would be awkward to treat it as one long list. That is why both numbers can have two or three parts.

For a 512 × 320 image with groups of 8 × 8:

| | X | Y |
| --- | --- | --- |
| Size of the image | 512 | 320 |
| Threads per group | 8 | 8 |
| Groups | 64 | 40 |

The call is `Dispatch(64, 40, 1)`. It launches 2560 groups of 64 threads: 163840 threads, one per pixel.

The third number is for volumes. If you do not use it, it is `1`. Never `0`: zero groups means doing nothing.

## The numbers of a thread

Each thread can know who it is in three ways:

| Number | Answers | Example: the thread of pixel (19, 10) |
| --- | --- | --- |
| Group number | Which group am I in? | 2, 1 |
| Number inside the group | What place do I have in my group? | 3, 2 |
| Global number | Who am I among all of them? | 19, 10 |

One calculation joins the three: `global = group × size + inside`. Check it: `2 × 8 + 3 = 19` and `1 × 8 + 2 = 10`.

**You will almost always use only the global one.** The other two are for special cases, but it helps to see them once.

## See them with your own eyes

This compute paints its own number in each cell. It uses a buffer of `512 × 320` cells as if it were an image. First create `CellGrid.cs`:

```csharp title="CellGrid.cs"
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ExpertShaders;

// A buffer used as a 512 x 320 image: one cell per pixel.
public static class CellGrid
{
    public const int Width = 512;
    public const int Height = 320;

    // Row by row: first the whole row 0, then the whole row 1...
    public static int Cell(int x, int y)
    {
        int cx = clamp(x, 0, Width - 1);
        int cy = clamp(y, 0, Height - 1);
        return cy * Width + cx;
    }
}
```

Memory is a list, not a picture. To find a pixel you have to skip the complete rows before it: `y * width + x`. Pixel `(3, 2)` is in cell `2 × 512 + 3 = 1027`.

Now create `ShowGroups.cs`:

```csharp title="ShowGroups.cs"
using System.Collections.Immutable;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.GlslSyntax;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ExpertShaders;

public struct GroupsSettings
{
    public float Time;
    public int View;       // ui: 0..2 default 0
}

// Each thread paints its cell with its own numbers. View 0: the group. View 1: the place inside the group. View 2: a made-up order.
public class ShowGroups
{
    [uniform, layout(0, 0)] protected GroupsSettings Settings;
    [buffer, layout(0, 1)] protected vec4[] Picture;

    [ShaderStage(Stage.Compute)]
    [layout_local_size(8, 8, 1)]
    public void Compute([gl_WorkGroupID] uvec3 group, [gl_LocalInvocationID] uvec3 inside, [gl_GlobalInvocationID] uvec3 id)
    {
        float random = Noise.Random(new vec3(group.X, group.Y, 1f));
        vec3 color = (0.5f + 0.5f * cos(new vec3(0f, 2.1f, 4.2f) + random * 6.2832f)) * 0.8f;

        // The first thread of each group stays white.
        if (inside.X == 0u && inside.Y == 0u) { color = new vec3(1f); }
        if (Settings.View == 1) { color = new vec3(inside.X / 7f, inside.Y / 7f, 0.3f); }
        if (Settings.View == 2) { color = color * step(fract(random - Settings.Time * 0.4f), 0.35f); }

        Picture[CellGrid.Cell((int)id.X, (int)id.Y)] = new vec4(color, 1f);
    }
}

public struct ZoomSettings
{
    public float Zoom;    // ui: 1..12 default 6
}

// Shows a buffer of colors as an image, enlarged so that you can tell the cells apart.
public class ShowCells : Canvas
{
    [uniform, layout(0, 1)] protected ZoomSettings Settings;
    [buffer, layout(0, 2)] protected ImmutableArray<vec4> Picture;

    [ShaderStage(Stage.Vertex)]
    public CanvasPixel Vertex([gl_VertexIndex] int index)
    {
        return Cover(index);
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(CanvasPixelIn pixel)
    {
        vec2 p = (Center(pixel.Uv) * 0.5f / Settings.Zoom + new vec2(0.8f, 0.5f)) * CellGrid.Height;
        vec4 c = Picture[CellGrid.Cell((int)floor(p.X), (int)floor(p.Y))];

        // Outside the image there are no cells.
        if (p.X < 0f || p.X >= CellGrid.Width) { return new vec4(0f, 0f, 0f, 1f); }

        // A thin line between cells, when they are large enough.
        vec2 joint = abs(fract(p) - 0.5f);
        float line = step(max(joint.X, joint.Y), 0.46f + 0.04f * step(Settings.Zoom, 3f));
        return new vec4(new vec3(c.X, c.Y, c.Z) * (0.35f + 0.65f * line), 1f);
    }
}
```

![One color per group, the place inside the group, and a run in an unknown order](../../assets/expert/grupos.jpg)

- **View 0.** Each color is a group of 8 × 8 threads. White is the first thread of each group.
- **View 1.** The color is the place inside the group. It repeats the same in all of them, because each group counts from zero.
- **View 2.** The groups light up in any order.

## See it

1. Choose `ShowGroups` and set **Compute groups** to `64`, `40` and `1`. In **Buffers**, set `Picture` to `163840`. Add `ShowCells`.
2. Change the first number to `32`. The right half is not calculated.
3. Change `View` and `Zoom`.

![Changing the groups and the three views](../../assets/expert/en/see-compute-groups.mp4)

## There is no order

This is the idea that prevents the most mistakes. **Threads do not run in order.** Thread 500 can finish before thread 3. The order can change on every frame and on every graphics card.

View 2 is a simulation so that you can picture it: the real GPU does not promise any order either.

That is why this code is wrong:

```csharp
Total[i] = Total[i - 1] + Values[i];
```

Thread `i` needs the result of thread `i - 1`, which may not have started. In a normal `for` it works, because each turn waits for the previous one. Here nobody waits.

The rule: **a thread can only read what was already written before this `Dispatch` started.**

## How to wait

Sometimes you need the result of other threads. The solution is to divide the work into **two computes**:

1. The first one writes all the results.
2. The second one reads them.

Between the two you have to tell the GPU: "do not start the second until the first finishes writing". That is a **barrier**.

- In Vulkan, Direct3D 12 and Metal with untracked resources, you place the barrier between the two calls.
- In WebGPU, Direct3D 11 and most engines, it is placed for you when one pass reads what another wrote.
- In the Shader Viewer, each pass waits for the previous one.

If you forget a barrier, the worst part is that **sometimes it works**. It fails on another graphics card, or in one frame out of a hundred. If you see a flicker that you cannot explain, look for a missing barrier first.

## Which group size to choose

| Work | Size |
| --- | --- |
| A list | `64` |
| An image | `8, 8` |
| A single calculation | `1` |

`64` threads per group works well on almost every graphics card. With `1`, the GPU reserves room for many threads and uses only one: it wastes almost everything. Use it only when there really is a single calculation to do.

In an image, `8 × 8` also adds up to 64, and the threads of a group read neighboring pixels. That data is together in memory, and you already know that this is fast.

## Reason before you go on

1. You have 5000 enemies and groups of 64. How many groups do you launch and how many threads are left over?
2. An image of 1920 × 1080 with groups of 8 × 8. What do you write in `Dispatch`?
3. Why can thread `i` not read what thread `i + 1` is writing?

Answers: 79 groups, and 56 threads are left over; `240, 135, 1`; because nobody knows which of the two goes first.

## Challenges

1. Paint a chessboard where each square is a group.
2. Make `ShowGroups` paint a circle. The threads outside must leave with `return`.

## Explain it yourself

Explain why there are two numbers, the one in the shader and the one in `Dispatch`, and not just one.
