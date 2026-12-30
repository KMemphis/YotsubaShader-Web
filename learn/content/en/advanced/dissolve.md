---
title: Disappear and appear
summary: Remove pixels with noise so an object dissolves, and turn the idea around to summon it.
order: 13
---

**What you want to achieve:** a defeated enemy that falls apart with a burning edge, and a summoned creature that appears from the floor.

**What it is for:** removing an object all at once looks like a mistake. These effects explain what happened.

## Dissolve

1. What do I want to see? Irregular holes that grow until nothing is left, with a burning edge.
2. What do the holes depend on? On an irregular drawing and on how far the effect has advanced.
3. What data? The noise and a value `Progress` from the game.
4. Which function? A comparison: the pixel is removed if `noise < limit`.
5. What do I do with it? Remove it with `discard()`.

The key is a subtraction:

```csharp
float left = noise - limit;
```

That number answers two questions at once. **If it is negative**, the pixel is removed. **If it is positive and small**, the pixel is right next to a hole, and that is where the burning edge goes.

Keep this idea, because it works for many effects: **a subtraction with a limit tells you which side you are on and how far you are from the edge.**

Create `Dissolve.cs`:

```csharp title="Dissolve.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace AdvancedShaders;

public struct DissolveSettings
{
    public float Progress;         // ui: 0..1 default 0.45
    public float Scale;         // ui: 1..12 default 3.5
    public float Edge;          // ui: 0.005..0.2 default 0.05
    public vec4 EdgeColor;      // ui: color default 1, 0.35, 0.05, 1
}

public class Dissolve : Material
{
    [uniform, layout(0, 1)]
    protected DissolveSettings Settings;

    [ShaderStage(Stage.Vertex)]
    public Pixel Vertex(VertexIn vertex)
    {
        return Place(vertex.Position, vertex.Normal, vertex);
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelIn pixel)
    {
        float noise = Noise.Layers(pixel.Local * Settings.Scale, 4);
        float limit = mix(0.15f, 0.85f, Settings.Progress);
        float left = noise - limit;

        vec3 light = Illuminate(pixel, ReadNormal(pixel, 1f));

        float near = 1f - smoothstep(0f, Settings.Edge, left);
        light += Three(Settings.EdgeColor) * (near * near * 12f);

        if (left < 0f)
        {
            discard();
        }

        return new vec4(light, 1f);
    }
}
```

The limit goes from `0.15` to `0.85`, and not from `0` to `1`, because noise with several layers almost never reaches the extremes. This way the effect uses the whole range of `Progress`.

`discard()` throws the pixel away: it writes neither color nor depth, and you see what is behind. It is at the end because `ReadNormal` uses `dFdx`, which needs the neighboring pixels to keep calculating.

The edge multiplies the color by `12`. That is much more than `1`, and that is why `Glow` finds it and spreads it.

### See it in the Shader Viewer

1. Choose `Dissolve` in the list and set the dragon in **Shape**.
2. Add `Glow` and `Develop` with **+**.
3. Press `Dissolve` in the **Passes** row.
4. In **Uniforms**, take `Progress` from `0` to `1`.

![Dissolve the dragon by moving Progress](../../assets/advanced/en/see-dissolve.mp4)

![The dragon dissolving at three moments](../../assets/advanced/disolver.jpg)

## Materialize

Now you will change two answers and get another effect:

- **What does it depend on?** On the height, as well as the noise. The creature appears from bottom to top.
- **What do I do with it?** Two things: change the light and move the vertices. The part that is forming swells.

`Energy` is the main mask. It is `0` where the creature is already formed, `1` where there is nothing yet, and a value in between in the band that is being created.

Create `Materialize.cs`:

```csharp title="Materialize.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace AdvancedShaders;

public struct MaterializeSettings
{
    public float Progress;         // ui: 0..1 default 0.55
    public float Band;         // ui: 0.02..0.6 default 0.3
    public float Expansion;      // ui: 0..0.6 default 0.18
    public vec4 EnergyColor;    // ui: color default 0.1, 0.65, 1, 1
}

public class Materialize : Material
{
    [uniform, layout(0, 1)]
    protected MaterializeSettings Settings;

    // 0 below the band, 1 above it and a gradual change in between.
    protected float Energy(vec3 p)
    {
        float height = mix(-1.3f, 1.3f, Settings.Progress);
        float offset = (Noise.Layers(p * 3f, 3) - 0.5f) * 0.4f;
        return smoothstep(height - Settings.Band, height + Settings.Band, p.Y + offset);
    }

    [ShaderStage(Stage.Vertex)]
    public Pixel Vertex(VertexIn vertex)
    {
        vec3 p = vertex.Position;
        float energy = Energy(p);
        float wobble = Noise.Smooth(p * 6f + new vec3(0f, Data.Time * 1.5f, 0f));

        vec3 moved = p + vertex.Normal * (energy * wobble * Settings.Expansion);
        Pixel pixel = Place(moved, vertex.Normal, vertex);
        pixel.Local = p;
        return pixel;
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelIn pixel)
    {
        float energy = Energy(pixel.Local);
        float noise = Noise.Layers(pixel.Local * 7f + new vec3(0f, -Data.Time * 0.4f, 0f), 3);
        float left = noise - energy * 0.85f;

        vec3 n = ReadNormal(pixel, 1f);
        vec3 light = Illuminate(pixel, n);

        float nv = Saturate(dot(n, ToCamera(pixel.Point)));
        float rim = pow(1f - nv, 2f);
        float near = 1f - smoothstep(0f, 0.12f, left);

        vec3 color = Three(Settings.EnergyColor);
        vec3 shine = color * (near * near * 4f + rim * 1.6f + 0.06f);
        light = mix(light, shine, energy) + color * (near * near * 6f * Saturate(energy * 4f));

        if (left < 0f)
        {
            discard();
        }

        return new vec4(light, 1f);
    }
}
```

`Energy` is called from `Vertex` and from `Fragment`. The two stages need the same answer, so the calculation goes in a function.

Do the same steps with `Materialize`: the dragon in **Shape**, `Glow` and `Develop` with **+**, and then move `Progress`.

![Form the dragon by moving Progress](../../assets/advanced/en/see-materialize.mp4)

![The dragon forming from below](../../assets/advanced/materializar.jpg)

## In a game

| Moment | Shader | What the game does |
| --- | --- | --- |
| An enemy dies | `Dissolve` | Takes `Progress` from `0` to `1` and then removes the object |
| A creature appears | `Materialize` | Takes `Progress` from `0` to `1` and then changes to `Realistic` |
| An object teleports | Both | One where it leaves and the other where it arrives |

## Challenges

1. Dissolve from the point where the enemy was hit. Hint: add the distance to that point to the noise.
2. Burn paper: change the edge to three colors, yellow, orange and black, depending on `left`.
3. Make the object fall apart in squares. Hint: round the position with `floor(p * 20f) / 20f` before you read the noise.
