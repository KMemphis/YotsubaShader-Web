---
title: Images that remember
summary: Two textures that take turns. One keeps the past, and the present is written in the other. With that, water moves by itself.
order: 21
---

**The problem:** a drop falls into a pond, and the waves spread, collide and fade. How high is the water at one point? There is no direct formula: it depends on what happened before.

## The idea

**What do I need?** The height of the water now.

**And for that?** The height it had a moment ago, here and at the neighboring points.

**And where is that?** In the image that this same shader drew the previous time.

But a shader cannot read the texture it is writing to. So you use **two**, and on every frame they swap roles:

| Frame | Reads from | Writes to |
| --- | --- | --- |
| 1 | A | B |
| 2 | B | A |
| 3 | A | B |

That is **ping-pong**. It is the same solution as the two buffers in chapter 17.

## The numbers of a wave

Each point of the water follows two rules:

1. **It keeps moving as it was.** If it was going up, it keeps going up. The velocity is the height now minus the height before.
2. **The neighbors pull it.** If they are higher, it goes up. If they are lower, it goes down.

```csharp
height = now + (now - before) + (average_of_neighbors - now);
```

Then you multiply by a number a little smaller than 1. Without that damping, the waves would never fade.

| now | before | average of neighbors | new height |
| --- | --- | --- | --- |
| 0 | 0 | 0 | 0: still water |
| 0 | 0 | 0.4 | 0.4: a wave arrives |
| 0.4 | 0 | 0.4 | 0.8: it keeps going up |
| 0.4 | 0.6 | 0 | -0.2: it goes down and passes the center |

The last row is important. The water **passes** the center, and that is why it swings up and down. If it only got closer to the average, you would have the diffusion of chapter 17: a stain that fades away.

The velocity needs two moments, now and before. That is why the texture stores **two numbers** per pixel.

## The shader

Create `Ripples.cs`:

```csharp title="Ripples.cs"
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.GlslSyntax;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ExpertShaders;

public struct RippleSettings
{
    public float Damping;     // ui: 0.9..1 default 0.99
    public float Stride;      // ui: 1..6 default 2.5
    public float Rain;    // ui: 0..1 default 0.45
}

// Stores two numbers per pixel. x: the height of the water now. y: the height it had in the previous frame.
public class Ripples : Canvas
{
    [uniform, layout(0, 1)] protected RippleSettings Settings;
    [layout(0, 2)] protected sampler2D Before;

    [ShaderStage(Stage.Vertex)]
    public CanvasPixel Vertex([gl_VertexIndex] int index)
    {
        return Cover(index);
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(CanvasPixelIn pixel)
    {
        vec2 t = Settings.Stride / Data.Resolution;
        vec4 center = textureLod(Before, pixel.Uv, 0f);
        float neighbors = textureLod(Before, pixel.Uv + new vec2(t.X, 0f), 0f).X + textureLod(Before, pixel.Uv - new vec2(t.X, 0f), 0f).X
            + textureLod(Before, pixel.Uv + new vec2(0f, t.Y), 0f).X + textureLod(Before, pixel.Uv - new vec2(0f, t.Y), 0f).X;

        // It keeps moving as it was, and the neighbors also pull it.
        float velocity = center.X - center.Y;
        float height = center.X + velocity + (neighbors * 0.25f - center.X);
        height = height * Settings.Damping;
        if (Data.Time < 0.05f) { return new vec4(0f, 0f, 0f, 1f); }

        // Drops: each one falls at a different time and place.
        vec2 p = Center(pixel.Uv);
        for (int i = 0; i < 3; i++)
        {
            float clock = Data.Time * 1.1f + i * 0.37f;
            float which = floor(clock);
            vec2 place = new vec2(Noise.Random(new vec3(which, i, 1f)) * 3f - 1.5f, Noise.Random(new vec3(which, i, 2f)) * 1.8f - 0.9f);
            float d = length(p - place);
            height -= step(fract(clock), 0.06f) * exp(-d * d * 350f) * Settings.Rain;
        }
        return new vec4(height, center.X, 0f, 1f);
    }
}

// Looks at the bottom through the water: the slope bends the view and the curve concentrates the light.
public class ShowRipples : Canvas
{
    [layout(0, 1)] protected sampler2D Water;

    [ShaderStage(Stage.Vertex)]
    public CanvasPixel Vertex([gl_VertexIndex] int index)
    {
        return Cover(index);
    }

    private static vec3 Depth(vec2 p)
    {
        vec2 q = p * 3.2f;
        vec2 cell = floor(q);
        float d = Shapes.Box(q - cell - 0.5f, new vec2(0.46f, 0.46f), 0.08f);
        float random = Noise.Random(new vec3(cell.X, cell.Y, 4f));
        vec3 tile = mix(new vec3(0.012f, 0.12f, 0.17f), new vec3(0.02f, 0.24f, 0.27f), random) * (0.75f + 0.5f * Noise.Layers(new vec3(q * 3f, random * 7f), 3));
        return mix(tile, new vec3(0.004f, 0.035f, 0.06f), smoothstep(-0.04f, 0f, d));
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(CanvasPixelIn pixel)
    {
        vec2 right = InUv(new vec2(0.02f, 0f));
        vec2 up = InUv(new vec2(0f, 0.02f));
        float c = textureLod(Water, pixel.Uv, 0f).X;
        float r = textureLod(Water, pixel.Uv + right, 0f).X;
        float l = textureLod(Water, pixel.Uv - right, 0f).X;
        float a = textureLod(Water, pixel.Uv + up, 0f).X;
        float b = textureLod(Water, pixel.Uv - up, 0f).X;

        vec2 slope = new vec2(r - l, a - b);
        float curve = r + l + a + b - 4f * c;
        vec3 color = Depth(Center(pixel.Uv) - slope * 0.22f);

        // On a crest, the light gathers. In a valley, it spreads.
        color = color * clamp(1f - curve * 3f, 0.55f, 3f);
        vec3 n = normalize(new vec3(-slope.X * 3f, -slope.Y * 3f, 1f));
        float shine = pow(max(dot(n, normalize(new vec3(-0.35f, 0.5f, 1f))), 0f), 90f);
        color += shine * new vec3(0.7f, 0.95f, 1f) * 0.9f;
        return new vec4(Color.ToScreen(color), 1f);
    }
}
```

`Ripples` calculates. `ShowRipples` looks at the bottom through the water, with two results from the neighboring heights:

- **The slope** bends the view. The tiles look bent.
- **The curve** concentrates the light. Where the water forms a crest, the rays come together and the bottom shines. They are the lines of light you see on the floor of a swimming pool.

![The water, a few seconds after starting](../../assets/expert/ondas.jpg)

## See it

1. Choose `Ripples`. For `Before`, choose `1. Ripples (previous frame)`, which is **this same pass**: the Shader Viewer keeps the two textures and swaps them for you.
2. Add `ShowRipples` and choose the first pass for `Water`.
3. Press play.
4. Set `Damping` to `1`: the waves do not fade. Lower it to `0.95`: they last a moment.
5. Raise `Stride`: the waves go faster.

![Connecting the pass with its own image and moving the damping](../../assets/expert/en/see-pingpong.mp4)

## Three things to watch

1. **The format.** The heights are small and can be negative. A normal 8-bit texture only stores from `0` to `1`, in 256 steps. Use `RG16F`: two numbers with decimals and sign.
2. **The first frame.** The texture starts with whatever is in memory. Clear it, or write an initial value as this shader does.
3. **The speed.** There is one step per frame, so at 120 frames per second the water goes twice as fast. In your game, run a fixed number of steps per second.

## In a game

- **Water that responds.** Replace the drops with the positions of the characters.
- **Footprints** in snow or mud: store the depth of the ground that was stepped on and fill it back very slowly.
- **Grass that moves aside** and stands up again.
- **Trails** on the screen: mix the previous image with the new one.

## When to use it and when not to

| Use it | Do not use it |
| --- | --- |
| The result depends on what happened before | There is a formula that only uses time |

The second is better when it is possible. A formula needs no memory, and you can jump to any moment. The waves of the sea seen from far away, for example, are made by adding `sin`.

## Challenges

1. Add a wall: a place where the height is always `0`. The waves bounce.
2. Make footprints in the snow with a single one-number texture.
3. Join this water with the dragon from the previous tutorial reflected in it.

## Explain it yourself

Explain why the texture stores two heights and not one.
