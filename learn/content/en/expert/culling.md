---
title: Drawing only what is seen
summary: A compute chooses the visible objects and writes how many to draw. The GPU reads that number and draws.
order: 20
---

**The problem:** a field has 16384 blades of grass, but the camera sees only part of it. The others are also calculated, and then the GPU drops them because they are outside the screen. It is wasted work.

This chapter joins what you already know: compute, atomic counters and vertex pulling.

## The idea

**What do I need?** To draw only the visible blades.

**And for that?** A list of them. You already know how to make it: each thread checks one blade and, if it is seen, asks for a cell with `atomicAdd`.

**And how many do I draw?** Here is the difficulty. The **GPU** knows the number, because it is in the counter. But the one that gives the order to draw is the **processor**. Bringing the number back takes several frames, and it would arrive old.

**The solution:** the processor does not say the number. It tells the GPU: "draw, and the number is written in this buffer". That is an **indirect draw**.

## The arguments buffer

A normal draw call has four numbers. In an indirect draw they are the same ones, stored in a buffer and in this order:

| Cell | Meaning | Who writes it |
| --- | --- | --- |
| 0 | Vertices per copy | Fixed: 6 |
| 1 | **How many copies** | The compute, with `atomicAdd` |
| 2 | First vertex | 0 |
| 3 | First copy | 0 |

The counter of the list **is** cell 1. When the compute finishes, the call is already prepared.

## Is this blade seen?

Multiply its center by the camera matrix. The result has four numbers, and a point is inside the screen if `X` and `Y` are between `-W` and `W`:

| X | W | Between -W and W? |
| --- | --- | --- |
| 2 | 5 | Yes: it is seen |
| 7 | 5 | No: it is to the right of the screen |

A **margin** is added. The center may be outside while the tip of the blade is still seen. Without a margin, the grass would appear and disappear at the borders.

The second test is the distance: what is very far away is not drawn.

## The shader

There are three steps. Create `Culling.cs`:

```csharp title="Culling.cs"
using System.Collections.Immutable;
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ExpertShaders;

public struct Copy
{
    public vec4 Location;      // xyz: center, w: size
}

public struct CullingData
{
    public mat4 ViewProjection;
    public vec4 CameraPosition;
    public float Time;
    public float Range;   // ui: 2..40 default 26
    public int Filter;     // ui: 0..1 default 1
}

// First step: sets the counter to zero. It is a separate compute so that it finishes before the next one starts.
public class ClearList
{
    [buffer, layout(0, 0)] protected uint[] Arguments;

    [ShaderStage(Stage.Compute)]
    [layout_local_size(1)]
    public void Compute()
    {
        Arguments[0] = 6u;    // vertices of each copy
        Arguments[1] = 0u;    // how many copies: the next step counts them
        Arguments[2] = 0u;    // first vertex
        Arguments[3] = 0u;    // first copy
    }
}

// Second step: 16384 candidates. Only the ones the camera can see go into the list.
public class ChooseVisible
{
    [uniform, layout(0, 0)] protected CullingData Data;
    [buffer, layout(0, 1)] protected uint[] Arguments;
    [buffer, layout(0, 2)] protected Copy[] Visible;

    [ShaderStage(Stage.Compute)]
    [layout_local_size(8, 8, 1)]
    public void Compute([gl_GlobalInvocationID] uvec3 id)
    {
        float x = (float)id.X - 64f;
        float z = (float)id.Y - 64f;
        float random = Noise.Random(new vec3(x, 5f, z));
        float high = 0.25f + 0.9f * random * random;
        vec3 center = new vec3((x + random * 0.7f) * 0.4f, -1f + high * 0.5f, (z + fract(random * 7f) * 0.7f) * 0.4f);

        if (Data.Filter == 1)
        {
            vec4 c = Data.ViewProjection * new vec4(center, 1f);
            float margin = high * 2f;
            bool inside = c.W > -margin && abs(c.X) < c.W + margin && abs(c.Y) < c.W + margin;
            vec3 camera = new vec3(Data.CameraPosition.X, Data.CameraPosition.Y, Data.CameraPosition.Z);
            if (!inside || distance(camera, center) > Data.Range) { return; }
        }

        // atomicAdd returns the number that was there: each thread gets a different cell.
        uint cell = atomicAdd(ref Arguments[1], 1u);
        Copy copy;
        copy.Location = new vec4(center, high);
        Visible[(int)cell] = copy;
    }
}

public struct GrassSettings
{
    public float Time;
    public float Wind;    // ui: 0..1 default 0.35
}

public struct GrassPixel
{
    [gl_Position] public vec4 Screen;
    [location(0)] public vec3 Color;
}

public struct GrassPixelIn
{
    [location(0)] public vec3 Color;
}

// Third step: draws the list. The shape of each blade is made up from the vertex number.
public class DrawVisible : Scene
{
    [uniform, layout(0, 1)] protected GrassSettings Settings;
    [buffer, layout(0, 2)] protected ImmutableArray<Copy> Visible;

    [ShaderStage(Stage.Vertex)]
    public GrassPixel Vertex([gl_VertexIndex] int vertex, [gl_InstanceIndex] int which)
    {
        vec4 l = Visible[which].Location;

        float x = vertex == 1 || vertex == 2 || vertex == 4 ? 1f : -1f;
        float y = vertex == 2 || vertex == 4 || vertex == 5 ? 1f : 0f;
        float turn = Noise.Random(new vec3(l.X * 9f, 2f, l.Z * 9f)) * 6.2832f;
        float wind = sin(Settings.Time * 1.6f + l.X * 0.8f + l.Z * 0.5f) * Settings.Wind;

        vec3 point = new vec3(l.X, -1f, l.Z);
        point += new vec3(cos(turn), 0f, sin(turn)) * (x * 0.035f * (1f - y * 0.85f));
        point += new vec3(wind * l.W * y * 0.6f, l.W * y, 0.25f * l.W * y * cos(turn));

        GrassPixel o;
        o.Screen = Data.ViewProjection * new vec4(point, 1f);
        vec3 spike = mix(new vec3(0.15f, 0.75f, 0.55f), new vec3(0.95f, 0.8f, 0.35f), Noise.Smooth(new vec3(l.X * 0.5f, 0f, l.Z * 0.5f)));
        o.Color = mix(new vec3(0.01f, 0.05f, 0.06f), spike, y);
        return o;
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(GrassPixelIn pixel)
    {
        return new vec4(pow(pixel.Color, new vec3(1f / 2.2f)), 1f);
    }
}
```

1. `ClearList` sets the counter to zero. It is a separate compute so that it finishes first.
2. `ChooseVisible` tests the 16384 candidates and fills the list.
3. `DrawVisible` reads the list with vertex pulling.

![The grass seen from the camera](../../assets/expert/culling.jpg)

## See it

You can use the indirect draw in the Shader Viewer too. In **Drawing**, the **Indirect draw** list says which buffer the four numbers come from.

1. Choose `ClearList`.
2. Add `ChooseVisible`, with **Compute groups** at `16`, `16` and `1`, and `16384` in the `Visible` buffer.
3. Add `DrawVisible`. In **Indirect draw**, choose **Arguments of ClearList**. The **Vertices** and **Instances** fields disappear, because now those numbers are in the buffer. Turn on **Depth test** too, so that the near grass covers the distant grass.
4. Lower `Range`. The distant grass disappears.
5. Set `Filter` to `0` and back to `1`. The image is almost the same: what changes is the work.

![Building the three steps and changing the range](../../assets/expert/en/see-culling.mp4)

From the camera of the video, the GPU draws these copies:

| Settings | Copies it draws |
| --- | --- |
| `Filter` at `0` | 16384 |
| `Filter` at `1`, `Range` at `26` | 3081 |
| `Filter` at `1`, `Range` at `7` | 240 |

The processor always gives the same order. The one that changes the number is the compute. Here each blade has only 6 vertices and little time is saved. With plants of hundreds of triangles, removing four out of every five copies makes a big difference.

## In your game

This is the order in C#. The names change with the engine, but the steps are the same:

```csharp
Dispatch(clearList, 1, 1, 1);
Barrier(arguments);
Dispatch(chooseVisible, 16, 16, 1);
Barrier(arguments, visible);
DrawIndirect(drawVisible, arguments);
```

When you create the arguments buffer you have to say that it will be used for drawing. In Vulkan it is `IndirectBuffer`, in WebGPU `Indirect`, and in Direct3D 12 a state called `IndirectArgument`. If you forget, the call gives an error.

| API | Call |
| --- | --- |
| Vulkan | `vkCmdDrawIndirect` |
| Direct3D 11 | `DrawInstancedIndirect` |
| Direct3D 12 | `ExecuteIndirect` |
| Metal | `drawPrimitives` with `indirectBuffer` |
| WebGPU | `drawIndirect` |

Notice that `DrawVisible` does not know how many blades there are. It does not need to: the GPU already receives the exact number.

There is also an **indirect dispatch**: one compute decides how many groups the next one launches. It is useful to work only with the particles that are alive.

## One step further

- **Covered objects.** Store the depth of the previous frame with mipmaps that keep the farthest value. An object that is behind that value is not seen. With a single read you drop a whole building.
- **Level of detail.** The compute can split the objects into several lists: near ones with many triangles, far ones with few.

Together, these ideas are called **GPU-driven rendering**. This is how current games draw whole cities and forests.

## When to use it and when not to

| Use it | Do not use it |
| --- | --- |
| Thousands of copies of the same thing | Fifty objects: the processor filters them in a moment |
| The GPU is the one that knows how many there are | The work is in the pixels, not in the vertices |

## Challenges

1. Make two lists: near grass with 6 vertices and far grass with 3.
2. Drop the blades inside a circle that moves, as if someone were stepping on them.
3. Count how many pass and draw it as a bar.

## Explain it yourself

Explain why the processor cannot ask how many blades are seen and then draw them.
