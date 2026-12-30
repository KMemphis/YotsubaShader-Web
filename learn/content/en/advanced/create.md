---
title: Create your own effect
summary: A new effect reasoned from the idea to the code, and a guide to invent yours.
order: 21
---

In this chapter you will see how to build an effect that has not appeared before. The result is not what matters. What matters is **the order of the decisions**, because that is what you will repeat on your own.

## 1. Start with the game

Do not start with "I want to use noise". Start with what the player has to understand:

> "This object is frozen and cannot be used".

That sentence decides everything else. If the player does not understand that it is frozen, the effect fails, even if it is beautiful.

## 2. Observe

Look at photos of real ice and write what you **see**, not what you know:

- It is bluish and light.
- The rim shines more than the center.
- It has white cracks.
- There is frost on top.
- Icicles hang underneath.
- It has small and very strong highlights.

Each line is a piece. A convincing effect usually needs between four and six.

## 3. Turn each sentence into a question with an answer

| What I see | What it depends on | What I make it with | Where I learned it |
| --- | --- | --- | --- |
| Bluish | On nothing | Multiply by a color | Light |
| Light rim | Whether it is sideways | `pow(1f - nv, 2.5f)` | Functions that give shape |
| Cracks | An irregular drawing | Noise as thin lines | Noise |
| Frost on top | Whether it faces up | `n.Y` times noise | How to think about an effect |
| Icicles | Whether it faces down | Move vertices with `-n.Y` | Move the surface |
| Strong highlights | The light and the camera | `pow(dot(n, h), 90f)` | Light |

Look at the last column: **there is no new piece**. What is new is the combination.

## 4. Decide what the game controls

The ice has to advance and go back. You need a `Progress` from `0` to `1`. Where does it advance from? From the floor, because that shows that something is freezing the object.

A straight height would look artificial. You already know how to break an edge: you add noise to it.

```csharp
float limit = Settings.Progress * 1.5f - 0.25f;
return 1f - smoothstep(limit - 0.04f, limit + 0.04f, height + noise * 0.45f);
```

**Why `1.5` and `-0.25`?** The height goes from `0` to `1`, and the noise can move it about `0.22` each way. For `0` to show no ice at all, the limit has to start below `-0.22`. For `1` to cover everything, it has to end above `1.22`. From `-0.25` to `1.25` does both.

Always do that calculation. Many effects fail because with `0` you still see something, or because with `1` they are not complete.

## 5. Build one piece at a time

The order matters. First the main mask, in gray. Then the color. Then one piece, look at it, and another piece. If you add six at once and it looks wrong, you will not know which one fails.

The result is `Ice.cs`:

```csharp title="Ice.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace AdvancedShaders;

public struct IceSettings
{
    public float Progress;         // ui: 0..1 default 0.6
    public float Length;          // ui: 0..0.4 default 0.12
    public vec4 IceColor;      // ui: color default 0.35, 0.75, 1, 1
}

// The model freezes from the floor up.
public class Ice : Material
{
    [uniform, layout(0, 1)]
    protected IceSettings Settings;

    // 1 where there is ice already and 0 where there is none yet.
    protected float Frozen(vec3 p)
    {
        float height = p.Y * 0.5f + 0.5f;
        float noise = Noise.Layers(p * 4f, 4) - 0.5f;
        float limit = Settings.Progress * 1.5f - 0.25f;
        return 1f - smoothstep(limit - 0.04f, limit + 0.04f, height + noise * 0.45f);
    }

    [ShaderStage(Stage.Vertex)]
    public Pixel Vertex(VertexIn vertex)
    {
        vec3 p = vertex.Position;

        // Icicles: where the surface faces down, some points move down.
        float facingDown = Saturate(-vertex.Normal.Y);
        float spike = pow(Noise.Smooth(new vec3(p.X, 0f, p.Z) * 14f), 3f);
        float ice = Frozen(p);

        vec3 moved = p + vertex.Normal * (0.012f * ice);
        moved.Y -= facingDown * spike * Settings.Length * 2.5f * ice;

        Pixel pixel = Place(moved, vertex.Normal, vertex);
        pixel.Local = p;
        return pixel;
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelIn pixel)
    {
        vec3 p = pixel.Local;
        float ice = Frozen(p);
        vec3 n = ReadNormal(pixel, mix(1f, 0.4f, ice));
        vec3 v = ToCamera(pixel.Point);
        vec3 material = Illuminate(pixel, n);

        // Light cracks: the noise is 0.5 along thin lines.
        float crack = pow(1f - abs(Noise.Layers(p * 5f, 4) * 2f - 1f), 14f);
        float rim = pow(1f - Saturate(dot(n, v)), 2.5f);
        float shine = pow(max(dot(n, normalize(ToLightSource() + v)), 0f), 90f);
        float frost = Saturate(n.Y) * smoothstep(0.35f, 0.7f, Noise.Layers(p * 12f, 3));

        vec3 color = Three(Settings.IceColor);
        vec3 icy = material * color * 0.6f + color * (0.06f + rim * 1.1f + crack * 0.5f);
        icy += new vec3(1f) * (shine * 2.5f + frost * 0.45f);

        // The front of the ice shines while it advances.
        float front = ice * (1f - ice) * 4f;
        vec3 light = mix(material, icy, ice) + color * (front * 2.5f);
        return new vec4(light, 1f);
    }
}
```

There is a line that deserves attention:

```csharp
float front = ice * (1f - ice) * 4f;
```

`ice` changes from `1` to `0` at the edge. When you multiply it by its opposite, the result is zero at both ends and highest in the middle. **It is the fastest way to get the edge of any mask.**

To see it, choose `Ice`, set the sword in **Shape**, add `Glow` and `Develop` with **+**, press `Ice` again in **Passes** and move `Progress`:

![Freeze the sword by moving Progress](../../assets/advanced/en/see-ice.mp4)

![The sword freezing from the floor up](../../assets/advanced/hielo.jpg)

## 6. Remove

Turn off the pieces one by one. If removing one makes no difference, delete it. The shader will be faster and easier to read.

## When you do not know how to do something

Ask yourself these questions in order:

1. **Can I say it with a simpler sentence?** "Lava" is hard. "Dark spots with bright lines between them" is noise.
2. **What number separates a pixel that has it from one that does not?** That number is your data.
3. **Do I have that data?** If not, it can come from a texture, from the game, from another pass or from an instance.
4. **Is it similar to something I already did?** The shield and the hit use the same ring. The galaxy and the ice use the same subtraction.
5. **Can I change the input instead of the function?** Turn, repeat, stretch or warp.

## Ideas to practice

Ordered from fewer to more pieces. Do not look for the solution: use the five questions.

| Effect | What it is for | A hint |
| --- | --- | --- |
| Object you can pick up | Guide the player | A band of light that goes by every two seconds |
| Poison | Show a state | Green color and bubbles: cells that rise |
| Hologram | Interfaces and blueprints | Thin bands times rim, and some blinking |
| Stone | Petrified enemy | Mix toward gray along a front that advances |
| Low health | Warn about danger | A screen effect at the edges |
| Camouflage | Invisible character | Read the previous image with the UV moved by the normal |
| Lightning | Connect two points | Distance to a line with a warped input |
| Lava | Dangerous ground | Noise that moves and calculated relief |
| Portal | Change area | A seal, a spiral and an inside |
| Meteor | Area attack | Three moments: mark, fall and wave |

## What you take with you

- A shader answers what color a pixel is. Your work is to find the number that gives the answer.
- Almost everything is masks between `0` and `1`, combined with sums, multiplications and mixes.
- A difficult effect is a list of easy effects.
- Common resources and functions go in base classes. Each shader writes only what makes it different.
- When something fails, show the number on the screen.

Choose an idea from the table, write the five questions on paper and start with the mask in gray. You already have all the pieces.

```buttons
[Documentation](../reference/index.md)
[Back to the start](index.md)
```
