---
title: Water
summary: A sea with waves that surrounds the island, reflects the mountain, lets you see the floor and breaks into foam at the shore.
order: 10
---

**The problem:** the island from the previous chapter is alone in the void. It needs the sea. A blue plane is not enough, because water changes its look with where you are and where you look.

In this chapter you will make a sea that moves, reflects, becomes transparent at the shore and makes foam. It does not need any model or any new image.

![The sea surrounds the island and lets you see the floor](../../assets/production/agua.jpg)

Look at water up close and write down what you see. Each thing you see is a question:

- **What shape does it have?** The waves.
- **What part of the light bounces?** The reflection comes from there.
- **What happens with the part that goes in?** The color and the floor come from there.
- **Where does it break?** The foam comes from there.

![The part that bounces, the reflection, what goes in and the two parts together](../../assets/production/partes.jpg)

## The shape of a wave

**What do I need?** A surface that goes up and down. **And for that?** A sine that moves with time. But in a sine, the crest and the valley are equally round. In the sea, the crest is narrow and the valley is wide.

**And how do I make the crest narrow?** Move the points sideways too, always toward the nearest crest. The points gather at the top and separate at the bottom:

| Place in the wave | `s`, how much it rises | `c`, how much it moves sideways |
| --- | --- | --- |
| Before the crest | 0 | 1, toward the crest |
| The crest | 1 | 0, it does not move |
| After the crest | 0 | -1, toward the crest |
| The valley | -1 | 0, it does not move |

The sine tells how much it rises, and the cosine tells how much it moves sideways. This wave is called a *Gerstner wave*.

### Several waves at once

A single wave looks fake, because it repeats the same all the way to the horizon. Add five. Each one is shorter than the previous one, rises less and goes in another direction:

| Wave | Length | Height |
| --- | --- | --- |
| 1 | 0.62 | 0.0090 |
| 2 | 0.39 | 0.0054 |
| 3 | 0.25 | 0.0032 |
| 4 | 0.16 | 0.0019 |
| 5 | 0.10 | 0.0012 |

The speed is missing. In the sea, a long wave moves faster than a short one. That is why time is multiplied by the root of `k`, and not by `k`. If all of them moved the same, the whole drawing would move without ever changing.

Create `Waves.cs`:

```csharp title="Waves.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ProductionShaders;

// A point on the surface of the sea: where it ends up and which way it faces.
public struct WavePoint
{
    public vec3 Spot;
    public vec3 Normal;
}

public static class Waves
{
    // Adds five waves. Each one is shorter and lower than the previous one, and goes in another direction.
    public static WavePoint Move(vec2 place, float time, float high, float peak)
    {
        vec3 point = new vec3(place.X, 0f, place.Y);
        vec3 normal = new vec3(0f, 1f, 0f);
        vec2 toward = new vec2(0.8f, -0.6f);
        float size = 0.62f;
        float a = high;
        for (int i = 0; i < 5; i++)
        {
            float k = 6.2832f / size;
            // A long wave moves faster than a short one.
            float phase = k * dot(toward, place) - sqrt(k * 0.35f) * time;
            float s = sin(phase);
            float c = cos(phase);

            // The point rises, and it also moves toward the crest: this makes the crest narrow.
            point = point + new vec3(toward.X * c * peak, s, toward.Y * c * peak) * a;
            normal = normal - new vec3(toward.X * c, s * peak, toward.Y * c) * (k * a);

            toward = new vec2(toward.X * 0.36f - toward.Y * 0.93f, toward.X * 0.93f + toward.Y * 0.36f);
            size *= 0.63f;
            a *= 0.6f;
        }

        WavePoint o;
        o.Spot = point;
        o.Normal = normalize(normal);
        return o;
    }

    // The small ripples made by the wind: three noises that move in different directions.
    public static float Ripples(vec2 p, float time)
    {
        float a = Relief.Value(p * 26f + new vec2(time * 0.9f, time * 0.5f));
        float b = Relief.Value(new vec2(p.X * 34f + p.Y * 21f, p.Y * 34f - p.X * 21f) - new vec2(time * 0.7f, -time * 0.8f));
        float c = Relief.Value(new vec2(p.X * 60f - p.Y * 48f, p.Y * 60f + p.X * 48f) + time * 1.3f);
        return a * 0.5f + b * 0.32f + c * 0.18f;
    }

    // The lines of light on the sea floor. Where the ridges of two noises meet, the light gathers.
    public static float LightLines(vec2 p, float time)
    {
        float a = Relief.Ridge(Relief.Value(p * 17f + new vec2(time * 0.5f, time * 0.3f)));
        float b = Relief.Ridge(Relief.Value(new vec2(p.X * 15f + p.Y * 12f, p.Y * 15f - p.X * 12f) - time * 0.4f));
        float gathered = min(a, b);
        return gathered * gathered * gathered;
    }
}
```

The normal comes from the same calculation: each wave tilts it a little. This way you do not have to measure the height on the sides, as you did in the terrain.

`Ripples` makes the small ripples of the wind. They are too small for the mesh, so they only change the normal.

## How much light bounces

Stand at the shore and look at your feet: you see the sand. Look at the horizon: you see the sky reflected. It is the same water, and only the angle changed.

It is the Fresnel rule, the same one from chapter 2. `nv` tells if you look from the front or from the side:

| Where you look | `nv` | Part that bounces |
| --- | --- | --- |
| Down | 1 | 2% |
| Halfway | 0.5 | 5% |
| Far away | 0.2 | 34% |
| Near the horizon | 0.05 | 78% |

The rest of the light goes into the water. The two parts always add up to 1: `mix(refraction, reflection, f)`.

## What bounces

**What do I need?** To know what there is in the direction of the reflection. Almost always it is the sky, and the sky is already in `Reflections`.

But the mountain should be seen too. **And for that?** You need to know if the reflection hits it. You already solved that problem: it is the step by step path of the shadow. Before you went toward the sun, and now you go in the direction of the reflection. In each step, if the stored height is greater than the height of the path, there is mountain.

The color of the mountain comes from its height, with four colors. More detail is not needed, because the waves deform everything.

## What goes in

A ray of light bends as it goes into the water. The sideways part keeps three quarters, and the ray goes down straighter:

| Angle outside the water | Angle inside the water |
| --- | --- |
| 0° | 0° |
| 45° | 32° |
| 60° | 41° |
| 80° | 48° |

`Bend` does that calculation. It separates the direction into two parts, reduces the sideways one and calculates the other so that the length is still 1.

### Finding the floor

**What do I need?** The place where the ray touches the sand. **And for that?** To know how long its path is inside the water. But the path depends on the depth at that place, and you do not know the place yet.

When two values depend on each other, try and correct. Start with the depth here, look where you arrive, read the depth there and repeat. Four tries are enough.

Each try moves only 60% toward the new value. If it moved 100%, on a steep floor it would jump from one side to the other without getting closer.

### The color of the water

Water does not have a painted color. It takes a part of the light, and it takes each color at a different rate. It is the `exp` function that you used in the smoke, once per color:

| Path | Red that remains | Green that remains | Blue that remains |
| --- | --- | --- | --- |
| 0.02, the shore | 67% | 90% | 94% |
| 0.1 | 14% | 59% | 72% |
| 0.3, deep | 0% | 21% | 37% |

At the shore you see the sand. A little further in there is no red left, and the water is turquoise. In the deep part almost nothing comes back from the floor, and you see the sea's own color.

![The same sea with `Murk` at 0, 2.2 and 5](../../assets/production/turbia.jpg)

The lines of light on the floor appear because the waves gather the light in some places and separate it in others. Calculating it for real is expensive. `LightLines` uses two noises with ridges and keeps the smaller one: it only shines where the two ridges meet.

## The foam

Foam appears where the water breaks. There are three places, and all three are known:

- **The shore:** where `depth` is almost 0.
- **The waves that arrive:** a sine of `depth`. Since the depth is the same along the beach, the lines follow the shape of the coast.
- **The highest crests:** where the point rose more than the height of one wave.

A smooth white strip does not look like foam. Foam has holes. That is why `howMuch` is not the color: it is the part of the noise net that fills up. With a little, you only see thin lines. With a lot, the holes close.

## The complete shader

`Water` inherits from `Ground`, so it already knows how to read the sand of `ground-color.jpg`. Create `Water.cs`:

```csharp title="Water.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ProductionShaders;

public struct WaterSettings
{
    public float Level;        // ui: -0.05..0.3 default 0.008
    public float Swell;       // ui: 0..0.03 default 0.009
    public float Peak;         // ui: 0..1 default 0.75
    public float Ripple;         // ui: 0..1 default 0.35
    public float Depth;      // ui: 1..6 default 3
    public float Murk;       // ui: 0..6 default 2.2
    public float Caustics;        // ui: 0..3 default 1
    public float Foam;       // ui: 0..2 default 1
    public float Sun;          // ui: 0..10 default 5
    public int View;          // ui: 0..5 default 0
}

// The sea around the island. It reflects the sky and the mountain, and lets you see the floor.
public class Water : Ground
{
    [uniform, layout(0, 1)] protected WaterSettings Settings;
    [layout(0, 6)] protected sampler2D HeightMap;
    [layout(0, 7)] protected samplerCube Reflections;

    private float HeightAt(vec2 place)
    {
        vec4 data = textureLod(HeightMap, clamp(place / 3f + 0.5f, new vec2(0.001f), new vec2(0.999f)), 0f);
        return data.X;
    }

    // The floor falls faster than the beach, so that the sea is deep.
    private float Floor(vec2 place)
    {
        float h = HeightAt(place) - Settings.Level;
        return Settings.Level + (h < 0f ? h * Settings.Depth : h);
    }

    // A mesh of 256 x 256 cells: small in the center and large toward the horizon.
    [ShaderStage(Stage.Vertex)]
    public Pixel Vertex([gl_VertexIndex] int index)
    {
        int cell = index / 6;
        int corner = index % 6;
        float x = (float)(cell % 256);
        float z = (float)(cell / 256);
        if (corner == 2 || corner == 3 || corner == 5) { x += 1f; }
        if (corner == 1 || corner == 4 || corner == 5) { z += 1f; }

        vec2 q = new vec2(x, z) / 128f - 1f;
        float r = max(abs(q.X), abs(q.Y));
        vec2 place = q * (2f + 38f * r * r * r * r * r);

        // Near the shore the floor slows the wave. Far away, the cells are too large to draw it.
        float depth = Settings.Level - Floor(place);
        float strength = smoothstep(0f, 0.12f, depth) * (1f - smoothstep(2f, 5f, length(place)));
        WavePoint wave = Waves.Move(place, Data.Time, Settings.Swell * strength, Settings.Peak);

        VertexIn vertex;
        vertex.Position = wave.Spot + new vec3(0f, Settings.Level, 0f);
        vertex.Normal = new vec3(0f, 1f, 0f);
        vertex.Uv = place;
        return Place(vertex);
    }

    // The normal of the wave, plus the one of the small ripples.
    private vec3 WaterNormal(vec2 place, float depth, float far)
    {
        float strength = smoothstep(0f, 0.12f, depth);
        WavePoint wave = Waves.Move(place, Data.Time, Settings.Swell * strength / (1f + far * 0.12f), Settings.Peak);

        float e = 0.004f;
        float here = Waves.Ripples(place, Data.Time);
        float x = here - Waves.Ripples(place + new vec2(e, 0f), Data.Time);
        float z = here - Waves.Ripples(place + new vec2(0f, e), Data.Time);
        float ripple = Settings.Ripple * 1.4f / (1f + far * 0.6f);
        vec3 n = normalize(wave.Normal + new vec3(x, 0f, z) * ripple);

        // Very far away, a wave takes less than a pixel: the normal slowly turns back up.
        return normalize(mix(n, new vec3(0f, 1f, 0f), smoothstep(3f, 14f, far) * 0.9f));
    }

    // Bends the ray as it goes into the water. The sideways part keeps three quarters, and the rest goes down.
    private static vec3 Bend(vec3 v, vec3 n)
    {
        vec3 side = (n * dot(n, v) - v) * 0.75f;
        return side - n * sqrt(max(1f - dot(side, side), 0f));
    }

    // An approximate color of the island from its height: sand, grass, rock and snow.
    private static vec3 IslandColor(float h)
    {
        vec3 color = mix(new vec3(0.5f, 0.38f, 0.24f), new vec3(0.1f, 0.13f, 0.03f), smoothstep(0.02f, 0.05f, h));
        color = mix(color, new vec3(0.25f, 0.21f, 0.19f), smoothstep(0.1f, 0.18f, h));
        return mix(color, new vec3(0.75f, 0.78f, 0.85f), smoothstep(0.32f, 0.4f, h));
    }

    // Follows the reflection step by step. If it hits the mountain, it returns its color and a 1.
    private vec4 IslandReflection(vec3 point, vec3 r)
    {
        float t = 0.02f;
        for (int i = 0; i < 28; i++)
        {
            vec3 q = point + r * t;
            float h = HeightAt(new vec2(q.X, q.Z));
            if (h > q.Y && h > 0f) { return new vec4(IslandColor(q.Y), 1f); }
            t += 0.015f + t * 0.1f;
        }
        return new vec4(0f);
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelIn pixel)
    {
        vec3 point = pixel.Point;
        vec2 place = new vec2(point.X, point.Z);
        float imageLevel = Level(place * 8f);
        float depth = Settings.Level - Floor(place);
        float far = distance(point, Three(Data.CameraPosition));

        vec3 v = ToCamera(point);
        vec3 l = ToLightSource();
        vec3 n = WaterNormal(pixel.Uv, depth, far);
        float nv = clamp(dot(n, v), 0.02f, 1f);

        // What part bounces. From the front, 2%. From the side, almost all of it.
        float f = 0.02f + 0.98f * pow(1f - nv, 5f);

        // Part 1: what bounces. The sky, and the mountain if it is on the way.
        vec3 r = reflect(-v, n);
        r = normalize(new vec3(r.X, abs(r.Y) + 0.01f, r.Z));
        vec3 sky = Three(textureLod(Reflections, r, 0.6f));
        vec3 ambient = Three(textureLod(Reflections, new vec3(0f, 1f, 0f), 6f));
        vec4 island = IslandReflection(point, r);
        vec3 islandColor = Three(island) * (ambient + SunLight() * (Settings.Sun * 0.12f));
        vec3 reflection = mix(sky, islandColor, island.W);

        // Part 2: what goes in. The ray bends and looks for the floor in four tries.
        vec3 inside = Bend(v, n);
        float path = depth / max(-inside.Y, 0.2f);
        for (int i = 0; i < 4; i++)
        {
            vec2 q = place + new vec2(inside.X, inside.Z) * path;
            float fresh = max(point.Y - Floor(q), 0f) / max(-inside.Y, 0.2f);
            path = mix(path, fresh, 0.6f);
        }
        vec2 where = place + new vec2(inside.X, inside.Z) * path;

        Layer sand = ReadLayer(2, where * 8f, imageLevel);
        float lines = Waves.LightLines(where, Data.Time) * Settings.Caustics * smoothstep(0f, 0.05f, path) * exp(path * -2.5f);
        vec3 sun = SunLight() * (Settings.Sun * max(l.Y, 0f) / 3.14159265f);
        vec3 floor = sand.Color * 1.7f * (ambient + sun * (0.75f + lines * 5f));

        // The water takes the red first and the blue last.
        vec3 passes = exp(new vec3(-9f, -2.4f, -1.5f) * (path * Settings.Murk));
        vec3 own = new vec3(0.01f, 0.09f, 0.11f) * (ambient + sun);
        vec3 refraction = floor * passes + own * (new vec3(1f) - passes);

        // The shine of the sun, with the formula of the materials.
        vec3 h = normalize(l + v);
        float nl = max(dot(n, l), 0f);
        float shine = Pbr.Distribution(max(dot(n, h), 0f), 0.12f) * Pbr.Visibility(nl, nv, 0.12f) * nl * f;
        vec3 color = mix(refraction, reflection, f) + SunLight() * (min(shine, 1.5f) * Settings.Sun);

        // The foam has holes: it is the net of lines left by the ridges of two noises.
        vec2 drift = new vec2(Data.Time * 0.02f, Data.Time * -0.013f);
        float net = max(Relief.Ridge(Relief.Value((place + drift) * 48f)), Relief.Ridge(Relief.Value((place - drift) * 97f)) * 0.8f);
        float shore = 1f - smoothstep(0f, 0.03f, depth);
        float arriving = sin(depth * 110f + Data.Time * 1.1f + Relief.Value(place * 6f) * 6f) * 0.5f + 0.5f;
        float shoreLines = smoothstep(0.6f, 1f, arriving) * (1f - smoothstep(0.03f, 0.13f, depth)) * 0.85f;
        float crest = smoothstep(0.9f, 1.9f, (point.Y - Settings.Level) / max(Settings.Swell, 0.0001f)) * 0.42f;
        float howMuch = max(shore, max(shoreLines, crest)) * Settings.Foam;
        float foam = smoothstep(1f - howMuch, 1.35f - howMuch, net) * Saturate(howMuch * 2f);
        color = mix(color, new vec3(0.85f) * (ambient + sun), foam * 0.9f);

        if (Settings.View == 1) { return new vec4(n * 0.5f + 0.5f, 1f); }
        if (Settings.View == 2) { return new vec4(new vec3(f), 1f); }
        if (Settings.View == 3) { return new vec4(reflection, 1f); }
        if (Settings.View == 4) { return new vec4(refraction, 1f); }
        if (Settings.View == 5) { return new vec4(new vec3(foam), 1f); }
        // The fourth number is free: it stores the distance to the camera.
        return new vec4(color, far);
    }
}
```

The mesh does not use equal cells. `r * r * r * r * r` leaves them small near the island and very large far away, so the same number of vertices reaches the horizon.

`strength` lowers the waves near the shore, where the floor slows them. Without it, the sea would go inside the mountain.

## See it

1. Prepare the stored island from chapter 9: `StoreHeight`, `Sky` with `atardecer.hdr` and `StoredTerrain`, with its two images and its `HeightMap`.
2. Add `Water` with **+** and open it in the list of passes. In `Drawing`, write `393216` in `Vertices` and set `Draws on` to **The same scene, with its depth**.
3. In `Textures`, choose `ground-color.jpg` in `ColorMap`, and in `HeightMap` choose the pass `StoreHeight`. Add `FinalImage`.
4. Write 0.75, 0.32 and 0.3 in `LightDirection`, in `StoredTerrain` and in `Water`.
5. Change `View`: 1 is the normal, 2 the part that bounces, 3 the reflection, 4 what goes in and 5 the foam.
6. Move `Murk` from 0 to 6. With 0 the water takes nothing, and you see all the sand.
7. Raise `Swell` and then `Peak`. Look at how the crests become narrow.
8. Raise `Level` little by little. The sea covers the beach, and the shore and the foam move with it.

![Each part of the water on its own, and then the level of the sea](../../assets/production/en/see-water.mp4)

## How much it costs

On the same computer as the previous chapter, `Water` takes between **2 and 3** milliseconds. It is little because the height was already stored. A pixel reads it 33 times: 28 for the reflection of the mountain and 5 for the floor.

On a phone, first remove the reflection of the mountain. Then go down from five waves to three.

## When to use it and when not

| Technique | Use it | Do not use it |
| --- | --- | --- |
| Gerstner waves | Sea, large lakes, wind | In a river: there the water follows a path |
| Reflection with the height map | Mountains and islands | For characters and boats: they are not in the map. Use chapter 15 |
| Floor with four tries | Smooth floors | With vertical rocks under the water |
| Foam from depth | Beaches and shores | In the open sea: there only the crests count |

## Challenges

1. Make a lake at night: lower `Swell`, change its own color and leave almost only the reflection.
2. Make the tide go up and down with `Time`. What number do you have to move?
3. Turn the water into lava. What part is no longer needed, and what part has to give light?

## Explain it yourself

Explain why water looks transparent at your feet and shows the sky at the horizon, using only `nv` and the table.
