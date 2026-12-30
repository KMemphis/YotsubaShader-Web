---
title: Compute with images
summary: Each thread reads its neighbors and writes the result somewhere else. With a very simple rule, living shapes grow.
order: 17
---

**The problem:** you want a stain to grow by itself on a shield or a wall: coral, moss, corruption, frost. Each point has to look at its neighbors and decide what to do.

**What is new in this chapter:** now a thread does read the cells **of others**. And that brings a danger.

## The danger

Suppose there is a single buffer. Each thread reads its neighbors and writes its result in the same buffer:

| | Cell 4 | Cell 5 |
| --- | --- | --- |
| Before | 10 | 20 |
| Thread 4 writes the average of the two | **15** | 20 |
| Thread 5 reads cell 4 | 10 or 15? | |

Thread 5 may read the old number or the new one. It depends on who got there first, and you already know that there is no order. The result changes from one frame to another.

**The solution: two buffers.** One is only read and the other is only written. That way every thread reads the old numbers, and nobody sees a half-finished result. Afterwards the new one is copied over the old one, or the two are swapped.

This swap is called **ping-pong**. In chapter 21 you will do it with textures. With buffers it is the same idea.

## The numbers of the neighbors

A cell has eight neighbors. The four sides are closer than the four corners, and that is why they weigh more: `0.2` for each side and `0.05` for each corner. In total they add up to `1`, so the result is an **average**.

If you subtract the cell's own value from the average, you know whether the neighbors have more than you or less:

| Me | Average of the neighbors | Subtraction | What happens |
| --- | --- | --- | --- |
| 0.2 | 0.6 | 0.4 | It comes to me from outside |
| 0.5 | 0.5 | 0 | Nothing |
| 0.9 | 0.3 | -0.6 | It leaves me |

That subtraction is **diffusion**: everything tends to spread out. You will also use it for heat, smoke and water waves.

## Two substances

The shape comes from two substances, A and B, and four rules:

1. A and B spread to their neighbors. A spreads twice as fast.
2. Where there is A and a lot of B, the A turns into B.
3. A is added little by little everywhere.
4. B disappears little by little.

No rule says "draw a ring". The rings, the spots and the mazes appear by themselves. It is called **reaction-diffusion**, and changing two numbers, `Feed` and `Kill`, changes the shape completely.

## The shader

It has three parts: calculate, copy and show. Create `Coral.cs`:

```csharp title="Coral.cs"
using System.Collections.Immutable;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.GlslSyntax;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ExpertShaders;

public struct ReactionSettings
{
    public float Time;
    public float Feed;   // ui: 0.01..0.09 default 0.037
    public float Kill;     // ui: 0.04..0.07 default 0.06
}

// Reaction and diffusion: two substances that spread and transform. A and B are read from one buffer and written to the other.
public class Reaction
{
    [buffer, layout(0, 0)] protected vec2[] Cells;
    [buffer, layout(0, 1)] protected vec2[] Next;
    [uniform, layout(0, 2)] protected ReactionSettings Settings;

    private vec2 Neighbors(int x, int y)
    {
        vec2 cross4 = Cells[CellGrid.Cell(x - 1, y)] + Cells[CellGrid.Cell(x + 1, y)] + Cells[CellGrid.Cell(x, y - 1)] + Cells[CellGrid.Cell(x, y + 1)];
        vec2 corners4 = Cells[CellGrid.Cell(x - 1, y - 1)] + Cells[CellGrid.Cell(x + 1, y - 1)] + Cells[CellGrid.Cell(x - 1, y + 1)] + Cells[CellGrid.Cell(x + 1, y + 1)];
        return cross4 * 0.2f + corners4 * 0.05f;
    }

    [ShaderStage(Stage.Compute)]
    [layout_local_size(8, 8, 1)]
    public void Compute([gl_GlobalInvocationID] uvec3 id)
    {
        int x = (int)id.X;
        int y = (int)id.Y;
        vec2 c = Cells[CellGrid.Cell(x, y)];
        vec2 v = Neighbors(x, y);

        // At the start, the buffer is full of zeros: the first spots of B are born here.
        if (Settings.Time < 0.1f || c.X + c.Y < 0.00001f)
        {
            float seed = step(0.985f, Noise.Random(new vec3(floor(x / 6f), floor(y / 6f), 1f)));
            Next[CellGrid.Cell(x, y)] = new vec2(1f, seed);
            return;
        }

        float a = 1f - c.X;
        float reaction = c.X * c.Y * c.Y;
        float nx = c.X + (v.X - c.X) - reaction + Settings.Feed * a;
        float ny = c.Y + 0.5f * (v.Y - c.Y) + reaction - (Settings.Feed + Settings.Kill) * c.Y;
        Next[CellGrid.Cell(x, y)] = clamp(new vec2(nx, ny), new vec2(0f), new vec2(1f));
    }
}

// Copies the result to the buffer that is read. That way the next step reads finished numbers.
public class PassReaction
{
    [buffer, layout(0, 0)] protected vec2[] Cells;
    [buffer, layout(0, 1)] protected ImmutableArray<vec2> Next;

    [ShaderStage(Stage.Compute)]
    [layout_local_size(8, 8, 1)]
    public void Compute([gl_GlobalInvocationID] uvec3 id)
    {
        int c = CellGrid.Cell((int)id.X, (int)id.Y);
        Cells[c] = Next[c];
    }
}

public class ShowReaction : Canvas
{
    [buffer, layout(0, 1)] protected ImmutableArray<vec2> Next;

    [ShaderStage(Stage.Vertex)]
    public CanvasPixel Vertex([gl_VertexIndex] int index)
    {
        return Cover(index);
    }

    // Mixes the four nearest cells, just as a sampler does with a texture.
    private float Read(vec2 uv)
    {
        vec2 p = uv * new vec2(CellGrid.Width, CellGrid.Height) - 0.5f;
        vec2 f = fract(p);
        int x = (int)floor(p.X);
        int y = (int)floor(p.Y);
        float bottom = mix(Next[CellGrid.Cell(x, y)].Y, Next[CellGrid.Cell(x + 1, y)].Y, f.X);
        float up = mix(Next[CellGrid.Cell(x, y + 1)].Y, Next[CellGrid.Cell(x + 1, y + 1)].Y, f.X);
        return mix(bottom, up, f.Y);
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(CanvasPixelIn pixel)
    {
        vec2 t = 1.2f / new vec2(CellGrid.Width, CellGrid.Height);
        vec2 uv = new vec2(pixel.Uv.X, Center(pixel.Uv).Y * 0.5f + 0.5f);    // row 0 is at the bottom
        float h = Read(uv);
        float dx = Read(uv + new vec2(t.X, 0f)) - Read(uv - new vec2(t.X, 0f));
        float dy = Read(uv + new vec2(0f, t.Y)) - Read(uv - new vec2(0f, t.Y));

        // The amount of substance is the height: its change gives the normal, and the normal gives the light.
        vec3 n = normalize(new vec3(-dx * 3f, -dy * 3f, 0.35f));
        vec3 l = normalize(new vec3(-0.5f, 0.7f, 0.6f));
        float light = max(dot(n, l), 0f);
        float shine = pow(max(dot(n, normalize(l + new vec3(0f, 0f, 1f))), 0f), 50f);
        vec3 coral = mix(new vec3(0.9f, 0.2f, 0.35f), new vec3(1f, 0.75f, 0.45f), smoothstep(0.2f, 0.4f, h));
        vec3 tone = mix(new vec3(0.02f, 0.05f, 0.12f), coral, smoothstep(0.08f, 0.25f, h));
        return new vec4(pow(tone * (0.25f + light) + shine * 0.7f * smoothstep(0.1f, 0.3f, h), new vec3(1f / 2.2f)), 1f);
    }
}
```

`CellGrid.Cell` limits the coordinates with `clamp`. Without that, a thread at the border would read outside the buffer. The number that comes out depends on the graphics card. **Always check the borders.**

`ShowReaction` uses the amount of B as a **height**. Subtracting the neighboring heights gives a slope, and the slope gives the light. It is the same idea as the normals in chapter 13.

![The reaction after a few seconds](../../assets/expert/coral.jpg)

## See it

1. Choose `Reaction`. Set **Compute groups** to `64`, `40` and `1`. In **Buffers**, set `Cells` and `Next` to `163840`.
2. Add `PassReaction` with the same **Compute groups**. For both buffers, choose **Shared with Reaction**.
3. Add `ShowReaction`. For `Next`, choose **Shared with Reaction** too.
4. Press play and wait a few seconds.
5. Change `Kill` to `0.063` and then `Feed` to `0.055`.

![Connecting the three passes and changing Feed and Kill](../../assets/expert/en/see-compute-images.mp4)

| Feed | Kill | What appears |
| --- | --- | --- |
| 0.037 | 0.06 | Rings that divide |
| 0.055 | 0.062 | Maze |
| 0.03 | 0.062 | Dots |

## Buffer or texture

In this chapter the image is in a buffer. You can also write to a **texture** from a compute. It is called a storage texture.

| | Buffer | Texture |
| --- | --- | --- |
| Reading between two pixels | You calculate it | The sampler does it for free |
| Reading neighbors | Good horizontally, worse vertically | Good in both directions |
| Storing structs | Yes | No: up to four numbers |

For image effects in your game, use a texture. Here we use a buffer because it works the same on every graphics card and you can see clearly which cell each thread touches.

## When to use it and when not to

| Use compute for an image | Use a full-screen pass |
| --- | --- |
| You have to do many steps per frame | It is a single step |
| The simulation has its own size | The result is the size of the screen |
| A thread writes in several places | Each pixel writes only its own |

## Challenges

1. Make the coral grow only inside a circle. Use `Shapes.Circle`.
2. Write the **game of life**: each cell lives or dies according to how many living neighbors it has.
3. Use the reaction as a mask for the corruption effect of a model.

## Explain it yourself

Explain why the result can be different each time with a single buffer, even though the code is the same.
