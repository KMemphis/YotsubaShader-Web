---
title: Clouds and volumes
summary: A ray that goes through the smoke, adds light at each step and loses transparency.
order: 23
---

**The problem:** a cloud has no surface. There is no point where the ray hits. You can go inside it, and part of the light goes through it.

## The idea

In chapter 6, the ray moved until it touched something. Here it **goes in and continues**. At each step you have to answer three questions:

1. How much cloud is there at this point?
2. How much light reaches it?
3. How much does it cover what is behind?

You keep two counts. `sum` is the light that has already reached the camera. `passing` is how much of what is behind can still be seen: it starts at `1` and goes down.

## How much a piece of cloud covers

You already know the function: `exp(-amount)`. With each piece, a part of what remained passes through:

| Piece | Amount | Lets through | `passing` |
| --- | --- | --- | --- |
| 1 | 0.5 | 0.61 | 0.61 |
| 2 | 0.5 | 0.61 | 0.37 |
| 3 | 0.5 | 0.61 | 0.22 |

Three pieces of `0.5` give the same as one of `1.5`: `exp(-1.5)` is `0.22`. That is why the result hardly changes if you use more or fewer steps, as long as each step takes its own length into account. This rule is called **Beer's law**.

The light of each piece is multiplied by `passing`. A piece at the back adds little, because what is in front covers it.

## The light inside the cloud

To know how much light reaches a point you would have to send another ray to the sun and measure how much cloud there is on the way. With 48 steps per ray and another 48 per step, that would be more than two thousand calculations per pixel.

The shader measures only **two points** in the direction of the light. It is little, but it is enough to make one side bright and the other dark, and that is what gives the volume.

## The shape

The density is a noise with an amount subtracted from it. `Coverage` decides how much. Whatever is below zero is empty air, and that is how the gaps appear.

## The stairs

With few steps you see layers, because all the rays measure at the same distances. You already used the solution in the shadows: **each pixel starts at a slightly different place**. The layers become a fine grain.

## The shader

Create `Clouds.cs`:

```csharp title="Clouds.cs"
using System.Collections.Immutable;
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ExpertShaders;

public struct CloudSettings
{
    public int Steps;       // ui: 8..96 default 48
    public float Density;  // ui: 0..4 default 1.2
    public float Coverage; // ui: 0..1 default 0.4
    public int Random;        // ui: 0..1 default 1
}

// A nebula: the ray moves through the volume, and at each step it adds light and loses transparency.
public class Nebula : Canvas
{
    [uniform, layout(0, 1)] protected CloudSettings Settings;

    [ShaderStage(Stage.Vertex)]
    public CanvasPixel Vertex([gl_VertexIndex] int index)
    {
        return Cover(index);
    }

    private float Density(vec3 p, int detail)
    {
        float shape = 1f - length(p * new vec3(0.62f, 1.05f, 0.62f));
        float n = Noise.Layers(p * 2.4f + new vec3(0f, -Data.Time * 0.08f, Data.Time * 0.05f), detail);
        return clamp((n - 1f + Settings.Coverage + shape * 0.45f) * 2.6f, 0f, 1f) * smoothstep(0f, 0.35f, shape);
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(CanvasPixelIn pixel, [gl_FragCoord] vec4 place)
    {
        vec2 q = Center(pixel.Uv);
        float turn = Data.Time * 0.12f;
        vec2 o = Shapes.Rotate(new vec2(0f, -3.2f), turn);
        vec2 d = Shapes.Rotate(new vec2(q.X * 0.62f, 1f), turn);
        vec3 origin = new vec3(o.X, 0f, o.Y);
        vec3 ray = normalize(new vec3(d.X, q.Y * 0.62f, d.Y));

        float stride = 3.4f / Settings.Steps;
        // Each pixel starts at a different point: the layers of the volume no longer look like steps.
        float start = fract(52.9829f * fract(dot(new vec2(place.X, place.Y), new vec2(0.06711f, 0.00584f))));
        float t = 1.5f + (Settings.Random == 1 ? start * stride : 0f);

        vec3 lightDir = normalize(new vec3(0.7f, 0.6f, -0.4f));
        vec3 sum = new vec3(0f);
        float passing = 1f;
        for (int i = 0; i < Settings.Steps; i++)
        {
            vec3 p = origin + ray * t;
            float c = Density(p, 4);
            if (c > 0.005f)
            {
                float ahead = Density(p + lightDir * 0.18f, 2) + Density(p + lightDir * 0.42f, 2);
                float light = exp(-ahead * 3f);
                vec3 inside = mix(new vec3(0.1f, 0.25f, 0.9f), new vec3(1f, 0.25f, 0.55f), smoothstep(-0.4f, 0.5f, p.Y + 0.3f * p.X));
                vec3 color = inside * inside * 0.3f + new vec3(1f, 0.5f, 0.22f) * light * 0.8f + new vec3(0.15f, 0.6f, 1f) * (exp(-dot(p, p) * 7f) * 3f);

                float remains = exp(-c * Settings.Density * stride * 5f);
                sum += color * (passing * (1f - remains));
                passing *= remains;
                if (passing < 0.01f) { break; }
            }
            t += stride;
        }

        float star = step(0.9985f, Noise.Random(floor(new vec3(q.X * 130f, q.Y * 130f, 3f))));
        vec3 background = new vec3(0.012f, 0.014f, 0.035f) + star * 0.7f;
        return new vec4(Color.ToScreen(sum + background * passing), 1f);
    }
}
```

![The nebula](../../assets/expert/nebulosa.jpg)

## See it

1. Choose `Nebula` and press play.
2. Lower `Steps` to `12`. The grain appears.
3. Set `Random` to `0`: now you see the layers.
4. Move `Coverage` and `Density`.

![Changing the steps, the randomness and the coverage](../../assets/expert/en/see-volumes.mp4)

The grain that remains with few steps can be removed almost for free. That is the subject of the next chapter.

## In a game

- **Fog** in a valley, with rays of light.
- **Smoke, dust and explosions** you can go into.
- **The aura of a character**, with real volume.

Games almost always calculate volumes at half or a quarter of the screen size, with few steps, and clean the result afterwards.

## When to use it and when not to

| Use it | Do not use it |
| --- | --- |
| The camera can go inside or turn around it | A distant cloud that always looks the same: an image is enough |
| The light has to change inside | A small puff of smoke: a few particles cost less |

## Challenges

1. Make a fog that only exists near the ground.
2. Put lightning inside: a light that appears for an instant at a random point.
3. Turn the nebula into a ring. Only `shape` changes.

## Explain it yourself

Explain the difference between "the light that arrives" and "what it covers", and why you keep two counts.
