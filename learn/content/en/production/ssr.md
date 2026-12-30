---
title: "SSR: the scene reflected on the floor"
summary: A wet floor that reflects the dragon and the columns, following each ray through the image that you already have.
order: 15
---

**The problem:** it has rained in the courtyard. The puddles shine, but they only reflect the sky. The dragon is in front of the water and it does not appear in it.

A puddle reads its reflection from `atardecer.hdr`. The sky is in that image, but your columns and your dragon are not. You have to look for them somewhere else.

![The dry courtyard, the water that only reflects the sky and the water that reflects the scene](../../assets/production/reflejo.jpg)

**Where is the color of the dragon?** You have already drawn it. It is in the image. **SSR** means screen space reflections: the reflection is read from the image itself.

Divide the problem into four questions:

- **Where does the view bounce?** The normal of the water tells you.
- **What does it hit?** You follow the ray step by step and compare it with the stored distance.
- **What happens if it hits nothing?** The reflection of the sky stays.
- **How do you put it in the scene?** You remove the reflection of the sky and add the new one.

## The wet courtyard

The stone already exists: it is `CourtyardStone`, from the previous chapter. `WetCourtyard` inherits from it and only writes what the water changes. They are the three rules of chapter 12: darker, smoother and, in the puddle, a flat normal.

It also writes one more image:

| Image | The first three numbers | The fourth number |
| --- | --- | --- |
| `Light` | The full light | The distance to the camera |
| `Ambient` | Only the ambient light | The roughness |
| `Normal` | Where the floor faces | 1 if it faces up |

### Why store the normal?

In the previous chapter you calculated it with the neighbor pixels. It was enough to count covered places. For a mirror it is not.

The distance is stored with few decimals. At 5 meters, the error can reach 2 millimeters. The calculated normal shakes a little, and that small turn moves the end of a long ray a lot:

| Error of the normal | The ray turns | Error at 5 meters |
| --- | --- | --- |
| 0.1° | 0.2° | 2 centimeters |
| 1° | 2° | 17 centimeters |
| 5° | 10° | 88 centimeters |

The ray turns twice as much as the normal, because the angle changes when it arrives and when it leaves. With the stored normal, the reflection is clean.

`Statue` does not write this third image. A 0 stays in its pixels, and the reflection pass does not work there. That is why the order is first the statue and then the courtyard.

Create `WetCourtyard.cs`:

```csharp title="WetCourtyard.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ProductionShaders;

// The same two images and a third one: where the surface faces.
public struct OutputWet
{
    [location(0)] public vec4 Light;         // the color and the distance to the camera
    [location(1)] public vec4 Ambient;    // the ambient light and the roughness
    [location(2)] public vec4 Normal;      // the normal; 0 where there is no wet floor
}

public struct WetSettings
{
    public float Sun;          // ui: 0..10 default 0.6
    public float Tone;         // ui: 0..1 default 0.75
    public float Wet;       // ui: 0..1 default 1
    public float Water;         // ui: 0..1 default 0.62
}

// The same courtyard after the rain: it inherits the stone and adds the water.
public class WetCourtyard : CourtyardStone
{
    [uniform, layout(0, 1)] protected WetSettings Settings;

    [ShaderStage(Stage.Vertex)]
    public StonePixel Vertex([gl_VertexIndex] int index, [gl_InstanceIndex] int which)
    {
        return PlaceBlock(index, which);
    }

    [ShaderStage(Stage.Fragment)]
    public OutputWet Fragment(StonePixelIn pixel)
    {
        Surface s = ReadStone(pixel, Settings.Tone);
        float up = smoothstep(0.9f, 0.99f, normalize(pixel.Normal).Y);

        // Wet stone is darker and smoother.
        vec3 dark = pow(s.Color, new vec3(1.25f)) * 0.8f;
        s.Color = mix(s.Color, dark, Settings.Wet);
        s.Roughness = s.Roughness * mix(1f, 0.62f, Settings.Wet);

        // The water fills the low places. The high stones show at the edge.
        float tall = Noise.Layers(pixel.Point * 1.5f + 3.7f, 3) * 0.8f + s.Roughness * 0.3f;
        float puddle = smoothstep(-0.02f, 0.03f, Settings.Water * 0.95f - tall) * up * Settings.Wet;
        s.Color = s.Color * mix(1f, 0.55f, puddle);
        s.Roughness = mix(s.Roughness, 0.04f, puddle);
        s.Normal = normalize(mix(s.Normal, new vec3(0f, 1f, 0f), puddle));

        OutputScene scene = Shade(s, pixel.Point, Settings.Sun);
        OutputWet o;
        o.Light = scene.Light;
        // A puddle has almost no light of its own: what you see is its reflection, and the occlusion does not darken it.
        o.Ambient = new vec4(Three(scene.Ambient) * (1f - puddle), s.Roughness);
        o.Normal = new vec4(s.Normal, up);
        return o;
    }
}
```

## Follow the ray

**What do I need?** To know where the ray hits. **And for that?** To move along it and ask at each step: am I already behind something?

It is the same question as in SSAO, with the same calculation. You compare the distance of the point with the distance stored in that place of the image:

| Step | Distance of the point | Stored distance | Difference | What it means |
| --- | --- | --- | --- | --- |
| 8 | 4.6 | 6.1 | -1.5 | In the air |
| 9 | 4.8 | 6.0 | -1.2 | In the air |
| 10 | 5.0 | 4.9 | 0.1 | It has hit |

### Short steps and long steps

Near the floor you need small steps: the contact is visible there. Far away, large steps are enough. The calculation is `Reach * k * k`, with `k` from 0 to 1. With `Reach` at 9 and 40 steps:

| Step | `k` | Distance covered |
| --- | --- | --- |
| 4 | 0.1 | 0.09 |
| 20 | 0.5 | 2.25 |
| 40 | 1 | 9 |

### Refine the hit

The hit is between step 9 and step 10, but you do not know where. **How do you find it without more steps?** Look at the point in the middle. If it is behind something, the hit is before. If it is in the air, it is after. You keep that half and repeat.

Each time the gap is half as long. With 6 times, a gap of 40 centimeters goes down to 6 millimeters.

![Ten steps without refining, ten refined steps and forty steps](../../assets/production/pasos.jpg)

### The thickness

The image only stores the front part of each thing. It does not know if behind it there is a wall of one meter or a thin leaf. **How do you decide if the ray hits or passes behind?** With an assumption: `Thickness`.

| Thickness | What happens |
| --- | --- |
| Very small | The ray goes through objects: gaps appear |
| Very large | The ray hits things that it does not touch: streaks appear |

![Very small, medium and very large thickness](../../assets/production/grosor.jpg)

Choose a value similar to the one of your thinnest objects.

## When there is no answer

The ray can leave the image, reach the end without hitting or finish in the sky. In the three cases, the pass writes 0 in the fourth number. It means: use the reflection of the sky.

A cut from 1 to 0 would look like a line. That is why the number goes down little by little near the edge of the image, at the end of the ray and on rough surfaces.

## Put the reflection

The stone already added a reflection of the sky. If you add another one on top, the puddle shines twice as much. **What do I need?** To change one for the other:

1. Read the sky again in the same direction. You get the same number that the stone added.
2. Subtract the one of the sky and add the one of the scene.
3. Multiply the change by the part of light that the water reflects.

That part comes from `Surroundings.Share`, the function that the stone already used. It is small if you look at the puddle from above, and almost 1 if you look at it from the side. That is why the reflections look better with a low camera.

### Rough surfaces reflect blurry

A puddle is smooth: the reflection is sharp. Wet stone is rougher: each small face looks to a different side. The pass reads 12 neighbor pixels, more separated when the roughness is larger.

![Without mixing, with the normal mix and with a lot of mix](../../assets/production/difuso.jpg)

Create `Reflection.cs`:

```csharp title="Reflection.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ProductionShaders;

public struct ReflectionSettings
{
    public mat4 ViewProjection;
    public mat4 InverseViewProjection;
    public vec4 CameraPosition;
    public float Reach;        // ui: 0.5..20 default 9
    public int Steps;          // ui: 4..96 default 40
    public float Thickness;       // ui: 0.02..2 default 0.35
    public int Refine;         // ui: 0..8 default 6
}

// Follows the ray of the reflection through the scene and reads the color of the place where it hits.
public class ScreenReflection : CanvasWithDepth
{
    [uniform, layout(0, 1)] protected ReflectionSettings Settings;
    [layout(0, 2)] protected sampler2D Image;
    [layout(0, 3)] protected sampler2D AmbientLight;
    [layout(0, 4)] protected sampler2D Normals;

    [ShaderStage(Stage.Vertex)]
    public CanvasPixel Vertex([gl_VertexIndex] int index)
    {
        return Cover(index);
    }

    // How far the point has gone behind what you see. Negative: it is still in the air.
    private float Behind(vec3 point)
    {
        vec4 where = Settings.ViewProjection * new vec4(point, 1f);
        vec4 data = textureLod(Image, ToCenter(InTheImage(where)), 0f);
        return distance(point, Three(Settings.CameraPosition)) - data.W;
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(CanvasPixelIn pixel)
    {
        vec2 uv = ToCenter(pixel.Uv);
        vec4 scene = textureLod(Image, uv, 0f);
        vec4 normal = textureLod(Normals, uv, 0f);
        vec4 ambient = textureLod(AmbientLight, uv, 0f);
        if (normal.W < 0.5f || ambient.W > 0.6f) { return new vec4(0f); }

        // The ray leaves the point and bounces as in a mirror.
        vec3 camera = Three(Settings.CameraPosition);
        vec3 point = PointAt(uv, scene.W, Settings.InverseViewProjection, camera);
        vec3 n = normalize(Three(normal));
        vec3 d = reflect(normalize(point - camera), n);
        vec3 origin = point + n * (scene.W * 0.004f);

        float before = 0f;
        float hit = -1f;
        for (int i = 0; i < Settings.Steps; i++)
        {
            // Short steps at the start and long ones at the end.
            float k = ((float)i + 1f) / (float)Settings.Steps;
            float t = Settings.Reach * k * k;
            vec3 here = origin + d * t;
            vec4 where = Settings.ViewProjection * new vec4(here, 1f);
            vec2 place = InTheImage(where);
            // Outside the image there is nothing to read.
            if (where.W < 0.01f || min(place.X, place.Y) < 0f || max(place.X, place.Y) > 1f) { break; }

            float behind = Behind(here);
            if (behind > 0f && behind < Settings.Thickness + t - before)
            {
                // The hit is between the previous step and this one: it is split in half several times.
                float a = before;
                float b = t;
                for (int j = 0; j < Settings.Refine; j++)
                {
                    float middle = (a + b) * 0.5f;
                    if (Behind(origin + d * middle) > 0f) { b = middle; } else { a = middle; }
                }
                // If it is still far behind, the ray passed behind an object without touching it.
                if (Behind(origin + d * b) < Settings.Thickness) { hit = b; break; }
            }
            before = t;
        }
        if (hit < 0f) { return new vec4(0f); }

        vec2 landing = InTheImage(Settings.ViewProjection * new vec4(origin + d * hit, 1f));
        vec4 color = textureLod(Image, ToCenter(landing), 0f);
        if (color.W > 500f) { return new vec4(0f); }

        // The reflection fades near the edge of the image, at the end of the ray and on rough places.
        vec2 margin = min(landing, new vec2(1f) - landing);
        float amount = smoothstep(0f, 0.1f, min(margin.X, margin.Y));
        amount = amount * (1f - smoothstep(0.7f, 1f, hit / Settings.Reach));
        amount = amount * (1f - smoothstep(0.3f, 0.6f, ambient.W));
        return new vec4(Three(color) * amount, amount);
    }
}

public struct PlaceSettings
{
    public mat4 InverseViewProjection;
    public vec4 CameraPosition;
    public float Strength;       // ui: 0..1 default 1
    public float Blur;       // ui: 0..1 default 0.35
    public int View;          // ui: 0..2 default 0
}

// Removes the reflection of the sky and puts the one of the scene in its place.
public class PlaceReflection : CanvasWithDepth
{
    [uniform, layout(0, 1)] protected PlaceSettings Settings;
    [layout(0, 2)] protected sampler2D Reflection;
    [layout(0, 3)] protected sampler2D Image;
    [layout(0, 4)] protected sampler2D AmbientLight;
    [layout(0, 5)] protected sampler2D Normals;
    [layout(0, 6)] protected samplerCube Sky;

    [ShaderStage(Stage.Vertex)]
    public CanvasPixel Vertex([gl_VertexIndex] int index)
    {
        return Cover(index);
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(CanvasPixelIn pixel)
    {
        vec2 uv = ToCenter(pixel.Uv);
        vec4 scene = textureLod(Image, uv, 0f);
        vec4 normal = textureLod(Normals, uv, 0f);
        if (normal.W < 0.5f) { return new vec4(Three(scene) * (Settings.View == 0 ? 1f : 0f), scene.W); }
        vec4 ambient = textureLod(AmbientLight, uv, 0f);

        // The rougher the surface, the more neighbor pixels are mixed.
        vec3 reflection = new vec3(0f);
        float amount = 0f;
        for (int i = 0; i < 12; i++)
        {
            float r = sqrt(((float)i + 0.5f) / 12f) * ambient.W * Settings.Blur;
            float a = (float)i * 2.39996f;
            vec4 neighbor = textureLod(Reflection, uv + InUv(new vec2(cos(a), sin(a)) * r), 0f);
            reflection += Three(neighbor) * (Settings.Strength / 12f);
            amount += neighbor.W * (Settings.Strength / 12f);
        }

        // The same reflection of the sky that the stone added.
        vec3 camera = Three(Settings.CameraPosition);
        vec3 point = PointAt(uv, scene.W, Settings.InverseViewProjection, camera);
        vec3 n = normalize(Three(normal));
        vec3 v = normalize(camera - point);
        vec3 sky = Three(textureLod(Sky, reflect(-v, n), ambient.W * 6f));
        vec3 share = Surroundings.Share(new vec3(0.04f), clamp(dot(n, v), 0.02f, 1f), ambient.W);

        if (Settings.View == 1) { return new vec4(reflection, scene.W); }
        if (Settings.View == 2) { return new vec4(new vec3(amount), scene.W); }
        vec3 change = (reflection - sky * amount) * share;
        return new vec4(max(Three(scene) + change, new vec3(0f)), scene.W);
    }
}
```

## See it

1. Choose `CourtyardSky` with `atardecer.hdr` and add `Statue` with `dragon.glb`, as in the previous chapter.
2. Add `WetCourtyard`. Write 36 in `Vertices` and 90 in `Instances`, and choose `The same scene, with its depth` in `Draws on`.
3. In `Textures`, set `ground-color.jpg` in `ColorMap` and `ground-relief.jpg` in `NormalMap`.
4. Add `Occlusion`, `SmoothOcclusion` and `ApplyOcclusion`. In the last one, choose `WetCourtyard` in `Image` and `WetCourtyard, output 2` in `AmbientLight`.
5. Add `ScreenReflection`. Choose `WetCourtyard, output 2` in `AmbientLight` and `WetCourtyard, output 3` in `Normals`.
6. Add `PlaceReflection`. Choose `ApplyOcclusion` in `Image`, and the same two images of `WetCourtyard`. Then add `FinalImage`.
7. In `PlaceReflection`, lower `Strength` to 0 and raise it to 1. The dragon appears in the water.
8. Set `View` to 1 to see the reflection alone.
9. In `ScreenReflection`, move `Steps` and `Thickness`.
10. In `PlaceReflection`, set `View` back to 0 and move `Blur`.
11. In `WetCourtyard`, move `Water`. The puddles grow.

![The courtyard gets wet and the dragon appears in the water](../../assets/production/en/see-ssr.mp4)

## How much it costs

On the computer where this tutorial was made, with a window of 1376 × 768:

| How | `ScreenReflection` |
| --- | --- |
| 40 steps | **0.13** ms |
| 96 steps | **0.24** ms |

It is little because only the pixels of the floor work. If the whole courtyard were made of metal, it would cost several times more. To spend less, choose `Half` in `Resolution`.

## When to use it and when not

| Technique | Use it | Do not use it |
| --- | --- | --- |
| SSR | Wet floors, marble, calm water | A mirror in front of you: it needs to see what is behind the camera |
| Draw the scene again, upside down | A lake or a large flat mirror | With many different planes: each one draws the whole scene |
| An image of the surroundings | Curved and rough objects | To see the contact with the ground |

SSR only reflects what you see. If the dragon leaves the image, its reflection also disappears. With the roughness and the soft edges, almost nobody notices.

## Challenges

1. Make the water move: tilt the normal of the puddle a little with a noise and `Time`.
2. Give color to the water: multiply the reflection by a green or blue tone.
3. Use the rings of the drops of chapter 12 in the normal of the puddle.

## Explain it yourself

Explain why the reflection of the dragon shows what the camera sees and not what the puddle would see from below.
