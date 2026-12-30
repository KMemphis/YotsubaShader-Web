---
title: Rain, snow and wet surfaces
summary: Drops and flakes that fall in front of the scene and behind the mountain, ground that gets wet, puddles with rings and snow that builds up.
order: 12
---

**The problem:** you draw white lines over the screen and it does not look like rain. The ground is still dry, the sky is still blue and the drops pass in front of everything, also of what is close.

Rain is more than drops. It is a change in the whole scene. In this chapter you will change the sky, the ground and the air.

![The island with rain, with snow and after the rain](../../assets/production/clima.jpg)

Divide the problem into four questions:

- **What light is there?** An overcast sky, almost without sun.
- **What changes on wet ground?** The color, the shine and the gaps.
- **Where does the snow stay?** Where the ground is flat.
- **How do the drops and the flakes fall?** In layers, each one at its distance.

## The light of a rainy day

Thick clouds spread the light of the sun. It no longer comes from a single side: it comes from everywhere, and it is gray. That is why the shadows almost disappear.

The pass `StoreSky` from chapter 11 already knows how to do it. With `Gray` at 1, the sky is overcast. The island, the sea and the fog take their light from that sky, so they change at the same time.

The direct sun is missing. The clouds cover it: lower `Sun` to 0.15 on the island and on the sea.

## Wet ground

Look at dry ground and at the same ground when it is wet. What changes? Three things, and each one is a number of the material:

| What you see | Why it happens | Which number changes |
| --- | --- | --- |
| It is darker | The light enters the water and bounces several times before leaving. In each bounce it loses a part | `Color` |
| It shines more | The water fills the small gaps and the surface is smoother | `Roughness` |
| The relief is less visible | The layer of water covers the fine bumps | `Normal` |

![Dry ground, wet ground and ground with puddles](../../assets/production/mojado.jpg)

### Darker, but not all the same

A light material loses little light. A dark one loses a lot, because it keeps more in each bounce. **What do I need?** A calculation that lowers small numbers more. **And for that?** A power a little greater than 1:

| Dry color | `pow(color, 1.25) * 0.8` | What part remains |
| --- | --- | --- |
| 0.8 | 0.61 | 76% |
| 0.4 | 0.25 | 64% |
| 0.1 | 0.04 | 45% |

Since it is calculated separately in red, green and blue, the color also becomes more intense. Wet grass is greener.

### The puddles

Water goes down to the lowest place and fills it. **What do I need?** To know which points are below the water. **And for that?** Two numbers: the height of each point and the level of the water.

The fine height comes from a noise and from the relief of the material. With the level at 0.55:

| Height of the point | Level minus height | What you see |
| --- | --- | --- |
| 0.80 | -0.25 | Wet ground |
| 0.53 | 0.02 | The shore of the puddle |
| 0.30 | 0.25 | Water |

When the level rises, the puddles grow and join. Also, water does not stay on a slope. That is why the calculation is multiplied by another one: there is a puddle only where the normal looks up.

In the puddle, the normal is no longer the one of the ground. It is the one of the water, which is flat, and that is why it reflects the sky.

### The rings of the drops

Divide the ground into cells. In each cell a drop falls, in a random place. The ring grows and loses strength. When it ends, another drop falls in another place of the cell.

**How do they start at different moments?** Each cell adds its own number to the time.

## The snow

Snow stays where it can rest. **What number tells if a place is flat?** `n.Y`, the part of the normal that looks up:

| Slope | `n.Y` | How much snow stays |
| --- | --- | --- |
| 0° | 1.00 | All |
| 30° | 0.87 | Almost all |
| 45° | 0.71 | Two thirds |
| 60° | 0.50 | Very little |
| 75° | 0.26 | None |

A noise is added to that number, so that the edge is not a smooth line. And the height of the material is subtracted, because snow first fills the gaps between the stones.

The result is compared with a limit. When `Snow` goes up, the limit goes down, and more and more places are covered:

![A little snow, more snow and a lot of snow](../../assets/production/nevada.jpg)

Snow also has thickness. The vertex goes up a little where there is snow.

### The material you already have

You do not have to write another terrain. `Landscape` has two parts: `Choose` decides the material of each place, and `LightUp` calculates its light. The weather goes in the middle:

1. `Choose` gives the dry material.
2. `Soak` changes its color, its roughness and its normal.
3. `CoverWithSnow` puts the snow on top.
4. `LightUp` calculates the light with the new material.

`WeatherTerrain` inherits from `StoredLandscape`, which has the stored height and the shadow. It only adds what is new. At the end it adds the reflection of the sky, which you hardly notice on dry ground.

Create `WeatherTerrain.cs`:

```csharp title="WeatherTerrain.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ProductionShaders;

public struct WeatherSettings
{
    public float Wetness;       // ui: 0..1 default 1
    public float Puddles;      // ui: 0..1 default 0.5
    public float Drops;        // ui: 0..1 default 1
    public float Snow;        // ui: 0..1 default 0
}

// The island with rain or snow. It chooses the materials as before and changes them before calculating the light.
public class WeatherTerrain : StoredLandscape
{
    [uniform, layout(0, 8)] protected WeatherSettings Weather;
    [layout(0, 9)] protected samplerCube Reflections;

    [ShaderStage(Stage.Vertex)]
    public Pixel Vertex([gl_VertexIndex] int index)
    {
        vec2 place = PlaceOf(index);
        vec4 data = Read(place);
        // The snow has thickness: where the ground is flat, it raises it a little.
        float thickness = Weather.Snow * 0.008f * smoothstep(0.5f, 0.9f, data.Z) * smoothstep(0.012f, 0.03f, data.X);
        return Raise(place, data.X + thickness);
    }

    // The rings that a drop leaves: they grow, lose strength and start again in another place.
    private vec2 Rings(vec2 p)
    {
        vec2 cell = floor(p);
        float random = Noise.Random(new vec3(cell.X, 3f, cell.Y));
        float t = Data.Time * 1.3f + random * 7f;
        float life = fract(t);
        float cycle = floor(t);
        vec2 center = new vec2(Noise.Random(new vec3(cell.X, cycle, cell.Y)), Noise.Random(new vec3(cell.Y, cycle, cell.X))) * 0.4f + 0.3f;
        vec2 toward = fract(p) - center;
        float far = length(toward);
        float wave = far - life * 0.3f;
        float height = sin(wave * 90f) * smoothstep(0.07f, 0f, abs(wave)) * (1f - life);
        return toward * (height / max(far, 0.001f));
    }

    // The water darkens the material, makes it smooth and fills the gaps.
    private Zone Soak(Zone z, vec3 point, vec3 n)
    {
        vec2 place = new vec2(point.X, point.Z);
        float m = Weather.Wetness;
        z.Color = pow(z.Color, new vec3(1f + 0.25f * m)) * (1f - 0.2f * m);
        z.Roughness = mix(z.Roughness, 0.42f, m);
        z.Normal = normalize(mix(z.Normal, n, 0.35f * m));

        // The puddle: the water rises to a level and covers everything that is lower.
        float relief = Relief.Value(place * 11f) * 0.7f + Relief.Value(place * 31f) * 0.2f + z.High * 0.25f;
        float depth = Weather.Puddles * 1.1f - relief;
        float full = smoothstep(0f, 0.08f, depth) * smoothstep(0.93f, 0.985f, n.Y) * m;
        vec2 drops = (Rings(place * 21f) + Rings(place * 34f + 9.7f)) * (Weather.Drops * 0.35f);
        z.Color = z.Color * (1f - 0.45f * full);
        vec3 water = normalize(new vec3(drops.X, 1f, drops.Y));
        z.Normal = normalize(mix(z.Normal, water, full));
        z.Roughness = mix(z.Roughness, 0.06f, full);
        return z;
    }

    // The snow stays where the ground is flat. First in the gaps, and then it covers everything.
    private Zone CoverWithSnow(Zone z, vec3 point, vec3 n)
    {
        vec2 place = new vec2(point.X, point.Z);
        float noise = Relief.Value(place * 7f) * 0.5f + Relief.Value(place * 29f) * 0.3f + Relief.Value(place * 90f) * 0.2f;
        float room = smoothstep(0.35f, 0.95f, n.Y) * 0.75f + noise * 0.45f - z.High * 0.2f;
        float covers = smoothstep(0f, 0.12f, room - 1.1f + Weather.Snow) * smoothstep(0.012f, 0.03f, point.Y);

        z.Color = mix(z.Color, new vec3(0.86f, 0.89f, 0.94f), covers);
        vec3 soft = n + new vec3(noise - 0.5f, 0f, 0.5f - noise) * 0.25f;
        z.Normal = normalize(mix(z.Normal, soft, covers));
        z.Roughness = mix(z.Roughness, 0.6f, covers);
        z.High = mix(z.High, 1f, covers);
        z.Marca = mix(z.Marca, new vec3(1f), covers);
        return z;
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelIn pixel)
    {
        if (pixel.Point.Y < -0.035f) { discard(); }
        vec3 point = pixel.Point;
        vec4 data = Read(pixel.Uv);
        vec3 n = normalize(new vec3(data.Y, data.Z, data.W));

        Zone z = Choose(pixel, n);
        z = Soak(z, point, n);
        z = CoverWithSnow(z, point, n);
        vec4 light = LightUp(z, point, n, StoredShadow(pixel.Uv, data.X, ToLightSource()));
        if (Settings.View != 0) { return light; }

        // The reflection of the sky. On dry ground you hardly see it; on wet ground, you do.
        vec3 v = ToCamera(point);
        float nv = clamp(dot(z.Normal, v), 0.02f, 1f);
        vec3 r = reflect(-v, z.Normal);
        float part = 0.02f * Pbr.OneBounce(nv, z.Roughness) + Pbr.Edge(nv, z.Roughness) * 0.5f;
        float smoothness = 1f - z.Roughness;
        float open = Saturate(1f + 1.3f * dot(r, n));
        vec3 sky = Three(textureLod(Reflections, new vec3(r.X, abs(r.Y), r.Z), z.Roughness * 6f));
        return new vec4(Three(light) + sky * (part * open * open * smoothness * smoothness), light.W);
    }
}
```

## What falls

A drop falls at about 9 meters per second. In an image that lasts 1/60 of a second it travels 15 centimeters. That is why you do not see a drop: you see a line.

A flake falls at 1 meter per second. It looks round, and the air moves it sideways.

**What do I need?** Thousands of drops all over the scene. **And for that?** You do not need thousands of objects. It is enough to ask in each pixel: is there a drop here?

### Layers and gaps

Put several round walls around the camera, each one farther than the previous one. Each wall is divided into columns, and each column into gaps. The gaps go down with time.

1. The direction in which the pixel looks tells which column it is in.
2. The height at which it touches the wall, plus what it has gone down, tells which gap it is in.
3. Each gap has a random number. If it is less than `Amount`, there is a drop there.

With the same calculation, the rain draws a line in the gap and the snow draws a circle. That is why `Rain` and `Snowfall` inherit from `Falling`. Only what is inside each gap changes.

### The wind

The wind tilts the fall. If the gap moves sideways while it goes down, the line comes out tilted. It is enough to add to the column the height multiplied by `Wind`.

### In front or behind

A drop that is behind the mountain must not be visible. **What do I need?** The distance of the scene in that pixel. You already have it: it is the fourth number of the image, the same one that the fog used.

| Wall | Distance | Mountain at 1.8 |
| --- | --- | --- |
| 1 | 0.20 | Visible |
| 4 | 0.68 | Visible |
| 6 | 1.52 | Visible |
| 7 | 2.28 | Not visible |

This way the rain surrounds the island and does not look attached to the screen.

### What color a drop is

Water is transparent. The drop bends the light and shows the sky above it. That is why its color comes from the image of the sky, and at night the rain is dark.

Create `Falling.cs`:

```csharp title="Falling.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ProductionShaders;

public struct FallSettings
{
    public mat4 InverseViewProjection;
    public vec4 CameraPosition;
    public float Time;
    public float Amount;     // ui: 0..1 default 0.6
    public float Wind;       // ui: -1..1 default 0.25
    public float Speed;      // ui: 0..3 default 1
    public float Size;       // ui: 0.3..3 default 1
}

// The gap in which a drop or a flake falls.
public struct Gap
{
    public vec2 Inside;     // the place inside the gap: from -0.5 to 0.5
    public float Random;      // the number of this gap
    public float Distance; // how far it is from the camera
}

// What rain and snow share: several layers around the camera, divided into gaps that go down.
public abstract class Falling : Canvas
{
    [uniform, layout(0, 1)] protected FallSettings Settings;
    [layout(0, 2)] protected sampler2D Image;
    [layout(0, 3)] protected samplerCube Reflections;

    protected vec3 LookDirection(CanvasPixelIn pixel)
    {
        vec4 end = Settings.InverseViewProjection * new vec4(pixel.Clip.X, pixel.Clip.Y, 1f, 1f);
        return normalize(Three(end) / end.W - Three(Settings.CameraPosition));
    }

    // The layer is a round wall around the camera, at a fixed distance.
    protected Gap Find(vec3 d, float radius, float columns, float tall, float falls)
    {
        float across = max(length(new vec2(d.X, d.Z)), 0.05f);
        float y = d.Y / across * radius;
        float width = 6.2831853f * radius / columns;

        // The wind tilts the fall: the gap moves sideways when it goes down.
        float u = atan(d.Z, d.X) / 6.2831853f * columns + y * Settings.Wind / width;
        float column = floor(u);
        column = column - floor(column / columns) * columns;
        float own = Noise.Random(new vec3(column, radius * 91f, 5f));
        float row = (y + falls * (0.8f + own * 0.4f)) / tall + own * 23f;

        Gap h;
        h.Inside = new vec2(fract(u), fract(row)) - 0.5f;
        h.Random = Noise.Random(new vec3(column, floor(row), radius * 57f));
        h.Distance = radius / across;
        return h;
    }
}

// Thin and fast lines.
public class Rain : Falling
{
    [ShaderStage(Stage.Vertex)]
    public CanvasPixel Vertex([gl_VertexIndex] int index)
    {
        return Cover(index);
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(CanvasPixelIn pixel)
    {
        vec4 scene = textureLod(Image, pixel.Uv, 0f);
        vec3 d = LookDirection(pixel);

        float sum = 0f;
        float radius = 0.2f;
        for (int i = 0; i < 8; i++)
        {
            float columns = floor(150f + (float)i * 60f);
            Gap h = Find(d, radius, columns, 0.09f + radius * 0.16f, Settings.Time * Settings.Speed * 2.2f);
            // Each drop has its place in the column. The line is brighter at the bottom, where the drop is now.
            float streak = smoothstep(0.09f * Settings.Size, 0f, abs(h.Inside.X + (h.Random - 0.5f) * 0.6f));
            streak *= smoothstep(-0.42f, -0.38f, h.Inside.Y) * smoothstep(0.42f, -0.3f, h.Inside.Y);
            // A drop that is behind the mountain is not visible.
            if (h.Random < Settings.Amount && h.Distance < scene.W) { sum += streak * (0.14f + (float)i * 0.03f); }
            radius *= 1.5f;
        }

        // The drop bends the light: it shows the sky behind it and above it.
        vec3 sky = Three(textureLod(Reflections, normalize(new vec3(d.X, abs(d.Y) + 0.5f, d.Z)), 3f));
        return new vec4(mix(Three(scene), sky * 1.25f, clamp(sum, 0f, 1f)), scene.W);
    }
}

// Round and slow flakes that move sideways.
public class Snowfall : Falling
{
    [ShaderStage(Stage.Vertex)]
    public CanvasPixel Vertex([gl_VertexIndex] int index)
    {
        return Cover(index);
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(CanvasPixelIn pixel)
    {
        vec4 scene = textureLod(Image, pixel.Uv, 0f);
        vec3 d = LookDirection(pixel);

        float sum = 0f;
        float radius = 0.12f;
        for (int i = 0; i < 10; i++)
        {
            float columns = floor(34f + (float)i * 14f);
            float width = 6.2831853f * radius / columns;
            Gap h = Find(d, radius, columns, width, Settings.Time * Settings.Speed * 0.09f);
            float other = fract(h.Random * 61f);
            float turn = Settings.Time * (0.6f + other) + h.Random * 40f;
            vec2 center = new vec2(sin(turn) * 0.22f, cos(turn * 0.7f) * 0.1f);
            float size = (0.04f + other * 0.08f) * Settings.Size;
            // A close flake is blurred and a far one is sharp.
            float flake = smoothstep(size, i < 2 ? 0f : size * 0.4f, length(h.Inside - center));
            if (h.Random < Settings.Amount && h.Distance < scene.W) { sum += flake * (i < 2 ? 0.45f : 0.85f); }
            radius *= 1.42f;
        }

        vec3 light = Three(textureLod(Reflections, new vec3(0f, 1f, 0f), 5f));
        return new vec4(mix(Three(scene), light * 1.5f, clamp(sum, 0f, 1f)), scene.W);
    }
}
```

## See it

1. Open the scene from chapter 11. In `StoreSky`, raise `Gray` to 1.
2. Choose `StoredTerrain` and remove it with the **x**. Add `WeatherTerrain` and move it before `Water`.
3. In `Drawing`, write 393216 in `Vertices` and choose `The same scene, with its depth` in `Draws on`.
4. In `Textures`, set `ground-color.jpg` and `ground-relief.jpg`. In `HeightMap`, choose the pass `StoreHeight`. In `Irradiance` and in `Reflections`, choose `StoreSky`.
5. Lower `Sun` to 0.15 in `WeatherTerrain` and in `Water`.
6. Add `Rain` and move it before `FinalImage`. In `Reflections`, choose `StoreSky`.
7. Move `Amount` and `Wind`.
8. In `WeatherTerrain`, lower `Wetness` to 0 and raise it to 1. Then raise `Puddles`.
9. Lower `Wetness` to 0 and raise `Snow` little by little. Change the pass `Rain` for `Snowfall`.

![The rain wets the island and then the snow covers it](../../assets/production/en/see-weather.mp4)

To see the puddles better, lower `Height` to 0.22 in `StoreHeight`. The island becomes flatter and the water has more room.

## How much it costs

On the computer where this tutorial was made, `WeatherTerrain` takes about **3** milliseconds, the same as the dry terrain. `Rain` takes about **4**, because it looks at eight walls in each pixel of the screen.

If you need more time, remove walls: the cost goes down with them, and the rain becomes less dense.

## When to use it and when not

| Technique | Use it | Do not use it |
| --- | --- | --- |
| Wet ground | Whenever it rains: it is almost free | Under a roof, where water does not arrive |
| Puddles with noise | Paths, streets, plains | If the design asks for a puddle in an exact place: use a painted image |
| Snow from the normal | Snow that changes during the game | If it never changes: store it in the texture |
| Rain in layers | Rain all over the scene | If each drop must hit something: use particles |

## Challenges

1. Make it start to rain: raise `Gray`, `Amount`, `Wetness` and `Puddles` with time, each one a little after the previous one.
2. Make the drops leave rings on the sea. You already have `Rings` and the normal of the water.
3. Make a rain of ash for a volcano: dark flakes, a red sky and ash that builds up as the snow does.

## Explain it yourself

Explain why wet ground looks darker and at the same time shines more.
