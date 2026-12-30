---
title: Randomness and accumulation
summary: Calculate a little on each frame, change the randomness and average with the previous ones. It is the base of modern images.
order: 24
---

**The problem:** soft shadows, volumes and reflections need many reads per pixel. There is no time for all of them in a single frame.

## The idea

**What do I need?** 100 reads per pixel.

**Do they have to be now?** No. The next frame will be almost the same as this one.

**So:** do a few on each frame, in **different** places each time, and average them with the previous ones.

| Frame | Reads on this frame | Accumulated reads |
| --- | --- | --- |
| 1 | 12 | 12 |
| 2 | 12 | 24 |
| 8 | 12 | 96 |

In eight frames, less than a seventh of a second, you are almost at 100.

## An average without storing all the images

You do not need to store the last hundred. One is enough:

```csharp
average = mix(average, now, 0.08f);
```

The average gets 8 % closer to the new image each time. The old ones weigh less and less and disappear by themselves.

| `Fresh` | Similar to averaging | Result |
| --- | --- | --- |
| 1 | 1 image | All the grain |
| 0.2 | about 9 | Little grain |
| 0.08 | about 24 | Almost clean |
| 0.02 | about 99 | Clean, but it takes long to change |

The texture of the average uses the ping-pong from chapter 21: the shader reads its own previous image.

## The trails

If something moves, the average mixes the place where it was with the place where it is. A trail remains.

**What do I need?** To know whether the stored color is still possible here.

**And how do I know?** I look at the nine pixels around in the new image. If the stored color is darker than all of them or brighter than all of them, it no longer belongs here. Then I **limit** it to that range.

| Colors around | Stored | Used |
| --- | --- | --- |
| Between 0.2 and 0.5 | 0.4 | 0.4 |
| Between 0.2 and 0.5 | 0.9 | 0.5: it was a trail |

## The shader

Create `Accumulate.cs`:

```csharp title="Accumulate.cs"
using System.Collections.Immutable;
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ExpertShaders;

public struct AccumulateSettings
{
    public float Fresh;     // ui: 0.02..1 default 0.08
    public int Frame;
}

// Mixes the new frame with the average of the previous ones. The noise goes away; what does not change stays.
public class Accumulate : Canvas
{
    [uniform, layout(0, 1)] protected AccumulateSettings Settings;
    [layout(0, 2)] protected sampler2D Scene;
    [layout(0, 3)] protected sampler2D Average;

    [ShaderStage(Stage.Vertex)]
    public CanvasPixel Vertex([gl_VertexIndex] int index)
    {
        return Cover(index);
    }

    private vec3 Read(vec2 uv)
    {
        vec4 c = textureLod(Scene, uv, 0f);
        return new vec3(c.X, c.Y, c.Z);
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(CanvasPixelIn pixel)
    {
        vec2 t = 1f / Data.Resolution;
        vec3 now = Read(pixel.Uv);
        vec3 lowest = now;
        vec3 highest = now;
        for (int y = -1; y <= 1; y++)
        {
            for (int x = -1; x <= 1; x++)
            {
                vec3 v = Read(pixel.Uv + new vec2(x, y) * t);
                lowest = min(lowest, v);
                highest = max(highest, v);
            }
        }

        // The average cannot leave the range of the colors around it: that way it leaves no trails.
        vec4 p = textureLod(Average, pixel.Uv, 0f);
        vec3 before = clamp(new vec3(p.X, p.Y, p.Z), lowest, highest);
        float part = Settings.Frame < 2 ? 1f : Settings.Fresh;
        return new vec4(mix(before, now, part), 1f);
    }
}
```

![The nebula with 12 steps: a single image and the average](../../assets/expert/acumular.jpg)

## See it

1. Choose `Nebula` and set `Steps` to `12`.
2. Add `Accumulate`. For `Scene`, choose the first pass. For `Average`, choose `2. Accumulate (previous frame)`.
3. Press play. Set `Fresh` to `1` and then to `0.08`.
4. Set `Fresh` to `0.02`: the image is clean, but the movement drags.

![Connecting the average and moving Fresh](../../assets/expert/en/see-accumulate.mp4)

The grain of `Nebula` depends only on the place of the pixel. For the average to work better, the randomness has to change on every frame. That is the first challenge.

## Which randomness to use

Not all randomness is the same. With truly random numbers, some pixels come out together and others apart, and you see stains.

| Randomness | Where it appears | Look |
| --- | --- | --- |
| `Noise.Random` | Choosing the color of a cell | Irregular stains |
| `52.9829 * fract(...)` | Shadows and volumes in this tutorial | Neighbors are always different: very fine grain |
| **Blue noise** texture | Many games | The grain you notice the least |

The second one is called *interleaved gradient noise*, and it only costs one line.

## When the camera moves

In a game the camera is almost never still, and the average would read the wrong place. This is solved by storing a **motion vector** per pixel: where this point was in the previous frame. Then you read the average **there**. It is the same question as in the fluids: where does what is here come from?

With this you understand several famous acronyms:

- **TAA** smooths the edges: it moves the camera less than a pixel on each frame and averages.
- **DLSS, FSR and XeSS** draw at a smaller size and complete the details with the previous frames.
- **Real-time ray tracing**: one or two rays per pixel, and the rest comes from the past.

## When to use it and when not to

| Use it | Do not use it |
| --- | --- |
| The effect needs many samples | The image changes completely each time |
| The result changes slowly | Text and interface: they must be sharp from the first moment |

## Challenges

1. Add `Frame` to `Nebula` and make the start of each ray change. Hint: add `Frame * 0.618f` inside `fract`.
2. Make `Fresh` larger where the image changed a lot.
3. Apply `Accumulate` to the shadows with `4` reads.

## Explain it yourself

Explain why the grain disappears when you average, and why the randomness has to change on every frame.
