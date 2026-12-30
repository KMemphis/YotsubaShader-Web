---
title: Sky, atmosphere and fog
summary: A calculated sky that changes with the hour, gives light to the island and the sea, and a low fog that moves over the water.
order: 11
---

**The problem:** the sky of the island is a photo. A photo has a single hour. If you move the sun, the sky does not change, and the sea reflects a sunset even at noon.

In this chapter you will calculate the sky. By moving a single number you go from noon to night, and the island and the sea change with it. Then you will fill the air with fog.

![The same island at noon, at sunset, after sunset and at night](../../assets/production/horas.jpg)

Divide the problem into four questions:

- **Why does the sky have color?** The air scatters the light.
- **Why does it change with the hour?** The light crosses more air or less.
- **How does that light reach the island and the sea?** By storing the sky in an image.
- **What is fog?** Air that covers and that also gives light.

## Why the sky is blue

Air is transparent, but not completely. A small part of the light hits it and leaves in another direction. When you look at the sky, you see that scattered light.

The air scatters blue almost six times more than red. That is why the sky is blue: it is the light that changed its path.

**And the sunset?** The light that the air scatters no longer goes forward. The more air it crosses, the less blue it has left. It is the `exp` function of the water, now with the air:

| Where the sun is | Air that the light crosses | Red that remains | Green that remains | Blue that remains |
| --- | --- | --- | --- | --- |
| High | 8 km | 95% | 90% | 77% |
| Low | 45 km | 77% | 54% | 23% |
| At the horizon | 300 km | 18% | 2% | 0% |

The two questions have the same answer. The blue that is missing in the sunset is the blue that is in the sky of other places.

You already used this calculation. `SunLight`, in `Ground.cs`, makes the sun more orange when it is low. Now you know where it comes from.

## Calculating the sky

**What do I need?** The color of the sky in a direction. **And for that?** To add the light that the air scatters toward me along that path.

**And to know how much each point scatters?** Three numbers:

1. **How much sunlight reaches that point.** The light crosses the air to get there and loses a part.
2. **How much it scatters.** It depends on how much air there is. There is less higher up: every 8 km, 37% remains.
3. **How much reaches me.** The scattered light also crosses the air to your eyes.

Multiply the three numbers and add the result at 16 points of the path. `Atmosphere.Sky` does that sum.

In the air there is also dust and small drops. Dust scatters all colors equally, and almost always forward. The white area around the sun comes from there.

Create `Atmosphere.cs`:

```csharp title="Atmosphere.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ProductionShaders;

// The air around the planet. The distances are in kilometers.
public static class Atmosphere
{
    // How far a ray has to go to leave a sphere. Returns -1 if it does not touch it.
    private static float Exit(vec3 p, vec3 d, float radius)
    {
        float b = dot(p, d);
        float h = b * b - dot(p, p) + radius * radius;
        return h < 0f ? -1f : -b + sqrt(h);
    }

    // How far it has to go to enter the ground. Returns -1 if it does not touch it.
    private static float Hit(vec3 p, vec3 d)
    {
        float b = dot(p, d);
        float h = b * b - dot(p, p) + 6360f * 6360f;
        return h < 0f || b > 0f ? -1f : max(-b - sqrt(h), 0f);
    }

    // What there is at a point: air in X, dust in Y and ozone in Z. The first two decrease with height.
    private static vec3 Mixture(vec3 p, float dust)
    {
        float high = max(length(p) - 6360f, 0f);
        return new vec3(exp(-high / 8f), exp(-high / 1.2f) * dust, max(1f - abs(high - 25f) / 15f, 0f));
    }

    // What part of the light remains after crossing that mixture. The air removes more blue than red.
    private static vec3 Remains(vec3 mixture)
    {
        vec3 removes = new vec3(0.0058f, 0.0135f, 0.0331f) * mixture.X + new vec3(0.0044f) * mixture.Y + new vec3(0.00065f, 0.00188f, 0.00009f) * mixture.Z;
        return exp(-removes);
    }

    // The light of the sun that reaches a point of the air.
    public static vec3 SunAt(vec3 p, vec3 l, float dust)
    {
        if (Hit(p, l) > 0f) { return new vec3(0f); }
        float stride = Exit(p, l, 6460f) / 6f;
        vec3 sum = new vec3(0f);
        for (int i = 0; i < 6; i++)
        {
            sum += Mixture(p + l * (stride * ((float)i + 0.5f)), dust) * stride;
        }
        return Remains(sum);
    }

    // The color of the sky in a direction: the light that the air scatters toward you at 16 points of the path.
    public static vec3 Sky(vec3 d, vec3 l, float dust)
    {
        vec3 p = new vec3(0f, 6360.3f, 0f);
        float ground = Hit(p, d);
        float size = ground > 0f ? ground : Exit(p, d, 6460f);

        // The air scatters the light almost equally to all sides. The dust scatters it forward.
        float c = dot(d, l);
        float air = 0.0597f * (1f + c * c);
        float g = 0.76f;
        float shine = 0.0796f * (1f - g * g) / pow(1f + g * g - 2f * g * c, 1.5f);

        vec3 sum = new vec3(0f);
        vec3 crossed = new vec3(0f);
        float before = 0f;
        for (int i = 0; i < 16; i++)
        {
            // Short steps near you, where there is more air, and long ones above.
            float t = ((float)i + 1f) / 16f;
            float until = size * t * t;
            float stride = until - before;
            vec3 q = p + d * (before + stride * 0.5f);
            before = until;

            vec3 here = Mixture(q, dust);
            vec3 light = SunAt(q, l, dust) * Remains(crossed + here * (stride * 0.5f));
            crossed += here * stride;

            vec3 scatters = new vec3(0.0058f, 0.0135f, 0.0331f) * (here.X * air) + new vec3(0.004f) * (here.Y * shine);
            // The light that already bounced in other parts of the air arrives from all sides.
            vec3 other = new vec3(0.0058f, 0.0135f, 0.0331f) * (here.X * 0.02f * smoothstep(-0.2f, 0.4f, l.Y));
            sum += (light * scatters + Remains(crossed) * other) * stride;
        }
        return sum;
    }
}
```

`Exit` and `Hit` are the same calculation: where a ray touches a sphere. The Earth is a sphere with a radius of 6360 km, and the air reaches up to 6460.

When the sun goes below the horizon, `SunAt` returns 0 near the ground, but light still arrives higher up. That is why the sky stays red for some minutes after sunset. You do not have to program it: it comes out of the calculation.

## Storing the sky

The calculation is expensive: 16 points, and in each one another 6 toward the sun. That is 96 steps per pixel. Also, the island and the sea need the light from all directions, including the one behind the camera.

**What do I need?** The whole sky, ready to read. **And for that?** An image where each pixel is a direction:

| Place in the image | Direction |
| --- | --- |
| From left to right | The full turn, 360° |
| At the bottom | Toward the ground |
| In the center | The horizon |
| At the top | The highest point of the sky |

![The whole sky in an image](../../assets/production/mapacielo.jpg)

It has the same shape as the photo `atardecer.hdr`. That is why the Shader Viewer can use this image in the same place: it prepares the light that arrives from each side and gives it to `Irradiance` and `Reflections`. You do not have to change the island or the sea.

### The clouds

The clouds are in a flat layer, at the same height. The ray touches that layer at `d.XZ / d.Y`. If you look up, it touches it close by. If you look almost at the horizon, it touches it very far away, and the clouds look small and close together.

A noise decides where there is cloud. Another reading, a little more toward the sun, tells if there is more cloud in front. Where there is, less light arrives.

### The sun and the stars

The sun and the stars are too small for the stored image. `DaySky` adds them later, in each pixel of the screen.

The stars do not turn on at night. They are always there, and by day the sky shines more than them. The calculation is that one: the more the sky shines, the less you see them.

Create `DaySky.cs`:

```csharp title="DaySky.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ProductionShaders;

public struct SkySettings
{
    public vec4 LightDirection;
    public float Time;
    public float Power;    // ui: 0..40 default 18
    public float Dust;       // ui: 0..8 default 1
    public float Clouds;       // ui: 0..1 default 0.5
    public float Wind;      // ui: 0..3 default 1
    public float Gray;        // ui: 0..1 default 0
}

// Draws the whole sky in an image: from left to right, the full turn; from bottom to top, from the ground to the highest point.
public class StoreSky : Canvas
{
    [uniform, layout(0, 1)] protected SkySettings Settings;

    [ShaderStage(Stage.Vertex)]
    public CanvasPixel Vertex([gl_VertexIndex] int index)
    {
        return Cover(index);
    }

    private float Cloud(vec2 p)
    {
        vec3 q = new vec3(p.X, p.Y, Settings.Time * Settings.Wind * 0.02f);
        float shape = Noise.Layers(q + new vec3(Settings.Time * Settings.Wind * 0.03f, 0f, 0f), 6);
        float cut = 0.76f - Settings.Clouds * 0.5f;
        return smoothstep(cut, cut + 0.2f, shape);
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(CanvasPixelIn pixel)
    {
        // The position in the image tells the direction: X is the turn and Y is the height.
        float turn = pixel.Clip.X * 3.14159265f;
        float height = Center(pixel.Uv).Y * 1.57079633f;
        // Below the horizon, the light of the horizon is repeated.
        height = max(height, 0.004f);
        vec3 d = new vec3(cos(turn) * cos(height), sin(height), sin(turn) * cos(height));
        vec3 l = normalize(Three(Settings.LightDirection));

        vec3 light = Atmosphere.Sky(d, l, Settings.Dust);
        // At night the sky is not black: a very weak blue light remains.
        light += new vec3(0.0004f, 0.0008f, 0.0019f) * (1.4f - 0.7f * d.Y);

        float open = 1f;
        if (d.Y > 0f && Settings.Clouds > 0f)
        {
            // The clouds are in a flat layer: the lower the ray looks, the farther away it touches it.
            vec2 place = new vec2(d.X, d.Z) / (d.Y + 0.12f) * 1.6f;
            float cloud = Cloud(place);
            // Another reading toward the sun tells if there is more cloud in front, which covers the light.
            float covers = Cloud(place + new vec2(l.X, l.Z) * 0.12f);

            vec3 sun = Atmosphere.SunAt(new vec3(0f, 6364f, 0f), l, Settings.Dust);
            float near = pow(max(dot(d, l), 0f), 8f);
            vec3 above = Atmosphere.Sky(new vec3(0f, 1f, 0f), l, Settings.Dust);
            vec3 color = sun * (0.09f + 0.2f * near) * exp(covers * -1.6f) + above * 1.3f + light * 0.35f;

            // Near the horizon there is a lot of air in front, and the cloud is lost in it.
            float visible = cloud * smoothstep(0.02f, 0.16f, d.Y);
            light = mix(light, color, visible * 0.92f);
            open = 1f - visible;
        }

        // The overcast sky: a thick layer of clouds spreads the sunlight, and it arrives gray from everywhere.
        if (Settings.Gray > 0f)
        {
            vec2 place = new vec2(d.X, d.Z) / (d.Y + 0.2f) * 1.3f;
            float shape = Noise.Layers(new vec3(place.X + Settings.Time * Settings.Wind * 0.02f, place.Y, 4f), 5);
            vec3 sun = Atmosphere.SunAt(new vec3(0f, 6364f, 0f), l, 1f);
            float shine = 0.0006f + Color.Shine(sun) * 0.05f * (0.7f + 0.3f * d.Y) * mix(1f, 0.35f + 1.2f * shape, smoothstep(0f, 0.25f, d.Y));
            light = mix(light, new vec3(0.9f, 0.98f, 1.08f) * shine, Settings.Gray);
            open *= 1f - Settings.Gray;
        }

        // The fourth number stores how much is visible behind the clouds.
        return new vec4(light * Settings.Power, open);
    }
}

public struct BackgroundSettings
{
    public mat4 InverseViewProjection;
    public vec4 CameraPosition;
    public vec4 LightDirection;
    public float Time;
    public float Disc;        // ui: 0..4 default 1
    public float Stars;    // ui: 0..3 default 1
}

// The background: it reads the stored sky and adds what is too small for that image, the sun and the stars.
public class DaySky : Canvas
{
    [uniform, layout(0, 1)] protected BackgroundSettings Settings;
    [layout(0, 2)] protected sampler2D SkyMap;

    [ShaderStage(Stage.Vertex)]
    public CanvasPixel Vertex([gl_VertexIndex] int index)
    {
        return Cover(index);
    }

    // A star in some cells of the sky. Each one has its place, its brightness and its rhythm.
    private float Star(vec3 d)
    {
        vec3 p = d * 110f;
        vec3 cell = floor(p);
        float random = Noise.Random(cell);
        if (random < 0.8f) { return 0f; }
        vec3 center = cell + 0.5f + (new vec3(Noise.Random(cell + 7f), Noise.Random(cell + 19f), Noise.Random(cell + 31f)) - 0.5f) * 0.5f;
        float shine = fract(random * 153f);
        float flicker = 0.75f + 0.25f * sin(Settings.Time * (2f + shine * 3f) + random * 900f);
        return smoothstep(0.2f, 0f, length(p - center)) * (0.12f + shine * shine * shine * 1.5f) * flicker;
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(CanvasPixelIn pixel)
    {
        vec4 far = Settings.InverseViewProjection * new vec4(pixel.Clip.X, pixel.Clip.Y, 1f, 1f);
        vec3 d = normalize(Three(far) / far.W - Three(Settings.CameraPosition));
        vec3 l = normalize(Three(Settings.LightDirection));

        // The opposite calculation to the one in StoreSky: from the direction to the position in the image.
        float height = atan(d.Y, length(new vec2(d.X, d.Z))) / 1.57079633f;
        vec2 uv = new vec2(atan(d.Z, d.X) / 6.2831853f, InUv(new vec2(0f, height)).Y) + 0.5f;
        vec4 sky = textureLod(SkyMap, uv, 0f);
        vec3 light = Three(sky);

        float disc = smoothstep(0.99975f, 0.9999f, dot(d, l)) * Settings.Disc * smoothstep(-0.02f, 0f, d.Y);
        light += Atmosphere.SunAt(new vec3(0f, 6360.3f, 0f), l, 1f) * (disc * 90f * sky.W);

        // The stars are always there. They are only visible when the sky is darker than them.
        float dark = exp(Color.Shine(light) * -20f);
        light += new vec3(0.8f, 0.9f, 1f) * (Star(d) * Settings.Stars * dark * sky.W * smoothstep(0f, 0.2f, d.Y));

        // There is nothing behind: the distance is very large.
        return new vec4(light, 1000f);
    }
}
```

## The fog

Fog does two things at once. It covers what is behind, and it scatters the light of the sky toward you. That is why it is not gray: it has the color of the light around it.

**What do I need?** To know how much fog there is between the camera and each thing. **And for that?** The distance of each pixel.

That distance is already stored. Each pixel has four numbers, and the color only uses three. In chapters 9 and 10, the island and the sea write their distance in the fourth one. The sky writes 1000, because there is nothing behind it.

### More fog below

Fog gathers over the sea and decreases higher up. It is `exp` again, now with the height. With `Height` at 0.09:

| Height of the point | Fog there is |
| --- | --- |
| 0, the sea | 100% |
| 0.09 | 37% |
| 0.18 | 14% |
| 0.45 | 1% |

A noise that moves separates it into banks, and this way it does not look like a smooth layer.

### The steps, where they are needed

The fog has to be added along the ray, in 20 steps. If you spread them over the whole path, almost all of them fall high up, where there is no fog.

**What do I need?** To know where the ray enters the low layer and where it leaves. The layer ends at five times `Height`, where 1% remains. It is a division: how far that height is, over how much the ray goes up or down in each step. With the same 20 steps, the fog comes out much cleaner.

Create `Fog.cs`:

```csharp title="Fog.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ProductionShaders;

public struct FogSettings
{
    public mat4 InverseViewProjection;
    public vec4 CameraPosition;
    public float Time;
    public float Density;    // ui: 0..6 default 1.2
    public float Height;      // ui: 0.02..1 default 0.09
    public float Banks;      // ui: 0..1 default 0.8
    public float Haze;       // ui: 0..0.3 default 0.05
    public int View;         // ui: 0..2 default 0
}

// The fog: it goes through the air between the camera and the scene, and adds the light that the fog scatters toward you.
public class Fog : Canvas
{
    [uniform, layout(0, 1)] protected FogSettings Settings;
    [layout(0, 2)] protected sampler2D Image;
    [layout(0, 3)] protected samplerCube Reflections;

    [ShaderStage(Stage.Vertex)]
    public CanvasPixel Vertex([gl_VertexIndex] int index)
    {
        return Cover(index);
    }

    // How much fog there is at a point: a lot next to the sea and less higher up. A noise that moves separates it into banks.
    private float HowMuch(vec3 p)
    {
        float low = exp(-max(p.Y, 0f) / Settings.Height);
        float shape = Noise.Layers(new vec3(p.X * 1.7f + Settings.Time * 0.05f, p.Y * 5f - Settings.Time * 0.02f, p.Z * 1.7f), 3);
        return Settings.Density * low * mix(1f, smoothstep(0.4f, 0.68f, shape) * 2.4f, Settings.Banks);
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(CanvasPixelIn pixel)
    {
        vec4 scene = textureLod(Image, pixel.Uv, 0f);
        vec3 camera = Three(Settings.CameraPosition);
        vec4 end = Settings.InverseViewProjection * new vec4(pixel.Clip.X, pixel.Clip.Y, 1f, 1f);
        vec3 d = normalize(Three(end) / end.W - camera);
        float reach = min(scene.W, 14f);

        // The color of the fog is the blurred light of the sky where you look.
        vec3 color = Three(textureLod(Reflections, normalize(new vec3(d.X, abs(d.Y) * 0.5f + 0.06f, d.Z)), 3.5f));

        // There is no fog above. The ray is only followed between the place where it enters the low layer and the place where it leaves.
        float ceiling = Settings.Height * 5f;
        float crossing = (ceiling - camera.Y) / (abs(d.Y) < 0.0001f ? 0.0001f : d.Y);
        float enters = camera.Y > ceiling ? (d.Y < 0f ? crossing : reach) : 0f;
        float leaves = camera.Y < ceiling && d.Y > 0f ? crossing : reach;
        enters = min(enters, reach);
        leaves = max(min(leaves, reach), enters);

        // A different start in each pixel turns the steps into a fine grain.
        float start = Noise.Random(new vec3(floor(Center(pixel.Uv) * Data.Resolution.Y * 0.5f), 1f));
        float sum = 0f;
        float before = enters;
        for (int i = 0; i < 20; i++)
        {
            float t = ((float)i + 1f) / 20f;
            float until = enters + (leaves - enters) * t * t;
            sum += HowMuch(camera + d * (before + (until - before) * start)) * (until - before);
            before = until;
        }

        // The haze is the same everywhere: multiplying by the distance is enough. The sky already has its own.
        float haze = scene.W > 500f ? 0f : Settings.Haze * reach;
        float remains = exp(-sum - haze);

        if (Settings.View == 1) { return new vec4(new vec3(1f - remains), 1f); }
        if (Settings.View == 2) { return new vec4(new vec3(reach / 6f), 1f); }
        return new vec4(mix(color, Three(scene), remains), scene.W);
    }
}
```

## See it

1. Open the scene from chapter 10. Choose `Sky` in the list of passes and remove it with the **x**.
2. Add `StoreSky` and move it with the arrow to the second place. In `LightDirection`, write -0.55, 0.5 and -1.
3. Add `DaySky` and move it to the third place. In `SkyMap`, choose the pass `StoreSky`.
4. In `StoredTerrain`, set `Irradiance` to the pass `StoreSky`. In `Water`, do the same with `Reflections`.
5. In those two passes, press the arrow next to `LightDirection`. Now both take the sun from `StoreSky`.
6. Lower the second number of `LightDirection` in `StoreSky`, little by little, from 0.8 to -0.3. A whole day goes by.
7. Add `Fog` and move it before `FinalImage`. In `Reflections`, choose `StoreSky`.
8. Raise `Density` and then `Height`. In `View`, 1 shows how much fog there is and 2 shows the distance.

![The sun goes down, the sky changes and the fog reaches the island](../../assets/production/en/see-sky.mp4)

![The fog with a low sun](../../assets/production/niebla.jpg)

## How much it costs

On the computer where this tutorial was made, `StoreSky` takes about **3** milliseconds and `Fog` about **6**.

The sky changes slowly, so in a game you do not need to calculate it in every frame. Draw a part each time, or do it at half resolution and store the result. The fog can also be calculated at half resolution, because it is smooth.

## When to use it and when not

| Technique | Use it | Do not use it |
| --- | --- | --- |
| Calculated sky | Open worlds, change of hour | In a level with a single hour: a photo costs less |
| Clouds in a flat layer | Skies seen from the ground | If the player flies among them: there use the volumes from the expert tutorial |
| Haze with the distance | Whenever there is something far away | In small interiors |
| Fog in steps | Low fog, banks, swamps | If all the fog is equal: there multiplying is enough |

## Challenges

1. Make 24 hours go by in one minute, moving the direction with `Time`.
2. Make the sky of another planet: change the three numbers that tell how much the air scatters. What color is the sunset then?
3. Make the fog appear at dawn and leave when the sun rises.

## Explain it yourself

Explain why the sky is blue and the sunset is red with a single idea: what happens to blue when the light crosses the air.
