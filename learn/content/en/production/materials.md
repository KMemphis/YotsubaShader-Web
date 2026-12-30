---
title: Materials that do not lose light
summary: Check a material with a mathematical test, find the missing light and add a layer of varnish.
order: 2
---

**The problem:** in [Metal and clay](../advanced/realistic.md) you wrote a PBR material. It works, but three faults appear in a game. Rough metal comes out too dark. Distant reliefs flicker. And there are materials, such as glazed ceramic or car paint, that have **two layers** and cannot be made with one.

You will fix all three. And before that, you will learn to **prove** that a material is wrong.

## A test that does not lie

How do you know if a material loses light? Looking is not enough: maybe it is just dark.

**What do I need?** A scene where I already know the correct answer.

**And for that?** A perfect white metal, which reflects all the light, and the same light in every direction. If 0.6 arrives from everywhere and everything is reflected, the sphere has to look 0.6. The background is also 0.6. So the correct sphere is **invisible**.

If you see it, the formula is wrong. And if you see it darker than the background, light is missing. This is called the *white furnace test*, and the teams that make engines use it.

![Below, the normal material: the rougher, the darker. Above, corrected](../../assets/production/horno.jpg)

The roughness grows from left to right. In the bottom row, the rough spheres look dark. These are the numbers, looking at the sphere from the front:

| Roughness | Light that leaves |
| --- | --- |
| 0.1 | 100% |
| 0.5 | 92% |
| 0.8 | 56% |
| 1 | **31%** |

A very rough metal loses more than two thirds of its light.

## Where the missing light is

A rough surface is made of small faces. The light reaches a face, bounces and sometimes **hits another face** instead of leaving.

The normal formula counts the first bounce. If the light hits another face, the formula gives it up as lost. In reality it bounces again and ends up leaving, a little later and in another direction.

**What do I need?** To give that light back. **And for that?** To know how much leaves with a single bounce. If a part `E` leaves, multiplying by `1 / E` gives the correct total:

| Roughness | E | 1 / E | Result |
| --- | --- | --- | --- |
| 0.5 | 0.92 | 1.09 | 1 |
| 0.8 | 0.56 | 1.79 | 1 |
| 1 | 0.31 | 3.23 | 1 |

At each bounce, the metal also keeps part of the color. That is why rough gold is not only lighter: it is also more yellow. The formula achieves it with `1 + f0 * (1 / E - 1)`, where `f0` is the color of the metal.

### How to get E

`E` has no simple formula: you have to add the light of many directions. That is expensive to do in every pixel.

The solution is widely used in production: calculate the exact value **once**, outside the game, and look for a short formula that gives almost the same. `OneBounce` is that formula. It was obtained by checking it against 88 exact values, and its average error is 0.02. Many engines store the values in a small texture. The method is different and the idea is the same.

## The code of the surface

`Surface.cs` gathers what you need to know about a point. The next chapters use it too:

```csharp title="Surface.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ProductionShaders;

// Everything you need to know about a point to calculate its light.
public struct Surface
{
    public vec3 Color;
    public vec3 Normal;
    public float Roughness;
    public float Metal;
}
```

`Pbr.cs` contains the formulas:

```csharp title="Pbr.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ProductionShaders;

// The three questions of the surface, in their production version.
public static class Pbr
{
    // D: how many faces bounce the light toward the camera.
    public static float Distribution(float nh, float roughness)
    {
        float a = roughness * roughness;
        float a2 = a * a;
        float d = nh * nh * (a2 - 1f) + 1f;
        return a2 / (3.14159265f * d * d);
    }

    // G: how many faces are free for the light and the camera at the same time. It already includes the divisor 4 * nl * nv.
    public static float Visibility(float nl, float nv, float roughness)
    {
        float a = roughness * roughness;
        float a2 = a * a;
        float light = nv * sqrt(nl * nl * (1f - a2) + a2);
        float camera = nl * sqrt(nv * nv * (1f - a2) + a2);
        return 0.5f / (light + camera + 0.0001f);
    }

    // F: which part bounces, depending on the angle.
    public static vec3 Fresnel(float cosine, vec3 f0)
    {
        return f0 + (new vec3(1f) - f0) * pow(1f - cosine, 5f);
    }

    // Of all the light that arrives, which part leaves after a single bounce. 1 is all of it.
    public static float OneBounce(float nv, float roughness)
    {
        return 1f - roughness * (0.2f - 0.56f * nv * nv + roughness * (1.18f * nv - 0.09f));
    }

    // The light of the following bounces, which the normal formula loses.
    public static vec3 Recover(float nv, float roughness, vec3 f0)
    {
        return new vec3(1f) + f0 * (1f / OneBounce(nv, roughness) - 1f);
    }

    // The part of the reflection that does not depend on the color: it grows at the edges and on smooth surfaces.
    public static float Edge(float nv, float roughness)
    {
        float smoothness = 1.16f - roughness * (2.49f - 1.39f * roughness);
        return exp2(-7.5f * nv) * smoothness;
    }
}
```

You already know `D` and `F`. There are two changes:

- `Visibility` looks at the light and the camera at the same time. The previous version treated them separately and covered too many faces. It also includes the divisor `4 * nl * nv` already, and that divisor stops causing problems when `nl` is almost zero.
- `OneBounce` and `Recover` are the correction you just reasoned out. You will use `Edge` in the next chapter.

This is the test:

```csharp title="Furnace.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ProductionShaders;

public struct FurnaceSettings
{
    public float LightAt;    // ui: 0.1..1 default 0.6
}

// The test: white metal spheres with the same light on every side. A formula without errors makes them invisible.
public class Furnace : Canvas
{
    [uniform, layout(0, 1)] protected FurnaceSettings Settings;

    [ShaderStage(Stage.Vertex)]
    public CanvasPixel Vertex([gl_VertexIndex] int index)
    {
        return Cover(index);
    }

    // Adds the light of 128 directions, chosen where the reflection is strong.
    private static float Measure(float nv, float roughness)
    {
        float a = roughness * roughness;
        vec3 v = new vec3(sqrt(1f - nv * nv), 0f, nv);
        float sum = 0f;
        for (int i = 0; i < 128; i++)
        {
            float u = ((float)i + 0.5f) / 128f;
            float turn = fract((float)i * 0.61803399f) * 6.2831853f;
            float c = sqrt((1f - u) / (1f + (a * a - 1f) * u));
            float s = sqrt(1f - c * c);
            vec3 h = new vec3(cos(turn) * s, sin(turn) * s, c);
            float vh = max(dot(v, h), 0f);
            float nl = 2f * vh * c - nv;
            if (nl > 0f) { sum += Pbr.Visibility(nl, nv, roughness) * nl * 4f * vh / c; }
        }
        return sum / 128f;
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(CanvasPixelIn pixel)
    {
        // Two rows of six spheres. The roughness grows from left to right.
        float high = Center(pixel.Uv).Y * 0.5f + 0.5f;
        vec2 grid = new vec2(pixel.Uv.X * 6f, high * 2f);
        vec2 cell = floor(grid);
        vec2 p = (fract(grid) - 0.5f) * new vec2(Data.Resolution.X / 6f, Data.Resolution.Y / 2f) / min(Data.Resolution.X / 6f, Data.Resolution.Y / 2f) * 2.3f;

        float light = Settings.LightAt;
        float r2 = dot(p, p);
        if (r2 < 1f)
        {
            float nv = max(sqrt(1f - r2), 0.02f);
            float roughness = 0.1f + cell.X * 0.18f;
            light *= Measure(nv, roughness);
            if (cell.Y > 0.5f) { light *= Pbr.Recover(nv, roughness, new vec3(1f)).X; }
        }
        return new vec4(Color.ToScreen(new vec3(light)), 1f);
    }
}
```

## The flicker of the reliefs

Up close, each pixel sees a small piece of the normal map. From far away, a single pixel covers many reliefs with different normals, but it reads only one. When the camera moves it reads another, and the shine appears and disappears.

**What do I need?** That pixel has to represent all its reliefs.

Many different normals in a small space: that is exactly **a rough surface**. So the answer is to raise the roughness where the normals change a lot.

**How do I know if they change a lot?** With ⟦dFdx⟧ and ⟦dFdy⟧, which tell you how much a value changes between neighboring pixels:

| Place | Change of the normal | Roughness |
| --- | --- | --- |
| Smooth area | 0 | Stays the same |
| Relief seen up close | Small | Goes up a little |
| Relief seen from far away | Large | Goes up a lot, and the shine calms down |

The function is called `SteadyRoughness`. It has a limit of `0.18` so that nothing becomes completely matte.

```csharp title="Material.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ProductionShaders;

public abstract class Material : Scene
{
    [layout(0, 2)] protected sampler2D ColorMap;
    [layout(0, 3)] protected sampler2D NormalMap;
    [layout(0, 4)] protected sampler2D RoughnessMetalMap;

    // The normal of the model, corrected with the normal map.
    protected vec3 ReadNormal(PixelIn pixel, float strength)
    {
        vec3 map = Three(texture(NormalMap, pixel.Uv)) * 2f - 1f;

        vec3 n = normalize(pixel.Normal);

        // How much the point and the UV coordinate change from one pixel to the next.
        vec3 pointX = dFdx(pixel.Point);
        vec3 pointY = dFdy(pixel.Point);
        vec2 uvX = dFdx(pixel.Uv);
        vec2 uvY = dFdy(pixel.Uv);

        // Those changes give the two directions of the image on the model.
        vec3 sideY = cross(pointY, n);
        vec3 sideX = cross(n, pointX);
        vec3 t = sideY * uvX.X + sideX * uvY.X;
        vec3 b = sideY * uvX.Y + sideX * uvY.Y;
        float size = sqrt(max(max(dot(t, t), dot(b, b)), 1e-20f));

        // This sign makes the relief the same in every graphics API.
        float mirror = sign(dot(pointX, sideY));
        vec3 tilted = (t * map.X - b * map.Y) * (mirror * strength / size);
        return normalize(tilted + n * map.Z);
    }

    // If the normal changes a lot between neighboring pixels, the surface is treated as rougher.
    protected static float SteadyRoughness(vec3 n, float roughness)
    {
        vec3 dx = dFdx(n);
        vec3 dy = dFdy(n);
        float change = min(0.5f * (dot(dx, dx) + dot(dy, dy)), 0.18f);
        float a = roughness * roughness;
        return sqrt(sqrt(min(a * a + change, 1f)));
    }

    protected Surface ReadSurface(PixelIn pixel)
    {
        vec4 data = texture(RoughnessMetalMap, pixel.Uv);

        Surface s;
        s.Color = Color.ToLight(Three(texture(ColorMap, pixel.Uv)));
        s.Normal = ReadNormal(pixel, 1f);
        s.Roughness = clamp(data.Y, 0.06f, 1f);
        s.Metal = data.Z;
        return s;
    }

    // The light of a lamp that leaves the surface toward the camera.
    protected static vec3 DirectLight(Surface s, vec3 l, vec3 v, vec3 light, float recover)
    {
        vec3 h = normalize(l + v);
        float nl = Saturate(dot(s.Normal, l));
        float nv = max(dot(s.Normal, v), 0.02f);
        float nh = Saturate(dot(s.Normal, h));
        float vh = Saturate(dot(v, h));

        vec3 f0 = mix(new vec3(0.04f), s.Color, s.Metal);
        vec3 f = Pbr.Fresnel(vh, f0);
        vec3 highlight = f * (Pbr.Distribution(nh, s.Roughness) * Pbr.Visibility(nl, nv, s.Roughness));
        highlight *= mix(new vec3(1f), Pbr.Recover(nv, s.Roughness, f0), recover);
        vec3 diffuse = s.Color * (new vec3(1f) - f) * ((1f - s.Metal) / 3.14159265f);
        return (diffuse + highlight) * light * nl;
    }
}
```

`ReadSurface` converts only the color to light. Roughness and metal are read as they are, because they are data.

## Two layers

Varnish is a transparent, smooth layer on top of the material. **What happens to the light?**

1. It reaches the varnish first. One part is reflected there: 4% from the front and much more at the edges. Fresnel tells you how much.
2. The rest goes through and reaches the material below.

Therefore, what the varnish reflects **is subtracted** from what the material receives: `below * (1 - part) + varnish`. If you only added, more light would leave than the light that comes in, and the sphere test would show it.

The varnish uses the flat normal of the model, not the one of the relief. It is liquid and fills the small holes.

```csharp title="Finish.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ProductionShaders;

public struct FinishSettings
{
    public vec4 MetalTint;     // ui: color default 1,0.72,0.35
    public float Metal;         // ui: 0..1 default 0
    public float Roughness;     // ui: 0..1 default 0.5
    public float Varnish;        // ui: 0..1 default 0
    public float Recover;     // ui: 0..1 default 1
    public float Steady;         // ui: 0..1 default 1
    public int View;           // ui: 0..3 default 0
}

// A material with two layers: the surface and a transparent varnish on top.
public class Finish : Material
{
    [uniform, layout(0, 1)] protected FinishSettings Settings;

    [ShaderStage(Stage.Vertex)]
    public Pixel Vertex(VertexIn vertex)
    {
        return Place(vertex);
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelIn pixel)
    {
        Surface s = ReadSurface(pixel);
        s.Color = mix(s.Color, Three(Settings.MetalTint), Settings.Metal);
        s.Metal = mix(s.Metal, 1f, Settings.Metal);
        s.Roughness = clamp(s.Roughness + Settings.Roughness - 0.5f, 0.06f, 1f);
        float before = s.Roughness;
        s.Roughness = mix(before, SteadyRoughness(s.Normal, before), Settings.Steady);

        vec3 v = ToCamera(pixel.Point);
        vec3 flatNormal = normalize(pixel.Normal);

        // Three lamps: the main one, a cold one behind and a fill light.
        vec3 total = new vec3(0f);
        for (int i = 0; i < 3; i++)
        {
            vec3 l = i == 0 ? ToLightSource() : (i == 1 ? normalize(new vec3(-0.8f, 0.35f, -0.7f)) : normalize(new vec3(-0.5f, -0.2f, 0.9f)));
            vec3 light = i == 0 ? Three(Data.LightColor) * 4f : (i == 1 ? new vec3(1.2f, 2.4f, 6f) : new vec3(0.9f, 0.6f, 0.75f));

            vec3 bottom = DirectLight(s, l, v, light, Settings.Recover);

            // The varnish reflects first. What it reflects no longer reaches the layer below.
            vec3 h = normalize(l + v);
            float nl = Saturate(dot(flatNormal, l));
            float nv = max(dot(flatNormal, v), 0.02f);
            float part = Pbr.Fresnel(Saturate(dot(v, h)), new vec3(0.04f)).X * Settings.Varnish;
            float shine = Pbr.Distribution(Saturate(dot(flatNormal, h)), 0.12f) * Pbr.Visibility(nl, nv, 0.12f);
            total += bottom * (1f - part) + light * (part * shine * nl);
        }

        if (Settings.View == 1) { return new vec4(new vec3(s.Roughness), 1f); }
        if (Settings.View == 2) { return new vec4(new vec3((s.Roughness - before) * 4f), 1f); }
        if (Settings.View == 3) { return new vec4(s.Normal * 0.5f + 0.5f, 1f); }
        return new vec4(total, 1f);
    }
}
```

## See it

1. Choose `Furnace`. The top row is almost invisible: that is the corrected one. The last sphere looks a little light, and that is the error of using a short formula.
2. Choose `Finish`, drag in `jar.glb` and add `FinalImage` with **+**. Raise `Varnish` to 1. The clay becomes glazed ceramic.
3. Switch to `dragon.glb`. Set `Metal` to 1 and `Roughness` to 0.95. Move `Recover` between 0 and 1.
4. Lower `Roughness` to 0.1, move the camera away and turn the model. Compare `Steady` at 0 and at 1.
5. Set `View` to 2: the light areas are the places where `SteadyRoughness` has raised the roughness.

![The sphere test, the varnish on the jar and the light that gold recovers](../../assets/production/en/see-materials.mp4)

![The dragon with its materials and the jar with varnish](../../assets/production/acabados.jpg)

![Very rough gold: on the left it loses light, on the right it recovers it](../../assets/production/recuperar.jpg)

## When to use it and when not to

| Technique | Use it | Do not use it |
| --- | --- | --- |
| Recover the light | Metals with a roughness above 0.4 | On clay, cloth or skin it is hardly noticeable |
| Steady the roughness | Whenever there is a normal map | On a smooth surface: it changes nothing |
| Varnish | Ceramic, polished wood, cars, nails, insects | On everything: it calculates one more reflection for each lamp |

## Challenges

1. Give the varnish a color: the light that goes through and comes back is tinted. Where do you multiply it?
2. Add to `Furnace` a third row with the visibility formula of Advanced shaders. Does it lose more or less light?
3. Make the varnish worn: use `Noise.Layers` to remove it in some areas.

## Explain it yourself

Explain why an invisible sphere proves that a material is correct.
