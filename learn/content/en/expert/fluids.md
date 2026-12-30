---
title: Smoke and ink
summary: Move an image with a current, and then let the current move itself. That is a fluid.
order: 22
---

**The problem:** smoke turns, curls and falls apart. Noise gives something similar, but you can always tell that nobody pushes it. You want smoke that reacts.

We will do it in two parts. The first one already gives a useful effect.

## Part 1: moving an image

Suppose you know the current at each point: where it goes and how fast. How do you move the ink?

The first thing you think is: "this pixel has ink, I send it over there". But a pixel can only write to itself.

**Turn the question around.** Do not ask where my ink goes. Ask **where the ink that is here now came from**. If the current goes to the right, it came from the left:

```csharp
vec2 behind = pixel.Uv - current * dt;
color = textureLod(Before, behind, 0f);
```

| Pixel | Current | Reads at |
| --- | --- | --- |
| 100 | 3 to the right | 97 |
| 100 | 2 to the left | 102 |

This is called **advection**. It is the most useful piece of the chapter.

Here the current is made up: it comes from how the noise changes, just as in the particles. Create `Ink.cs`:

```csharp title="Ink.cs"
using System.Collections.Immutable;
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ExpertShaders;

public struct InkSettings
{
    public float Spin;      // ui: 0..4 default 1.6
    public float Fade;    // ui: 0.9..1 default 0.985
    public float Input;   // ui: 0..2 default 1
}

// Reads the image it left in the previous frame, moves it a little and adds new ink.
public class Ink : Canvas
{
    [uniform, layout(0, 1)] protected InkSettings Settings;
    [layout(0, 2)] protected sampler2D Before;

    [ShaderStage(Stage.Vertex)]
    public CanvasPixel Vertex([gl_VertexIndex] int index)
    {
        return Cover(index);
    }

    private vec2 Current(vec2 p)
    {
        float e = 0.05f;
        vec3 q = new vec3(p.X * 2.2f, p.Y * 2.2f, Data.Time * 0.25f);
        float dy = Noise.Layers(q + new vec3(0f, e, 0f), 3) - Noise.Layers(q - new vec3(0f, e, 0f), 3);
        float dx = Noise.Layers(q + new vec3(e, 0f, 0f), 3) - Noise.Layers(q - new vec3(e, 0f, 0f), 3);
        return new vec2(dy, -dx) / (2f * e);
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(CanvasPixelIn pixel)
    {
        vec2 p = Center(pixel.Uv);
        vec2 v = Current(p) * Settings.Spin;

        // The ink that is here now was a little behind before.
        vec2 behind = pixel.Uv - InUv(v) * 0.007f;
        vec4 a = textureLod(Before, behind, 0f);
        vec3 color = new vec3(a.X, a.Y, a.Z) * Settings.Fade;

        for (int i = 0; i < 3; i++)
        {
            float t = Data.Time * 0.7f + i * 2.0944f;
            vec2 source = new vec2(cos(t) * 0.8f, sin(t * 1.3f) * 0.5f);
            vec3 tone = 0.5f + 0.5f * cos(new vec3(0f, 2.1f, 4.2f) + i * 2.0944f + Data.Time * 0.3f);
            color += tone * tone * (exp(-dot(p - source, p - source) * 220f) * 0.35f * Settings.Input);
        }
        return new vec4(min(color, new vec3(4f)), 1f);
    }
}
```

![Three sources of ink in a made-up current](../../assets/expert/tinta.jpg)

For many effects this is enough: magic, steam, the borders of a portal.

## Part 2: letting the current move itself

In a real fluid, the current **also travels with the current**. A swirl moves, hits another one and splits. So you have to store the velocity and update it, as you did with the height of the water.

Each pixel stores four numbers: the velocity in `X` and in `Y`, the density and the smoke. At each step:

| Step | Rule in words | Effect |
| --- | --- | --- |
| 1 | Everything travels with the current | The smoke moves and curls |
| 2 | Where the fluid gathers, density goes up | The collision is detected |
| 3 | What is dense pushes toward what is empty | The fluid moves aside instead of piling up |
| 4 | Small turns are made stronger | The detail is not lost |
| 5 | Hot smoke rises, and there are sources that push | The movement begins |

Step 3 is the one that makes it a fluid. Without it, two jets that collide would pass through each other. With it, they move to the sides and swirls are born.

Step 4 corrects a defect of step 1. Reading between two pixels mixes their values, and that removes a little detail on every frame. The solution measures how much the fluid turns at each point and pushes in that same direction.

Create `Smoke.cs`:

```csharp title="Smoke.cs"
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.GlslSyntax;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ExpertShaders;

public struct SmokeSettings
{
    public float Strength;     // ui: 0..2 default 0.3
    public float Swirl;   // ui: 0..0.5 default 0.08
    public float Fade;     // ui: 0.97..1 default 0.9985
}

// A fluid in a single pass. xy: velocity, z: density, w: smoke.
public class Smoke : Canvas
{
    [uniform, layout(0, 1)] protected SmokeSettings Settings;
    [layout(0, 2)] protected sampler2D Before;

    [ShaderStage(Stage.Vertex)]
    public CanvasPixel Vertex([gl_VertexIndex] int index)
    {
        return Cover(index);
    }

    private float Spin(vec2 uv, vec2 h, vec2 v)
    {
        return textureLod(Before, uv + h, 0f).Y - textureLod(Before, uv - h, 0f).Y - textureLod(Before, uv + v, 0f).X + textureLod(Before, uv - v, 0f).X;
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(CanvasPixelIn pixel)
    {
        // One pixel to the right and one pixel up, measured in UV.
        float side = 2f / Data.Resolution.Y;
        vec2 h = InUv(new vec2(side, 0f));
        vec2 v = InUv(new vec2(0f, side));
        float dt = 0.25f;

        vec4 c = textureLod(Before, pixel.Uv, 0f);
        vec4 right = textureLod(Before, pixel.Uv + h, 0f);
        vec4 left = textureLod(Before, pixel.Uv - h, 0f);
        vec4 up = textureLod(Before, pixel.Uv + v, 0f);
        vec4 down = textureLod(Before, pixel.Uv - v, 0f);
        // At the start, the density is 1 everywhere.
        if (Data.Time < 0.05f || c.Z < 0.1f) { return new vec4(0f, 0f, 1f, 0f); }

        // 1. What is here now came from behind: velocity, density and smoke travel together.
        vec4 came = textureLod(Before, pixel.Uv - (h * c.X + v * c.Y) * dt, 0f);
        vec2 velocity = new vec2(came.X, came.Y);
        float smoke = came.W * Settings.Fade;

        // 2. Density goes down where the fluid spreads and up where it gathers.
        float divergence = (right.X - left.X + up.Y - down.Y) * 0.5f;
        float density = clamp(came.Z - dt * divergence * c.Z, 0.5f, 3f);
        density = mix(density, 1f, 0.004f);
        vec2 change = new vec2(right.Z - left.Z, up.Z - down.Z) * 0.5f;

        // 3. The neighbors drag a little, and pressure pushes from dense to empty.
        vec2 drag = new vec2(right.X + left.X + up.X + down.X - 4f * c.X, right.Y + left.Y + up.Y + down.Y - 4f * c.Y);
        velocity += drag * 0.1f - change * 0.9f;

        // 4. Strengthens the small swirls, which the calculation tends to erase.
        float turn = Spin(pixel.Uv, h, v);
        vec2 towardSpin = new vec2(abs(Spin(pixel.Uv + v, h, v)) - abs(Spin(pixel.Uv - v, h, v)), abs(Spin(pixel.Uv - h, h, v)) - abs(Spin(pixel.Uv + h, h, v)));
        velocity += towardSpin / (length(towardSpin) + 0.0001f) * (turn * Settings.Swirl);

        // 5. Smoke rises, and two sources push it.
        velocity += new vec2(0f, smoke * 0.006f);
        vec2 p = Center(pixel.Uv);
        for (int i = 0; i < 2; i++)
        {
            float mirror = i * 2f - 1f;
            vec2 source = new vec2(mirror * 0.75f, -0.55f + 0.15f * sin(Data.Time * 1.3f + i * 2f));
            float near = exp(-dot(p - source, p - source) * 220f);
            vec2 push = new vec2(-mirror, 0.75f + 0.5f * sin(Data.Time * 0.9f + i));
            velocity += push * (near * Settings.Strength * 0.5f);
            smoke += near * 0.07f;
        }

        // There is no way out at the borders.
        vec2 edge = 0.5f - abs(pixel.Uv - 0.5f);
        velocity = velocity * smoothstep(0f, 0.02f, min(edge.X, edge.Y));
        return new vec4(clamp(velocity, new vec2(-12f), new vec2(12f)), density, min(smoke, 4f));
    }
}

public struct ShowSmokeSettings
{
    public int View;       // ui: 0..2 default 0
}

public class ShowSmoke : Canvas
{
    [uniform, layout(0, 1)] protected ShowSmokeSettings Settings;
    [layout(0, 2)] protected sampler2D Fluid;

    [ShaderStage(Stage.Vertex)]
    public CanvasPixel Vertex([gl_VertexIndex] int index)
    {
        return Cover(index);
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(CanvasPixelIn pixel)
    {
        vec4 f = textureLod(Fluid, pixel.Uv, 0f);
        if (Settings.View == 1) { return new vec4(f.X * 0.12f + 0.5f, f.Y * 0.12f + 0.5f, 0.5f, 1f); }
        if (Settings.View == 2) { return new vec4(new vec3((f.Z - 0.5f) * 0.6f), 1f); }

        // Smoke is the height: its change gives the light. Velocity makes it brighter.
        vec2 h = InUv(new vec2(0.006f, 0f));
        vec2 v = InUv(new vec2(0f, 0.006f));
        float dx = textureLod(Fluid, pixel.Uv + h, 0f).W - textureLod(Fluid, pixel.Uv - h, 0f).W;
        float dy = textureLod(Fluid, pixel.Uv + v, 0f).W - textureLod(Fluid, pixel.Uv - v, 0f).W;
        float light = clamp(0.6f + dx * 0.7f - dy * 0.7f, 0.15f, 1.6f);
        float fast = length(new vec2(f.X, f.Y));

        float side = smoothstep(-0.7f, 0.7f, Center(pixel.Uv).X);
        vec3 tone = mix(new vec3(1f, 0.22f, 0.1f), new vec3(0.12f, 0.4f, 1f), side);
        float coverage = 1f - exp(-f.W * 1.3f);
        vec3 color = mix(new vec3(0.008f, 0.01f, 0.025f), tone * light * 0.7f, coverage);
        color += tone * (coverage * fast * 0.12f) + new vec3(coverage * fast * fast * 0.004f);
        return new vec4(Color.ToScreen(color), 1f);
    }
}
```

![The smoke, its velocity and its density](../../assets/expert/humo.jpg)

## See it

1. Choose `Smoke`. For `Before`, choose `1. Smoke (previous frame)`. In **Drawing**, set **Resolution** to **Half**.
2. Add `ShowSmoke` and choose the first pass for `Fluid`.
3. Press play and wait a few seconds.
4. Set `Swirl` to `0`: the smoke is smooth. Raise it to `0.3`.
5. In `ShowSmoke`, set `View` to `1`: each color is a direction.

![Connecting the smoke with itself and changing Swirl and View](../../assets/expert/en/see-fluids.mp4)

The fluid is calculated at half the size. It costs a quarter, and you hardly notice, because smoke is soft.

## When to use each thing

| You want | Use |
| --- | --- |
| Background smoke that nobody touches | Noise that moves |
| Borders and magic with a lot of movement | Advection with a made-up current |
| Smoke that moves aside when the player passes | The complete fluid |
| An explosion that repeats a hundred times | An animation recorded in a texture |

The last row matters. Many game explosions are calculated once with a program and stored as a sheet of images. Simulating live is only worth it if the player can change the result.

> This method is a simple version: it stores the density and lets it push. Animation programs calculate the pressure with many passes per frame, and the result is more exact and slower.

## Challenges

1. Make the mouse push the smoke. `Data` can have a `Mouse` field.
2. Put a solid circle in the middle. The velocity inside is `0`.
3. Use advection to make the name of your game dissolve into smoke.

## Explain it yourself

Explain why you ask "where does it come from" and not "where does it go".
