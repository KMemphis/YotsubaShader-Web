---
title: Noise
summary: Create numbers that look random and change smoothly, so your effects stop looking perfect.
order: 12
---

**What you want to achieve:** irregular shapes. Fire, smoke, rust and cracks do not have straight edges.

**What do you need?** A number that changes from one place to another without a visible pattern, and that does it **without jumps**. That is called noise.

**What do I need for that?** Two pieces: numbers that look random and a way to join them smoothly.

## Piece 1: a number that looks random

The GPU has no real randomness, and that is good for us. If the number changed on every frame, the image would flicker. We need a function that gives **always the same number for the same place**, but one that has nothing to do with the number of the place next to it.

You get it by multiplying by odd numbers and keeping the decimals. That is what `Random` does. The values `0.1031` and `33.33` mean nothing: they were chosen because they give a good result.

## Piece 2: join the numbers smoothly

Divide space into cubes with sides of length 1, which we will call cells. `floor(p)` says which cell you are in, and `fract(p)` says which part of it.

Each corner of the cell has its random number. A cube has eight corners, so there are eight numbers. The value at your point is a mix of the eight, and the near corners count more.

Mixing is `mix`. It is done in three steps: four mixes in `X`, two in `Y` and one in `Z`. The line `f * f * (3f - 2f * f)` smooths the mix so the edges of the cells cannot be seen. It is the same calculation that `smoothstep` does inside.

## Piece 3: several layers

A single layer produces spots of the same size. In nature there are big shapes with medium details and small details. You get that by adding layers:

| Layer | Size of the spots | Strength |
| --- | --- | --- |
| 1 | Big | 0.5 |
| 2 | Half | 0.25 |
| 3 | A quarter | 0.125 |

At the end you divide by the sum of the strengths, so the result stays between `0` and `1`.

## The code

Create `Noise.cs`. It is a static class, without resources and without stages. Any shader can call it:

```csharp title="Noise.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace AdvancedShaders;

public static class Noise
{
    // A number between 0 and 1 that looks random. The same cell always gives the same number.
    public static float Random(vec3 cell)
    {
        vec3 p = fract(cell * 0.1031f);
        p = p + dot(p, new vec3(p.Y, p.Z, p.X) + 33.33f);
        return fract((p.X + p.Y) * p.Z);
    }

    // Mixes the numbers of the eight corners of the cell.
    public static float Smooth(vec3 p)
    {
        vec3 cell = floor(p);
        vec3 f = fract(p);
        vec3 u = f * f * (3f - 2f * f);

        float a = mix(Random(cell), Random(cell + new vec3(1f, 0f, 0f)), u.X);
        float b = mix(Random(cell + new vec3(0f, 1f, 0f)), Random(cell + new vec3(1f, 1f, 0f)), u.X);
        float c = mix(Random(cell + new vec3(0f, 0f, 1f)), Random(cell + new vec3(1f, 0f, 1f)), u.X);
        float d = mix(Random(cell + new vec3(0f, 1f, 1f)), Random(cell + new vec3(1f, 1f, 1f)), u.X);

        return mix(mix(a, b, u.Y), mix(c, d, u.Y), u.Z);
    }

    // Adds several layers of noise, each one smaller and weaker than the one before.
    public static float Layers(vec3 p, int amount)
    {
        float sum = 0f;
        float strength = 0.5f;
        float total = 0f;
        for (int i = 0; i < amount; i++)
        {
            sum += Smooth(p) * strength;
            total += strength;
            p = p * 2.03f + 17.1f;
            strength *= 0.5f;
        }
        return sum / total;
    }
}
```

And `ViewNoise.cs` to look at it:

```csharp title="ViewNoise.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace AdvancedShaders;

public struct NoiseSettings
{
    public float Scale;     // ui: 1..20 default 4
    public int Layers;        // ui: 1..6 default 1
}

public class ViewNoise : Scene
{
    [uniform, layout(0, 1)]
    protected NoiseSettings Settings;

    [ShaderStage(Stage.Vertex)]
    public Pixel Vertex(VertexIn vertex)
    {
        return Place(vertex.Position, vertex.Normal, vertex);
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelIn pixel)
    {
        float noise = Noise.Layers(pixel.Local * Settings.Scale, Settings.Layers);
        return new vec4(new vec3(noise), 1f);
    }
}
```

## See it in the Shader Viewer

1. Choose `ViewNoise` in the list and set the jar in **Shape**.
2. In **Uniforms**, raise `Layers` one by one. Each layer adds smaller details.
3. Move `Scale`. With a high value, the spots are smaller and there are more of them.

![Raise the layers of the noise and change its size](../../assets/advanced/en/see-noise.mp4)

![The jar with one, three and six layers of noise](../../assets/advanced/ruido.jpg)

The noise uses the 3D position and not the UV. That is why you see no cuts: two points that are together on the model have similar values, even if they are far apart in the texture.

Now you can complete the workshop. Add this line in `Workshop.cs`, after test `8`:

```csharp title="Workshop.cs"
        if (Settings.Test == 9) { number = Noise.Layers(p / width, 4); }
```

## Four ways to use noise

Learn these four. You will combine them in all the chapters that are left:

1. **As a mask.** `smoothstep(0.5f, 0.6f, noise)` creates spots with an edge.
2. **To break an edge.** `p.Y + (noise - 0.5f) * 0.3f` turns a straight height into an irregular line.
3. **As thin lines.** `1f - abs(noise * 2f - 1f)` is `1` exactly where the noise is `0.5`. With `pow` you get veins.
4. **In motion.** `Noise.Layers(p - new vec3(0f, Data.Time, 0f), 4)` makes the drawing rise.

The second one uses `noise - 0.5f` so the edge moves up and down by the same amount.

## Challenges

1. Stretch the noise: multiply `p` by `new vec3(6f, 1f, 6f)`. What material does it look like?
2. Make rust: mix the color of the sword with a brown, using the first way.
3. Read the noise at a point that another noise has moved: `Noise.Layers(p + Noise.Layers(p, 3), 4)`. Compare it with the normal one. You will see it again in the energy chapter.
