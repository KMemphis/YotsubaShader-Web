---
title: Mipmaps
summary: Smaller and smaller copies of a texture. The GPU chooses the right one using derivatives.
order: 8
---

**The problem:** a 512 × 512 texture on a floor looks good up close. From far away, it fills with dots that flicker when you move. The game is also slower.

## Why it happens

The points of a texture are called **texels**. From far away, a single pixel of the screen covers many texels. But the GPU reads only a few and ignores the rest. When the camera moves a little, it reads other ones, and the color jumps.

**What do I need?** The **average** color of all the texels that fit in the pixel.

**And for that?** Add them up. But in the distance there may be thousands, and doing that for each pixel would be extremely slow.

**Then what?** They are calculated before, only once. Copies of the texture are stored, each one half as wide and half as high as the previous one. Each texel of a copy is the average of four texels of the previous one. Those copies are the **mipmaps**.

| Level | Size | One texel sums up |
| --- | --- | --- |
| 0 | 512 × 512 | 1 texel |
| 1 | 256 × 256 | 4 |
| 2 | 128 × 128 | 16 |
| 3 | 64 × 64 | 64 |
| 9 | 1 × 1 | The whole image |

All the copies together take only one third more memory.

## Which level each pixel uses

**What do I need?** The level where a texel is the same size as a pixel.

**And for that?** I need to know how many texels one pixel covers. You already know how to calculate that: it is a **derivative**, that of the UVs multiplied by the size of the texture.

Each level cuts the size in half. So the question is: how many times do I have to divide by 2 to reach 1? That is `log2`:

| Texels per pixel | `log2` | Level |
| --- | --- | --- |
| 1 | 0 | 0 |
| 2 | 1 | 1 |
| 8 | 3 | 3 |
| 6 | 2.58 | Between 2 and 3: it mixes both |

When you write `texture(Floor, uv)`, the GPU does this calculation by itself. That is why that function only chooses the level in ⟦Fragment⟧: it needs the derivatives.

## The shader

This floor lets you see the level that each pixel chooses. Create `Mipmaps.cs`:

```csharp title="Mipmaps.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ExpertShaders;

public struct MipmapsSettings
{
    public int Mode;        // ui: 0..2 default 0
    public float Level;     // ui: 0..9 default 0
}

// A floor with a texture. 0: the GPU chooses the level, 1: always the level you say, 2: a color for each level.
public class Mipmaps : Canvas
{
    [uniform, layout(0, 1)] protected MipmapsSettings Settings;
    [layout(0, 2)] protected sampler2D Floor;

    [ShaderStage(Stage.Vertex)]
    public CanvasPixel Vertex([gl_VertexIndex] int index)
    {
        return Cover(index);
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(CanvasPixelIn pixel)
    {
        vec2 p = Center(pixel.Uv);
        float drop = max(0.35f - p.Y, 0.001f);
        vec2 uv = new vec2(p.X, 1f) / drop * 1.4f + new vec2(0f, Data.Time * 0.15f);

        // The same calculation the GPU does: how many texels a pixel covers, and its logarithm.
        vec2 dx = dFdx(uv) * 512f;
        vec2 dy = dFdy(uv) * 512f;
        float level = max(0.5f * log2(max(dot(dx, dx), dot(dy, dy))), 0f);

        vec4 c = textureGrad(Floor, fract(uv), dFdx(uv), dFdy(uv));
        vec3 color = new vec3(c.X, c.Y, c.Z);
        if (Settings.Mode == 1)
        {
            vec4 fixedLevel = textureLod(Floor, fract(uv), Settings.Level);
            color = new vec3(fixedLevel.X, fixedLevel.Y, fixedLevel.Z);
        }
        if (Settings.Mode == 2)
        {
            vec3 tone = 0.5f + 0.5f * cos(6.2832f * (floor(level) * 0.13f + new vec3(0f, 0.33f, 0.67f)));
            color = color * tone * 1.6f;
        }
        return new vec4(p.Y > 0.349f ? new vec3(0.03f, 0.04f, 0.07f) : color, 1f);
    }
}
```

There are three ways to read a texture, and it helps to know them all:

| Read | Who chooses the level | Where it is used |
| --- | --- | --- |
| `texture(t, uv)` | The GPU | The normal case in ⟦Fragment⟧ |
| `textureLod(t, uv, level)` | You | In ⟦Vertex⟧, in compute, or to blur |
| `textureGrad(t, uv, dx, dy)` | The GPU, with the derivatives you give it | When the UVs have jumps |

The last one solves a specific problem. `fract(uv)` jumps from 1 to 0 at each tile. At that jump the derivative is huge, the GPU chooses the smallest level, and a gray line appears. `textureGrad` receives the derivatives of `uv`, without the jump, and the line disappears.

![The floor with automatic levels, with a fixed level and with one color per level](../../assets/expert/mipmaps.jpg)

## See it

1. Choose `Mipmaps`. In **Textures**, choose an image from **Included** for `Floor`.
2. Set `Mode` to `1` and `Level` to `0`: this is how it would look without mipmaps. Press play and look at the horizon.
3. Raise `Level` to `5`: everything becomes blurry.
4. Set `Mode` to `2`. Each color is a level.

![Comparing the automatic level, the fixed level and the colors per level](../../assets/expert/en/see-mipmaps.mp4)

## Uses you may not expect

- **Blurring almost for free.** Reading a high level gives a blurry image with a single read. It works for reflections on rough materials and for menu backgrounds.
- **Average brightness of the screen.** The last level is a single texel with the average of the whole image. A game uses it to adjust the exposure.

## When to use them and when not to

| Use them | Do not use them |
| --- | --- |
| Textures on models and floors | Interface icons that are always seen at their own size |
| Images you want to read blurry | Textures that store exact data: the average of two values may make no sense |

In your engine, mipmaps are turned on when you import the texture. There is usually a box called *Generate mipmaps*. For the floor, also turn on **anisotropic filtering**: it reads several points along the direction in which the texture is squashed, and it looks sharp when seen from the side.

## Challenges

1. Make the level depend on the distance to the center of the screen: sharp in the center and blurry at the borders.
2. Add `1` to the automatic level. What do you gain and what do you lose?
3. Apply the same idea to the grid from chapter 4. Which part of that shader did the job of the last level?

## Explain it yourself

Explain why a **smaller** texture makes a distant object look **better**.
