---
title: Five hundred lamps
summary: Store the scene in images, assign the lamps to zones and calculate only the ones that touch each pixel.
order: 4
---

**The problem:** you want a battle with hundreds of lights: sparks, spells, lanterns. If every pixel calculates all 512, the image needs **472 million** light calculations in a 1348 × 684 window. And almost all of them give zero, because the lamp is far away.

![512 lamps, each one with its color and its limit](../../assets/production/luces.jpg)

## The idea

There are two different costs, and each one has its solution.

**First cost: calculating light that nobody sees.** If one object covers another, the light of the one behind was calculated for nothing. **What do I need?** To know what is visible before calculating the light. **And for that?** Store the data of each pixel in images and calculate the light at the end. This is called **deferred rendering**.

**Second cost: testing lamps that do not reach.** **What do I need?** A short list for each pixel. **And for that?** Divide the view into zones and write down which lamps touch each one. This is called **clustered lighting**.

## A lamp with a limit

To discard a lamp, there has to be a place where its light is **really zero**. Real light is divided by the distance squared: it always goes down, but it never reaches zero.

The solution is to multiply by a number that goes down to zero exactly at the limit:

`limit = 1 - (distance / range)⁴`, and that number squared.

| Distance, with range 1 | Limit | Do you notice it? |
| --- | --- | --- |
| 0.25 | 0.99 | No |
| 0.5 | 0.88 | Hardly |
| 0.75 | 0.47 | Yes |
| 1 | 0 | It goes out without leaving an edge |

With the fourth power, almost nothing changes near the lamp. All the cut happens at the end.

## The zones

The view is divided into 16 columns, 9 rows and 24 layers of distance: **3456 zones**.

The layers do not have the same size. Near the camera, one meter takes up half the screen, and far away it takes up a few pixels. That is why each layer is 19% farther than the one before:

| Layer | Starts at | Thickness |
| --- | --- | --- |
| 0 | 0.5 | 0.09 |
| 8 | 1.96 | 0.36 |
| 16 | 7.66 | 1.43 |
| 23 | 25.3 | 4.7 |

A compute shader checks all the zones, with one thread for each. Each zone is placed inside a sphere, and a lamp is also a sphere: its center and its range. **Two spheres touch if the distance between their centers is less than the sum of their radii.** It is a single comparison.

The list is stored in a buffer. Each zone has 64 cells: the first says how many lamps there are, and the other 63 say which ones.

```csharp title="Group.cs" for="msl spirv"
// Your style has no attribute for the group size.
// You declare it once, in this file. WorkgroupSizeMethod says
// what it means: how many threads work together in X, Y and Z.
using System;
using YotsubaShader.Concepts;
using YotsubaShader.Concepts.Compute;

namespace ProductionShaders;

[AttributeUsage(AttributeTargets.Method)]
[WorkgroupSizeMethod]
public class group_size(uint x, uint y = 1, uint z = 1) : YotsubaShaderConcept;
```

```csharp title="Lights.cs"
using System.Collections.Immutable;
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ProductionShaders;

public struct Lamp
{
    public vec4 Location;    // xyz: center, w: how far it reaches
    public vec4 LightAt;      // xyz: color, w: not used
}

public struct LightsData
{
    public float Time;
    public float Range;     // ui: 0.2..2 default 0.6
    public float Power;    // ui: 0..4 default 0.7
}

// Moves 512 lamps around the model. One thread for each.
public class MoveLights
{
    [uniform, layout(0, 0)] protected LightsData Data;
    [buffer, layout(0, 1)] protected Lamp[] Lights;

    [ShaderStage(Stage.Compute)]
    [layout_local_size(64)]
    public void Compute([gl_GlobalInvocationID] uvec3 id)
    {
        if (id.X >= 512u) { return; }
        float a = Noise.Random(new vec3((float)id.X, 3f, 1f));
        float b = Noise.Random(new vec3((float)id.X, 7f, 2f));
        float c = Noise.Random(new vec3((float)id.X, 11f, 5f));

        float turn = a * 6.2831853f + Data.Time * (0.12f + 0.3f * b) * (c < 0.5f ? 1f : -1f);
        // One in eight climbs around the body. The others stay near the floor.
        bool up = id.X % 8u == 0u;
        float far = up ? 0.55f + 0.7f * b : 0.8f + 5f * sqrt(b);
        float high = up ? -0.85f + 1.8f * fract(c + Data.Time * 0.06f) : -0.84f + 0.22f * c * c;
        high += 0.05f * sin(Data.Time * 1.7f + a * 40f);

        Lamp l;
        l.Location = new vec4(cos(turn) * far, high, sin(turn) * far, Data.Range * (0.6f + 0.8f * a));
        // Three color families: violet, light blue and a few golden ones.
        float family = fract(c * 13f);
        vec3 tone = family < 0.45f ? new vec3(0.42f, 0.08f, 1f) : (family < 0.85f ? new vec3(0.03f, 0.5f, 1f) : new vec3(1f, 0.42f, 0.06f));
        l.LightAt = new vec4(tone * ((0.5f + a) * Data.Power), 0f);
        Lights[(int)id.X] = l;
    }
}

public struct AssignData
{
    public mat4 InverseViewProjection;
    public vec4 CameraPosition;
}

// The view is divided into 16 x 9 x 24 zones. Each zone stores the list of the lamps that touch it.
public static class Zones
{
    public const int PerZone = 63;
    public const float Near = 0.5f;
    public const float Depth = 30f;

    // The layers are thin near the camera and thick far away.
    public static float Distance(float layer)
    {
        return Near * pow(Depth / Near, layer / 24f);
    }

    public static int Index(vec2 clip, float fromCamera)
    {
        int x = (int)clamp((clip.X * 0.5f + 0.5f) * 16f, 0f, 15f);
        int y = (int)clamp((clip.Y * 0.5f + 0.5f) * 9f, 0f, 8f);
        int z = (int)clamp(log2(max(fromCamera, Near) / Near) / log2(Depth / Near) * 24f, 0f, 23f);
        return x + y * 16 + z * 144;
    }
}

public class AssignLights
{
    [uniform, layout(0, 0)] protected AssignData Data;
    [buffer, layout(0, 1)] protected ImmutableArray<Lamp> Lights;
    [buffer, layout(0, 2)] protected uint[] Lists;

    private vec3 Look(vec2 clip)
    {
        vec4 p = Data.InverseViewProjection * new vec4(clip.X, clip.Y, 1f, 1f);
        return normalize(new vec3(p.X, p.Y, p.Z) / p.W - new vec3(Data.CameraPosition.X, Data.CameraPosition.Y, Data.CameraPosition.Z));
    }

    [ShaderStage(Stage.Compute)]
    [layout_local_size(8, 3, 4)]
    public void Compute([gl_GlobalInvocationID] uvec3 id)
    {
        if (id.X >= 16u || id.Y >= 9u || id.Z >= 24u) { return; }
        vec3 camera = new vec3(Data.CameraPosition.X, Data.CameraPosition.Y, Data.CameraPosition.Z);
        vec2 place = new vec2((float)id.X, (float)id.Y);
        vec2 piece = new vec2(2f / 16f, 2f / 9f);
        float near = Zones.Distance((float)id.Z);
        float far = Zones.Distance((float)id.Z + 1f);

        // A sphere that contains the whole zone: center and radius.
        vec3 center = camera + Look((place + 0.5f) * piece - 1f) * ((near + far) * 0.5f);
        float radius = 0f;
        for (int i = 0; i < 4; i++)
        {
            vec3 d = Look((place + new vec2((float)(i % 2), (float)(i / 2))) * piece - 1f);
            radius = max(radius, max(distance(center, camera + d * near), distance(center, camera + d * far)));
        }

        // Two spheres touch if the distance between centers is less than the sum of the radii.
        int start = ((int)id.X + (int)id.Y * 16 + (int)id.Z * 144) * (Zones.PerZone + 1);
        int count = 0;
        for (int i = 0; i < 512; i++)
        {
            vec4 l = Lights[i].Location;
            float sum = radius + l.W;
            vec3 inverse = new vec3(l.X, l.Y, l.Z) - center;
            if (dot(inverse, inverse) < sum * sum && count < Zones.PerZone)
            {
                count++;
                Lists[start + count] = (uint)i;
            }
        }
        Lists[start] = (uint)count;
    }
}
```

`MoveLights` places the lamps and `AssignLights` writes the lists. `Zones` contains the calculations shared by both sides: the one that writes the list and the one that reads it **have to calculate the same zone**. If that calculation were written twice, sooner or later one of the two would change.

## Store first, light later

What does the light of a pixel need? Color, normal, roughness, metal and the place in the world. That is 11 numbers, and they fit in three images:

| Image | First three numbers | Fourth number |
| --- | --- | --- |
| 1 | Color | Roughness |
| 2 | Normal | Metal |
| 3 | Point of the world | Distance to the camera |

The model and the floor write to the same three images. They know nothing about lamps.

After that, `ComputeLight` covers the screen once. For each pixel it finds its zone, reads the list and adds only those lamps.

```csharp title="Deferred.cs"
using System.Collections.Immutable;
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ProductionShaders;

// What is stored for each pixel, to calculate its light later.
public struct OutputData
{
    [location(0)] public vec4 ColorAndRoughness;
    [location(1)] public vec4 NormalAndMetal;
    [location(2)] public vec4 PointAndDistance;
}

public class StoreModel : Material
{
    [ShaderStage(Stage.Vertex)]
    public Pixel Vertex(VertexIn vertex)
    {
        return Place(vertex);
    }

    [ShaderStage(Stage.Fragment)]
    public OutputData Fragment(PixelIn pixel)
    {
        Surface s = ReadSurface(pixel);
        OutputData o;
        o.ColorAndRoughness = new vec4(s.Color, SteadyRoughness(s.Normal, s.Roughness));
        o.NormalAndMetal = new vec4(s.Normal, s.Metal);
        o.PointAndDistance = new vec4(pixel.Point, distance(pixel.Point, Three(Data.CameraPosition)));
        return o;
    }
}

public struct FloorPixel
{
    [gl_Position] public vec4 Screen;
    [location(0)] public vec3 Point;
}

public struct FloorPixelIn
{
    [location(0)] public vec3 Point;
}

// A floor of 12 x 12 with tiles, without any model.
public class StoreFloor : Scene
{
    [ShaderStage(Stage.Vertex)]
    public FloorPixel Vertex([gl_VertexIndex] int index)
    {
        float x = index == 1 || index == 2 || index == 4 ? 6f : -6f;
        float z = index == 2 || index == 4 || index == 5 ? 6f : -6f;
        FloorPixel o;
        o.Point = new vec3(x, -0.98f, z);
        o.Screen = Data.ViewProjection * new vec4(o.Point, 1f);
        return o;
    }

    [ShaderStage(Stage.Fragment)]
    public OutputData Fragment(FloorPixelIn pixel)
    {
        vec2 q = new vec2(pixel.Point.X, pixel.Point.Z) * 1.4f;
        vec2 tile = floor(q);
        vec2 f = abs(fract(q) - 0.5f);
        float joint = smoothstep(0.47f, 0.49f, max(f.X, f.Y));
        float random = Noise.Random(new vec3(tile.X, 1f, tile.Y));
        float stain = Noise.Layers(pixel.Point * 2.4f + 5f, 4);

        OutputData o;
        o.ColorAndRoughness = new vec4(mix(new vec3(0.16f, 0.17f, 0.2f) * (0.7f + 0.6f * random), new vec3(0.03f), joint), mix(0.08f + 0.5f * stain, 0.9f, joint));
        o.NormalAndMetal = new vec4(normalize(new vec3((random - 0.5f) * 0.05f, 1f, (fract(random * 9f) - 0.5f) * 0.05f)), 0f);
        o.PointAndDistance = new vec4(pixel.Point, distance(pixel.Point, Three(Data.CameraPosition)));
        return o;
    }
}

public struct DeferredSettings
{
    public vec4 CameraPosition;
    public int Method;    // ui: 0..1 default 1
    public int View;     // ui: 0..4 default 0
}

// A single pass calculates the light of the whole screen, with the stored data.
public class ComputeLight : Canvas
{
    [uniform, layout(0, 1)] protected DeferredSettings Settings;
    [layout(0, 2)] protected sampler2D ColorAndRoughness;
    [layout(0, 3)] protected sampler2D NormalAndMetal;
    [layout(0, 4)] protected sampler2D PointAndDistance;
    [buffer, layout(0, 6)] protected ImmutableArray<Lamp> Lights;
    [buffer, layout(0, 7)] protected ImmutableArray<uint> Lists;

    [ShaderStage(Stage.Vertex)]
    public CanvasPixel Vertex([gl_VertexIndex] int index)
    {
        return Cover(index);
    }

    // The light of a lamp at a point. It reaches zero exactly at its limit.
    private static vec3 AddLamp(Surface s, vec3 point, vec3 v, Lamp lamp)
    {
        vec3 pathLength = Three(lamp.Location) - point;
        float d2 = dot(pathLength, pathLength);
        float range2 = lamp.Location.W * lamp.Location.W;
        if (d2 >= range2) { return new vec3(0f); }

        float part = d2 / range2;
        float limit = 1f - part * part;
        float strength = limit * limit / (d2 + 0.01f);

        vec3 l = pathLength * inversesqrt(d2 + 0.000001f);
        vec3 h = normalize(l + v);
        float nl = clamp(dot(s.Normal, l), 0f, 1f);
        float nv = max(dot(s.Normal, v), 0.02f);
        vec3 f = Pbr.Fresnel(clamp(dot(v, h), 0f, 1f), mix(new vec3(0.04f), s.Color, s.Metal));
        vec3 highlight = f * (Pbr.Distribution(clamp(dot(s.Normal, h), 0f, 1f), s.Roughness) * Pbr.Visibility(nl, nv, s.Roughness));
        vec3 diffuse = s.Color * (new vec3(1f) - f) * ((1f - s.Metal) / 3.14159265f);
        return (diffuse + highlight) * Three(lamp.LightAt) * (nl * strength);
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(CanvasPixelIn pixel)
    {
        vec4 place = textureLod(PointAndDistance, pixel.Uv, 0f);
        if (place.W < 0.001f) { return new vec4(0.002f, 0.003f, 0.007f, 1f); }

        vec4 a = textureLod(ColorAndRoughness, pixel.Uv, 0f);
        vec4 b = textureLod(NormalAndMetal, pixel.Uv, 0f);
        Surface s;
        s.Color = Three(a);
        s.Roughness = a.W;
        s.Normal = normalize(Three(b));
        s.Metal = b.W;

        vec3 point = Three(place);
        vec3 v = normalize(Three(Settings.CameraPosition) - point);
        vec3 total = s.Color * mix(new vec3(0.004f, 0.005f, 0.01f), new vec3(0.012f, 0.016f, 0.035f), s.Normal.Y * 0.5f + 0.5f);

        int start = Zones.Index(pixel.Clip, place.W) * (Zones.PerZone + 1);
        int count = Settings.Method == 0 ? 512 : (int)Lists[start];
        for (int i = 0; i < count; i++)
        {
            int which = i;
            if (Settings.Method == 1) { which = (int)Lists[start + 1 + i]; }
            total += AddLamp(s, point, v, Lights[which]);
        }

        if (Settings.View == 1) { return new vec4(s.Color, 1f); }
        if (Settings.View == 2) { return new vec4(s.Normal * 0.5f + 0.5f, 1f); }
        if (Settings.View == 3) { return new vec4(new vec3(s.Roughness), 1f); }
        if (Settings.View == 4)
        {
            float t = (float)count / 63f;
            return new vec4(mix(new vec3(0.02f, 0.05f, 0.3f), new vec3(1f, 0.55f, 0.05f), t), 1f);
        }
        return new vec4(total, 1f);
    }
}

public struct DotSettings
{
    public vec4 CameraPosition;
    public float Scale;    // ui: 0..0.1 default 0.022
}

public struct DotPixel
{
    [gl_Position] public vec4 Screen;
    [location(0)] public vec2 Uv;
    [location(1)] public vec3 LightAt;
    [location(2)] public vec4 Location;
}

public struct DotPixelIn
{
    [location(0)] public vec2 Uv;
    [location(1)] public vec3 LightAt;
    [location(2)] public vec4 Location;
}

// Draws a bright dot on each lamp, always facing the camera.
public class ShowLights : Scene
{
    [uniform, layout(0, 1)] protected DotSettings Settings;
    [layout(0, 2)] protected sampler2D PointAndDistance;
    [buffer, layout(0, 4)] protected ImmutableArray<Lamp> Lights;

    [ShaderStage(Stage.Vertex)]
    public DotPixel Vertex([gl_VertexIndex] int index, [gl_InstanceIndex] int which)
    {
        float x = index == 1 || index == 2 || index == 4 ? 1f : -1f;
        float y = index == 2 || index == 4 || index == 5 ? 1f : -1f;
        vec3 center = Three(Lights[which].Location);
        vec3 v = ToCamera(center);
        vec3 side = normalize(cross(new vec3(0f, 1f, 0f), v));
        vec3 up = cross(v, side);
        vec3 point = center + (side * x + up * y) * Settings.Scale;

        DotPixel o;
        o.Screen = Data.ViewProjection * new vec4(point, 1f);
        o.Uv = new vec2(x, y);
        o.LightAt = Three(Lights[which].LightAt);
        o.Location = new vec4(center, distance(center, Three(Data.CameraPosition)));
        return o;
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(DotPixelIn pixel, [gl_FragCoord] vec4 place)
    {
        // The model hides the lamp if it is closer to the camera.
        vec4 ahead = texelFetch(PointAndDistance, new ivec2((int)place.X, (int)place.Y), 0);
        if (ahead.W > 0.001f && ahead.W < pixel.Location.W) { return new vec4(0f); }
        float strength = exp(-dot(pixel.Uv, pixel.Uv) * 5f);
        return new vec4(pixel.LightAt * (strength * 10f), 1f);
    }
}
```

`ShowLights` draws a bright dot on each lamp. It uses the stored distance to hide the ones that are behind the dragon: another pass takes advantage of the same data.

## See it

There are seven passes. Add them in this order:

| Pass | What to set |
| --- | --- |
| `MoveLights` | **Compute groups** 8, 1, 1. The buffer `Lights` with 512 |
| `AssignLights` | **Compute groups** 2, 3, 6. The buffer `Lists` with 221184 |
| `StoreModel` | `dragon.glb` |
| `StoreFloor` | **Vertices** 6. In **Draws on**, **The same scene, with its depth** |
| `ComputeLight` | In the textures, the three outputs of `StoreFloor`, in order |
| `ShowLights` | **Vertices** 6, **Instances** 512, **Blending** on **Add**, **Draws on** on **The previous image**. In the texture, output 3 of `StoreFloor` |
| `FinalImage` | Nothing |

**The same scene, with its depth** makes the floor draw on the same images as the dragon, so that each one covers the other where it should.

The number 221184 comes from a multiplication: 3456 zones times 64 cells.

Then, in `ComputeLight`:

1. Change `View`: 1 is the stored color, 2 the normal and 3 the roughness.
2. Set `View` to 4. Blue has few lamps and orange has many. The squares are the zones.
3. Set `Method` to 0 to calculate all 512 in every pixel. **The image does not change.** What changes is the time.

![Setting up the seven passes and checking the two methods](../../assets/production/en/see-lights.mp4)

![The stored color, the stored normal and how many lamps each zone has](../../assets/production/guardado.jpg)

## How much you gain

In a 1348 × 684 window, with an Apple M5 chip:

| | Assign the lamps | Calculate the light |
| --- | --- | --- |
| Every lamp in every pixel | — | 11.7 ms |
| Only the ones in its zone | 0.35 ms | 3.1 ms |

The image is identical, pixel by pixel. With 11.7 ms just for the light, the game would have almost no time for anything else.

## When to use it and when not to

| | Use it | Do not use it |
| --- | --- | --- |
| Deferred light | Many lights, or several effects that read the normal and the distance | With transparent objects: each pixel stores a single surface. Draw them later, with normal light |
| Zones | More than about 20 lamps on the screen | With 4 lamps, assigning them costs more than it saves |

On a phone, three images per pixel are a lot of memory to move. There, zones are usually used without deferred light: each object reads the list while it is drawn. `Zones` works the same for both paths.

## Challenges

1. Set `Range` to 2. What happens to `View` 4? What breaks when a zone needs more than 63 lamps?
2. The point of the world takes up a whole image. How would you calculate it with only the distance and the direction in which the pixel looks?
3. Join this chapter with the previous one: add the light of the sky to `ComputeLight`.

## Explain it yourself

Explain why a lamp can be ignored without the image changing, and what that lamp has to meet.
