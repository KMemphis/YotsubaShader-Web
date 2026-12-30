---
title: Look inside an object
summary: Move through the inside of a model to draw fog, light and stars where there are no triangles.
order: 16
---

**What you want to achieve:** a clay jar that cracks and lets you see a galaxy inside.

**What it is for:** chests and containers with a special reward, magic crystals and portals. The value `Opening` shows how close it is to opening.

## An inside that does not exist

The model is only a surface. There is nothing inside: neither triangles nor textures. **So where does what you see come from?** From a function. You give it a point of space and it answers how much fog there is.

You already know how to write that function: it is noise.

**What else do I need?** To know which points of the inside are behind each pixel. They form a straight line that starts at the surface and continues in the direction in which the camera looks.

## Move along the line

You cannot calculate the whole line at once, but you can look at many points, one after another:

1. Start at the surface.
2. Move one step.
3. Ask how much fog there is.
4. Add the light of that point.
5. Repeat.

This technique is called **raymarching**. A point of the line is `start + direction * distance`. With `40` steps of `0.045` you travel `1.8` units, which is almost the whole model.

## Fog covers what is behind it

If you only add light, there is no feeling of depth. The near fog must cover the far fog.

For that, `passing` keeps **what part of the light can still reach the camera**. It starts at `1`. At each step the fog reduces it, and the light of the next points is multiplied by what is left.

`exp(-fog * step)` says what part gets through a stretch. Without fog it gives `1`, and everything gets through. The more fog, the closer to `0`.

## Everything in the measurements of the model

The model can move and turn. To make the galaxy turn with it, the calculations are done in the coordinates of the model itself, `pixel.Local`. The camera is in the world, so you have to take it to those same coordinates. `InverseWorld` does the opposite of `World`:

```csharp
vec3 camera = Three(Data.InverseWorld * Data.CameraPosition);
```

**Rule:** before you subtract two points, check that both are in the same coordinates.

## The shader

Create `Galaxy.cs`:

```csharp title="Galaxy.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace AdvancedShaders;

public struct GalaxySettings
{
    public float Density;       // ui: 0..12 default 2.2
    public float Spin;           // ui: 0..6 default 2.6
    public float Opening;       // ui: 0..1 default 0.62
    public vec4 CenterColor;     // ui: color default 1, 0.4, 0.15, 1
    public vec4 EdgeColor;      // ui: color default 0.16, 0.12, 0.9, 1
}

public class Galaxy : Material
{
    [uniform, layout(0, 1)]
    protected GalaxySettings Settings;

    protected static vec3 RotateY(vec3 v, float angle)
    {
        float c = cos(angle);
        float s = sin(angle);
        return new vec3(c * v.X + s * v.Z, v.Y, c * v.Z - s * v.X);
    }

    // How much fog there is at a point of the inside.
    protected float Fog(vec3 p)
    {
        float radius = length(new vec2(p.X, p.Z));
        vec3 turned = RotateY(p, Settings.Spin * (1f - radius) + Data.Time * 0.25f);
        float noise = Noise.Layers(turned * new vec3(3.2f, 4.5f, 3.2f), 4);
        float shape = exp(-dot(p, p) * 1.6f);
        return max(noise - 0.45f, 0f) * 3f * shape;
    }

    // Points of light: one star in some cells of space.
    protected float Stars(vec3 p, float scale)
    {
        vec3 cell = floor(p * scale);
        vec3 inside = fract(p * scale) - 0.5f;
        float random = Noise.Random(cell + 0.5f);
        float twinkle = 0.6f + 0.4f * sin(Data.Time * 3f + random * 60f);
        float exists = step(0.93f, random);
        return exists * twinkle * (1f - smoothstep(0f, 0.28f, length(inside)));
    }

    [ShaderStage(Stage.Vertex)]
    public Pixel Vertex(VertexIn vertex)
    {
        return Place(vertex.Position, vertex.Normal, vertex);
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelIn pixel)
    {
        vec3 camera = Three(Data.InverseWorld * Data.CameraPosition);
        vec3 direction = normalize(pixel.Local - camera);

        // Moves through the inside of the model and adds up the light it finds.
        vec3 inside = new vec3(0f);
        float passing = 1f;
        float stride = 0.045f;
        for (int i = 0; i < 40; i++)
        {
            vec3 p = pixel.Local + direction * (stride * (i + 0.5f));
            float fog = Fog(p) * Settings.Density;
            float near = exp(-dot(p, p) * 5f);

            vec3 color = mix(Three(Settings.EdgeColor), Three(Settings.CenterColor), near);
            vec3 pointLight = color * (fog * (0.5f + near * 2.6f));
            pointLight += new vec3(0.9f, 0.95f, 1f) * (Stars(p, 13f) * 7f);

            inside += pointLight * (passing * stride);
            passing *= exp(-fog * stride * 1.4f);
        }

        // The cracks show the inside. The rest keeps its material.
        vec3 n = ReadNormal(pixel, 1f);
        float noise = Noise.Layers(pixel.Local * 2.4f, 4);
        float limit = mix(0.2f, 0.8f, Settings.Opening);
        float open = 1f - smoothstep(limit - 0.015f, limit + 0.015f, noise);
        float brim = exp(-abs(noise - limit) * 95f);

        float edge = pow(1f - Saturate(dot(n, ToCamera(pixel.Point))), 4f);
        vec3 glass = inside * 1.5f + Three(Settings.EdgeColor) * (edge * 1.5f);

        vec3 light = mix(Illuminate(pixel, n) * 0.7f, glass, open);
        light += Three(Settings.CenterColor) * (brim * 3f);
        return new vec4(light, 1f);
    }
}
```

Each function answers one question:

- `Fog` turns the point before it reads the noise. It turns more near the center than far from it, and that difference creates the arms of the spiral.
- `Stars` divides space into cells. In each one it asks for a random number, and there is a star only if it is above `0.93`. The same number makes each star twinkle at its own pace.
- The final part decides where the jar is open. It is the subtraction with a limit from the dissolve chapter, this time to mix two materials instead of removing pixels.

## See it in the Shader Viewer

1. Choose `Galaxy` in the list and set the jar in **Shape**.
2. Add `Glow` and `Develop` with **+**.
3. Press `Galaxy` in the **Passes** row.
4. In **Uniforms**, take `Opening` from `0` to `1`. Then turn the jar: the inside changes depending on where you look from.

![Open the jar by moving Opening and turn it](../../assets/advanced/en/see-galaxy.mp4)

![The jar closed, half open and fully open](../../assets/advanced/galaxia.jpg)

## The cost

This shader reads the noise about 40 times per pixel, and each read has four layers. It is the most expensive one of the tutorial. For a game:

- Reduce the steps to `16` and make each one longer.
- Use three layers of noise instead of four.
- Keep it for special objects and not for all the ones in the scene.

## Challenges

1. Turn the galaxy into fire. Which colors do you change? Which way does the noise move?
2. Add a solid sphere at the center. Hint: if `length(p) < 0.2f`, add a lot of light and set `passing` to `0`.
3. Make a potion flask: the fog only exists if `p.Y` is below a level, and the level moves with `sin`.
