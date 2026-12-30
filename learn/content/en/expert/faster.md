---
title: A slow shader, step by step
summary: The same nebula, from 125 to 4.5 milliseconds. One change at a time, and a measurement after each one.
order: 28
---

You will take a shader that nobody could use in a game and make it almost 28 times faster, with practically the same image. The times are from a Mac at 1348 × 684. Yours will be different, but the order of the steps is the same.

## The starting point

This is the nebula from chapter 23, written without thinking about the cost. Create `SlowNebula.cs`:

```csharp title="SlowNebula.cs"
using System.Collections.Immutable;
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ExpertShaders;

// The same nebula, written without thinking about the cost.
public class SlowNebula : Canvas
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
            {
                float ahead = Density(p + lightDir * 0.18f, 4) + Density(p + lightDir * 0.42f, 4);
                float light = exp(-ahead * 3f);
                vec3 inside = mix(new vec3(0.1f, 0.25f, 0.9f), new vec3(1f, 0.25f, 0.55f), smoothstep(-0.4f, 0.5f, p.Y + 0.3f * p.X));
                vec3 color = inside * inside * 0.3f + new vec3(1f, 0.5f, 0.22f) * light * 0.8f + new vec3(0.15f, 0.6f, 1f) * (exp(-dot(p, p) * 7f) * 3f);

                float remains = exp(-c * Settings.Density * stride * 5f);
                sum += color * (passing * (1f - remains));
                passing *= remains;
            }
            t += stride;
        }

        float star = step(0.9985f, Noise.Random(floor(new vec3(q.X * 130f, q.Y * 130f, 3f))));
        vec3 background = new vec3(0.012f, 0.014f, 0.035f) + star * 0.7f;
        return new vec4(Color.ToScreen(sum + background * passing), 1f);
    }
}
```

With `96` steps: **124.7 ms**. At 60 frames per second you have 16.7. You would need more than seven frames to calculate one.

## Do the numbers before touching anything

How many times is the noise calculated in one pixel?

| Part | Calculation | Noises |
| --- | --- | --- |
| Steps | 96 | |
| Density measurements at each step | 1 here + 2 toward the light | 3 |
| Layers of noise in each measurement | 4 | |
| **Total** | 96 × 3 × 4 | **1152** |

1152 noises per pixel, in more than 900,000 pixels. That is about a billion per frame. Now you know where the work is: you have to bring that `1152` down.

## Step 1: do not work where there is nothing

If the density is almost zero, there is no light to calculate. And if `passing` is already almost zero, what is left is not seen.

```csharp
if (c > 0.005f) { /* calculate the light */ }
if (passing < 0.01f) { break; }
```

Also, two layers of noise are enough for the light instead of four. Fine detail is not noticed in a shadow.

Result: **33.6 ms**. Almost four times less, and you cannot see the difference in the image. This version is the `Nebula` you already have.

## Step 2: start where the cloud starts

Most of the length of the rays goes through empty space. The cloud fits inside an **ellipsoid**, a flattened sphere. One equation tells you where the ray enters and where it leaves:

- if it does not touch it, there are no steps at all;
- if it touches it, the steps are spread only inside.

And inside the density you ask the cheap question first. The shape is a subtraction and a `length`. The noise is far more expensive. If the shape says there is no cloud, you leave.

Result: **10.8 ms**. It now fits in a frame.

## Step 3: fewer steps

Before, the 96 steps were spread between empty space and the cloud. Now they all fall inside, so they are closer together than they need to be. With `32` you can hardly tell the difference. The random start hides what is missing.

Result: **8.0 ms**.

Why does it not go down to a third, if there are three times fewer steps? Because dense pixels were already leaving early with `passing`. That is why you have to measure: intuition would have said `3.6`.

## Step 4: half resolution

The cloud is blurry. It is calculated at half the width and half the height, and then enlarged.

Result: **4.5 ms**. Here you do lose something: the stars look thicker. In a game they would be drawn separately, at full size.

```csharp title="FastNebula.cs"
using System.Collections.Immutable;
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ExpertShaders;

// The same nebula with only the work it needs: only inside the ellipse, and shape before noise.
public class FastNebula : Canvas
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
        // With this shape there is no density whatever the noise says: no need to calculate it.
        if (shape < 0.02f) { return 0f; }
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

        // Where the ray enters and leaves the ellipse that contains the nebula.
        vec3 eo = origin * new vec3(0.62f, 1.05f, 0.62f);
        vec3 er = ray * new vec3(0.62f, 1.05f, 0.62f);
        float qa = dot(er, er);
        float qb = dot(eo, er);
        float discriminant = qb * qb - qa * (dot(eo, eo) - 1f);
        bool touches = discriminant > 0f;
        float root = sqrt(max(discriminant, 0f));
        float entry = (-qb - root) / qa;
        float stride = 2f * root / qa / Settings.Steps;
        // Each pixel starts at a different point: the layers of the volume no longer look like steps.
        float start = fract(52.9829f * fract(dot(new vec2(place.X, place.Y), new vec2(0.06711f, 0.00584f))));
        float t = entry + (Settings.Random == 1 ? start * stride : 0f);

        vec3 lightDir = normalize(new vec3(0.7f, 0.6f, -0.4f));
        vec3 sum = new vec3(0f);
        float passing = 1f;
        for (int i = 0; i < Settings.Steps && touches; i++)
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

## The summary

| Step | Time | Times faster than at the start |
| --- | --- | --- |
| Slow, 96 steps | 124.7 ms | 1 |
| Leaving early and cheaper light | 33.6 ms | 3.7 |
| Only inside the ellipsoid | 10.8 ms | 11.5 |
| 32 steps | 8.0 ms | 15.6 |
| Half resolution | 4.5 ms | 27.7 |

![The slow one and the fast one, side by side](../../assets/expert/nebulosas.jpg)

Look at what we did **not** do. There are no tricks with multiplications, and no `pow` was replaced. The four steps answer the same question: **which work is not needed?**

## See it

1. Choose `SlowNebula` and set `Steps` to `96`. Look at the time of the pass.
2. Change to `Nebula` with the same settings, and then to `FastNebula`.
3. Lower `Steps` to `32`.
4. In **Drawing**, set **Resolution** to **Half**.

![The times go down at each step](../../assets/expert/en/see-faster.mp4)

> If your GPU is modest, start with `Steps` at `24` so that the viewer does not freeze.

## What is left to do

With chapter 24 you can go down to `12` steps and average. And half of the noises could be read from a 3D texture calculated once. Try it and measure.

## The list for your shaders

1. Measure. How many milliseconds? How many can I spend?
2. Find the most expensive loop and **do the numbers**: turns × reads × layers.
3. Are there pixels that do not need it? Make them leave early.
4. Are there parts of the loop that add nothing? Limit where it starts and where it ends.
5. Can it be smaller, or be done over several frames?
6. Only then, look at the small calculations.
7. Measure again and **compare the images**.

## Challenges

1. Apply the list to the `Temple` from chapter 7. Do the numbers first.
2. Speed up `Sanctuary`. Which pixels calculate a reflection that is hardly seen?
3. Find the slowest shader in your game. Write down the time before and after each change.

## Explain it yourself

Tell this story, from 125 to 4.5, without looking at the page. If you can explain **why** each step worked, you know how to optimize.
