---
title: Repeating space
summary: With one subtraction and one rounding, a single column becomes infinitely many, for almost the same price.
order: 7
---

**The problem:** you want a temple with a thousand columns. If `World` measures a thousand columns, each step of each ray does a thousand calculations. It does not work.

## The idea

**What do I need?** The distance to the **nearest** column. The other nine hundred and ninety-nine do not matter.

**And for that?** I need to know which cell the point is in. If the columns are placed every 4 units, the nearest one is the one in my cell.

So I do not repeat the columns. **I repeat the coordinates.** Every cell uses the same numbers, and in all of them there is a column at zero.

```csharp
x = x - spacing * round(x / spacing);
```

`round(x / spacing)` is the number of the cell. When you subtract its center, you get the position **inside** it:

| `x` | Cell | `x` inside the cell |
| --- | --- | --- |
| 0 | 0 | 0 |
| 1 | 0 | 1 |
| 3 | 1 | -1 |
| 4 | 1 | 0 |
| 9 | 2 | 1 |

Points `1` and `9` give the same, so they see the same column. With one calculation, the scene has no end.

## It also works with an angle

If you repeat the **angle** instead of `x`, the copies form a circle. In chapter 25 you will make a round hall with ten columns by writing only one.

## The shader

Create `Temple.cs`. It is the statue from the previous chapter with another `World`:

```csharp title="Temple.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ExpertShaders;

public struct TempleSettings
{
    public int Steps;         // ui: 8..160 default 110
    public float Spacing;  // ui: 2..8 default 4
    public int View;         // ui: 0..2 default 0
}

// A single column and a single arch, repeated without end. View 1: steps used. View 2: normals.
public class Temple : Canvas
{
    [uniform, layout(0, 1)]
    protected TempleSettings Settings;

    [ShaderStage(Stage.Vertex)]
    public CanvasPixel Vertex([gl_VertexIndex] int index)
    {
        return Cover(index);
    }

    private float World(vec3 p)
    {
        float s = Settings.Spacing;
        // Space repeats: each cell starts again at its center.
        vec3 c = new vec3(p.X - s * round(p.X / s), p.Y, p.Z - s * round(p.Z / s));

        float column = length(new vec2(c.X, c.Z)) - 0.34f - 0.02f * cos(atan(c.Z, c.X) * 14f);
        float base1 = Shapes.Box(new vec2(length(new vec2(c.X, c.Z)), abs(c.Y - 1.6f) - 1.6f), new vec2(0.5f, 0.16f), 0.04f);
        float ceiling = 3.2f + 0.45f * s - length(new vec2(max(abs(c.X), abs(c.Z)) - 0.5f * s, 0f)) * 0.2f - p.Y;
        float vault = max(3.3f - p.Y, 0.46f * s - length(new vec2(0.5f * s - abs(c.X), p.Y - 3.3f)));
        float vaultZ = max(3.3f - p.Y, 0.46f * s - length(new vec2(0.5f * s - abs(c.Z), p.Y - 3.3f)));
        float arches = max(max(vault, vaultZ), p.Y - 6f);
        return min(min(min(column, base1), arches), min(p.Y, max(ceiling, 0.05f) + 2f)) * 0.85f;
    }

    // Moves along the ray until it touches something. Returns the distance traveled, or "far" if it touched nothing.
    private float March(vec3 origin, vec3 ray, int steps, float far)
    {
        float t = 0f;
        for (int i = 0; i < steps; i++)
        {
            float d = World(origin + ray * t);
            if (d < 0.0005f + 0.001f * t) { return t; }
            t += d;
            if (t > far) { return far; }
        }
        return t;
    }

    // Where the distance grows: that is the direction that leaves the surface.
    private vec3 Normal(vec3 p)
    {
        vec2 e = new vec2(0.002f, -0.002f);
        vec3 a = new vec3(e.X, e.Y, e.Y);
        vec3 b = new vec3(e.Y, e.Y, e.X);
        vec3 c = new vec3(e.Y, e.X, e.Y);
        vec3 d = new vec3(e.X, e.X, e.X);
        return normalize(a * World(p + a) + b * World(p + b) + c * World(p + c) + d * World(p + d));
    }

    // How much light arrives: 1 if the way is clear, 0 if something blocks it, and a value in between if it passes near something.
    private float SoftShadow(vec3 p, vec3 light, float hardness)
    {
        float s = 1f;
        float t = 0.04f;
        for (int i = 0; i < 32; i++)
        {
            float d = World(p + light * t);
            s = min(s, hardness * d / t);
            t += clamp(d, 0.03f, 0.6f);
            if (s < 0.01f || t > 9f) { break; }
        }
        return clamp(s, 0f, 1f);
    }

    // How much free space there is in front of the surface. In a corner there is little.
    private float Openness(vec3 p, vec3 n)
    {
        return clamp(0.3f + 0.7f * World(p + n * 0.3f) / 0.3f, 0f, 1f);
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(CanvasPixelIn pixel)
    {
        vec2 q = Center(pixel.Uv);
        vec3 origin = new vec3(Settings.Spacing * 0.5f, 1.5f, Data.Time * 0.8f);
        float g = 0.25f * sin(Data.Time * 0.2f);
        vec2 xz = Shapes.Rotate(new vec2(q.X, 1.5f), g);
        vec3 ray = normalize(new vec3(xz.X, q.Y + 0.18f, xz.Y));

        float t = 0f;
        int used = 0;
        for (int i = 0; i < Settings.Steps; i++)
        {
            float d = World(origin + ray * t);
            if (d < 0.0015f * t + 0.0005f || t > 45f) { break; }
            t += d;
            used++;
        }

        vec3 fog = new vec3(0.42f, 0.2f, 0.11f);
        vec3 color = fog;
        if (t < 45f)
        {
            vec3 p = origin + ray * t;
            vec3 n = Normal(p);
            if (Settings.View == 2) { return new vec4(n * 0.5f + 0.5f, 1f); }
            vec3 light = normalize(new vec3(0.75f, 0.55f, 0.5f));
            float shadow = SoftShadow(p + n * 0.01f, light, 10f);
            float openness = Openness(p, n);
            vec3 stone = new vec3(0.62f, 0.55f, 0.47f) * (0.75f + 0.25f * Noise.Layers(p * 3f, 3));
            color = stone * (new vec3(2.6f, 1.7f, 1f) * (max(dot(n, light), 0f) * shadow) + new vec3(0.14f, 0.2f, 0.4f) * openness * (0.6f + 0.4f * n.Y));
            color = mix(fog, color, exp(-t * 0.05f));
        }
        if (Settings.View == 1)
        {
            float u = used / (float)Settings.Steps;
            return new vec4(u, 1f - abs(u * 2f - 1f), 1f - u, 1f);
        }
        return new vec4(Color.ToScreen(color), 1f);
    }
}
```

`World` starts by repeating `X` and `Z`. It does not repeat `Y`, because you do not want one ceiling on top of another.

At the end, everything is multiplied by `0.85`. Columns with grooves and arches do not give an exact distance, but an approximation that is sometimes too large. Moving a little less keeps the ray from going through the stone.

![The temple, and how many steps each pixel uses: blue is few, red is many](../../assets/expert/templo.jpg)

## See it

1. Choose `Temple` and press the play button. The camera moves forward and never reaches the end.
2. Change `Spacing`.
3. Set `View` to `1`. The color shows the steps: the rays that pass very close to the columns are the most expensive.
4. Lower `Steps` to `20`. What is far away disappears, because those rays run out of steps.

![Changing the spacing, looking at the steps and lowering them](../../assets/expert/en/see-repeat.mp4)

## The mistake everyone makes

The nearest copy **is not always in your cell**. If the shape is large or is not centered, the neighbor's copy may be nearer. Then the ray moves too far and the shape looks cut.

| Solution | Price |
| --- | --- |
| Keep the shape inside its own cell, centered | None |
| Measure the neighboring cells too and keep the smallest | Several times more calculations |

## So that they do not look like copies

The number of the cell, `round(x / spacing)`, is different for each copy. Use it with `Noise.Random` to change the height, the color or the rotation of each one. That way you have infinitely many objects **and** all of them different.

## When to use it

| Use it | Do not use it |
| --- | --- |
| Columns, windows, distant trees, stars, tiles | Objects that must be in specific places |
| Interface patterns and backgrounds | Objects the player bumps into: the game also needs to know about them |

## Challenges

1. Give each column a different height. Watch out for cuts.
2. Repeat only 5 columns. Hint: `clamp` the number of the cell.
3. Make a 2D grid of circles where each one beats at its own rhythm.

## Explain it yourself

Explain why a thousand columns cost almost the same as one, and which part **does** become more expensive.
