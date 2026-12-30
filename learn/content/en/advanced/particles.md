---
title: Many particles
summary: Multiply the particle with instances and give each one its own behavior.
order: 19
---

**What you want to achieve:** hundreds of particles that rise in a spiral around an object.

**What it is for:** leveling up, healing, picking up a valuable object or charging an ability.

You already have the hard part: a beautiful particle. Now you have to answer a single question: **how are they different from each other?**

## From one to many

With instances, the GPU draws the rectangle as many times as you want. `[gl_InstanceIndex]` gives the number of each copy: `0`, `1`, `2`…

That number is the only thing that makes them different. **Everything else has to come from it.** That is what `RandomOf(number, seed)` is for: with the same number and the same seed it always gives the same value, and with another seed it gives a different one. This way each particle has its own values, and you do not have to store them anywhere.

| Seed | What it decides |
| --- | --- |
| 1 | At what pace it lives |
| 2 | At what moment of its life it starts |
| 3 | At what angle it is |
| 4 | How far from the center |
| 5 | How high it rises |
| 6 | What size it has |

Seed `2` is the most important one. Without it, all of them would be born at once and the effect would blink.

## The behavior

The movement is a function of `life`. The previous position is not stored: you calculate **where it is at this moment**.

"They rise in a spiral and get closer to the center" is three sentences:

- They rise: `height` grows with `life`.
- In a spiral: `angle` grows with `life`, and the position is `(cos(angle), sin(angle))` times the radius.
- They get closer to the center: `radius` goes down with `life`.

## Many small ones and a few big ones

The size uses `random * random * random`. A number between `0` and `1` multiplied by itself gets closer to `0`: with `0.5` it gives `0.125`. Most of them stay small and only a few are big. It looks much more natural than spreading the sizes evenly.

## The shader

Create `Rise.cs`. Look at how short it is, because the look is already in the base class:

```csharp title="Rise.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace AdvancedShaders;

public struct RiseSettings
{
    public float Scale;         // ui: 0.005..0.3 default 0.05
    public float Radius;          // ui: 0.2..2 default 1.1
    public float Turns;        // ui: 0..4 default 1.2
    public float Speed;      // ui: 0..1 default 0.3
    public vec4 YoungColor;      // ui: color default 0.45, 0.85, 1, 1
    public vec4 OldColor;      // ui: color default 0.6, 0.15, 1, 1
}

// Many particles that rise in a spiral. Draw it with Instances at 400 or more.
public class Rise : Particle
{
    [uniform, layout(0, 1)]
    protected RiseSettings Settings;

    [ShaderStage(Stage.Vertex)]
    public ParticlePixel Vertex(VertexIn vertex, [gl_InstanceIndex] int number)
    {
        float n = number;
        float pace = Settings.Speed * mix(0.6f, 1.4f, RandomOf(n, 1f));
        float life = fract(Data.Time * pace + RandomOf(n, 2f));

        // It rises in a spiral and gets closer to the center.
        float angle = RandomOf(n, 3f) * 6.2831853f + life * Settings.Turns * 6.2831853f;
        float radius = Settings.Radius * mix(0.35f, 1f, RandomOf(n, 4f)) * (1f - life * 0.6f);
        float height = -1f + life * mix(1f, 2.4f, RandomOf(n, 5f));
        vec3 center = new vec3(cos(angle) * radius, height, sin(angle) * radius);

        // Many small ones and a few big ones.
        float random = RandomOf(n, 6f);
        float scale = Settings.Scale * mix(0.3f, 1.8f, random * random * random);

        vec2 corner = new vec2(vertex.Position.X, vertex.Position.Y);
        return FaceCamera(center, corner, scale, n, vertex.Uv, new vec2(life, random));
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(ParticlePixelIn pixel)
    {
        vec3 light = Look(pixel.Uv, pixel.Life.X, Three(Settings.YoungColor), Three(Settings.OldColor));
        return new vec4(light, 1f);
    }
}
```

![Thirty, two hundred and seven hundred particles around the jar](../../assets/advanced/ascenso.jpg)

![The particles rising in a spiral](../../assets/advanced/particulas.mp4)

## See it

1. Choose `Realistic` with the jar and `ForScreen` at `0`.
2. Add `Rise`. In **Model**, choose **Rectangle**. In **Drawing**, set **Blending** to **Add**, uncheck **Depth test** and write `700` in **Instances**. Choose `star_06.png` in `Shape`. Until you choose the texture, the jar cannot be seen.
3. Add `Glow` and `Develop`.

![Add Rise to the jar and raise Instances from 30 to 700](../../assets/advanced/en/see-rise.mp4)

Start with `30` and go up little by little. You almost always need fewer than you think.

## Change the behavior, not the particle

With the same look you can make very different effects. Only the `center` lines change:

**Explosion.** Each particle goes in one direction and slows down:

```csharp
vec3 direction = normalize(new vec3(RandomOf(n, 3f), RandomOf(n, 4f), RandomOf(n, 5f)) - 0.5f);
vec3 center = direction * (sqrt(life) * 1.5f);
```

**Rain.** The height goes down and the place does not change:

```csharp
vec3 center = new vec3(RandomOf(n, 3f) * 4f - 2f, 1.5f - life * 3f, RandomOf(n, 4f) * 4f - 2f);
```

**Absorb energy.** It is the explosion the other way around: the radius goes from big to zero.

```csharp
vec3 center = direction * ((1f - life) * 1.5f);
```

## Challenges

1. Make fireflies: few, slow, with a path made of `sin` and `cos` at different paces.
2. Make the particles of an explosion fall. Hint: gravity subtracts `life * life` from the height.
3. Invent a movement with a sentence that has three verbs. Write one line for each verb.
