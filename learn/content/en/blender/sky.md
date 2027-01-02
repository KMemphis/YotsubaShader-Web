---
title: A sky that changes with the hour
summary: Make a dome seen from inside, three rows of mountains and clouds with volume. Then a single number, the hour, moves the sun and changes the sky, the light, the shadows and the air.
order: 32
part: Environments
---

**The problem:** your valley has trees, water and paths, but there is a gray color behind it. You put in a photo of a sky and it gets better. Then you want the sun to rise, and the photo always has the sun in the same place.

What has to change when the sun rises? Not only the sky. The light, the shadows, the mountains and the windows change too. If each thing changes on its own, something looks wrong.

That is why everything is going to come from **a single number: the hour**.

![The sun rises behind the observatory](../../assets/blender/sky-view.jpg)

## From back to front

A distant landscape is made in layers. Each one covers a bit of the one behind it.

| Layer | How far away | What shape it needs |
| --- | --- | --- |
| Sky | 60 m | Half a sphere |
| Mountains | From 33 to 52 m | Three walls with an uneven edge |
| Clouds | From 28 to 46 m | Lumps with a flat base |
| Your scene | From 0 to 30 m | The one you already know how to make |

**Only 60 meters?** A real mountain is kilometers away. But the player never gets to it, so you can make it small and close. It looks the same.

What you can't do is let the player get close. A river, a wall or a thick forest stops them long before.

## The dome

1. Add a `mesh uv sphere` with `72` segments, `48` rings and a radius of `60`. Name it `Sky`.
2. Go into edit mode. Look at it from the front with `Numpad 1` and turn on the see-through view with `Alt + Z`.
3. Press `B`, draw around the lower half and delete it with `X`, **Vertices**.
4. Select everything and press `Ctrl + Shift + N`. The faces look inwards.

![Half a sphere, with the faces looking inwards](../../assets/blender/clips/c32-dome.mp4)

**Why inwards?** Because the player is inside. In the video the **Backface Culling** option is on, which hides the faces seen from behind. When you turn them around, the dome no longer covers the observatory and you see its inside.

In `sky.blend`, the dome goes a little below the ground. That way there is no gap at the horizon.

## Mountains that are a wall

You see nothing of the back of a distant mountain. So don't make it: a wall with an uneven top edge is enough.

1. Add a `mesh circle` with `220` vertices and a radius of `33`.
2. In edit mode, lower it with `G`, `Z`, `-3` and raise the wall with `E`, `Z`, `7`.
3. Add **Displace**. Create a texture and change **Direction** to **Z**, so that it only goes up and down.
4. In the texture tab, choose **Clouds**, with **Size** `8` and **Depth** `4`.
5. Go back to the modifier: **Strength** `20` and **Midlevel** `0.35`.
6. Duplicate with `Shift + D`, `Esc`. Make it bigger with `S`, `1.27` and turn it with `R`, `Z`, `70`. Do it once more.

![A circle, a wall and three rows](../../assets/blender/clips/c32-hills.mp4)

**Why do I turn each row?** They are the same one. If you don't turn it, the peaks end up one behind another and you notice the copy.

**Why three?** With one, the mountain looks like paper stuck on the wall. With three, the air can paint each one lighter than the one before, and that is what gives distance.

## Clouds with volume

1. Add a sphere and make five copies of different sizes, one over another.
2. Select them all and join them with `Ctrl + J`.
3. In edit mode, select the lower part with `B` and flatten it with `S`, `Z`, `0`.
4. Add **Remesh** with `0.12` and **Smooth Shading**.
5. Add **Smooth** with `0.5` and `6` repeats.

![Six spheres become a cloud](../../assets/blender/clips/c32-cloud.mp4)

**Why the flat base?** Air goes up and gets colder. At a certain height, the water it carries turns into drops, and the cloud starts there. That height is almost the same for all of them, so their bases are flat and lined up.

The thin, high clouds are not modeled. The shader paints them on the dome.

## With shaders: the hour changes everything

Blender prepares little, but just what you need:

| Whole number of `U` | What it is | Data it carries |
| --- | --- | --- |
| 10 | Dome | Nothing else: its position is enough |
| 11 | Mountains | In the decimal part, the row |
| 12 | Clouds | A different number in blue |
| 13 and 14 | Stone and dome of the tower | Shadow in green |
| 15 | Windows | A different number in blue |

The others are the plants and the ground as always. Export it as `sky.glb` and create `Sky.cs`:

```csharp title="Sky.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Math;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;

namespace BlenderShaders;

public struct SkySettings
{
    public float Hour;      // ui: 0..24 default 6.6
    public float Clouds;    // ui: 0..1 default 0.45
    public float Stars;     // ui: 0..1 default 0.8
    public float Air;       // ui: 0..1 default 0.6
    public float Wind;      // ui: 0..1 default 0.3
    public vec4 DawnColor;  // ui: color default 1,0.45,0.16
}

public class Sky : Scene
{
    [uniform, layout(0, 1)]
    protected SkySettings Settings;

    // One meter in the viewer: 2 / 120.
    protected const float Meter = 0.01667f;

    protected static float Random(vec3 p)
    {
        return fract(sin(dot(p, new vec3(127.1f, 311.7f, 74.7f))) * 43758.5453f);
    }

    // Soft patches in space.
    protected static float Patches(vec3 p)
    {
        vec3 i = floor(p);
        vec3 f = fract(p);
        float x = f.X * f.X * (3f - 2f * f.X);
        float y = f.Y * f.Y * (3f - 2f * f.Y);
        float z = f.Z * f.Z * (3f - 2f * f.Z);
        float a = mix(Random(i), Random(i + new vec3(1f, 0f, 0f)), x);
        float b = mix(Random(i + new vec3(0f, 1f, 0f)), Random(i + new vec3(1f, 1f, 0f)), x);
        float c = mix(Random(i + new vec3(0f, 0f, 1f)), Random(i + new vec3(1f, 0f, 1f)), x);
        float d = mix(Random(i + new vec3(0f, 1f, 1f)), Random(i + new vec3(1f, 1f, 1f)), x);
        return mix(mix(a, b, y), mix(c, d, y), z);
    }

    protected static float Layers(vec3 p)
    {
        return Patches(p) * 0.5f + Patches(p * 2.3f) * 0.3f + Patches(p * 5.1f) * 0.2f;
    }

    // A direction of the viewer in the axes of Blender.
    protected static vec3 Axes(vec3 v)
    {
        return new vec3(v.X, -v.Z, v.Y);
    }

    // A twig with eight leaves, as in the chapter on trees.
    protected static float Twig(vec2 uv)
    {
        float x = uv.X * 2f - 1f;
        float y = uv.Y * 2f - 1f;
        float best = 0.018f - abs(y) - max(x - 0.5f, 0f);
        for (int i = 0; i < 8; i++)
        {
            float side = (i % 2 == 0) ? 1f : -1f;
            float turnAngle = (i == 7) ? 0f : side * (1.05f - i * 0.06f);
            float fromX = x + 0.86f - i * 0.2f;
            float a = (fromX * cos(turnAngle) + y * sin(turnAngle)) / 0.6f;
            float b = abs(y * cos(turnAngle) - fromX * sin(turnAngle));
            float leaf = (a > 0f && a < 1f) ? 0.2f * sin(3.1416f * pow(a, 0.75f)) - b : -1f;
            best = max(best, leaf);
        }
        return best;
    }

    // Teeth on both sides of a rib: it works for the pine and for the fern.
    protected static float Teeth(vec2 uv, float times)
    {
        float y = abs(uv.Y * 2f - 1f);
        float stripe = abs(fract(uv.X * times - y * 2f) - 0.5f) * 2f;
        float edge = (0.97f - 0.7f * uv.X) * (0.5f + 0.5f * stripe);
        return min(edge - y, 1f - uv.X - 0.1f * stripe);
    }

    // 1. Where the sun is. It rises at 6, it is at the top at 12 and it sets at 18.
    protected vec3 Sun()
    {
        float turnAngle = (Settings.Hour - 6f) / 24f * 6.28318f;
        return normalize(new vec3(cos(turnAngle) * 0.55f, cos(turnAngle) * 0.83f, sin(turnAngle) * 0.9f + 0.02f));
    }

    // 2. The color of the sky in one direction. The dome, the mountains, the clouds and the light use it.
    protected vec3 SkyColor(vec3 looking)
    {
        vec3 sun = Sun();
        float day = smoothstep(-0.12f, 0.3f, sun.Z);
        float dawn = smoothstep(-0.28f, 0f, sun.Z) * smoothstep(0.42f, 0.05f, sun.Z);
        float high = Saturate(looking.Z);
        float near = max(dot(looking, sun), 0f);

        vec3 above = mix(new vec3(0.01f, 0.018f, 0.06f), new vec3(0.09f, 0.26f, 0.62f), day);
        vec3 below = mix(new vec3(0.045f, 0.075f, 0.17f), new vec3(0.5f, 0.68f, 0.85f), day);
        vec3 color = mix(below, above, pow(high, 0.5f));

        // At dawn, a band of color next to the horizon, stronger towards the sun.
        vec3 tint = Three(Settings.DawnColor);
        float band = pow(1f - high, 5f) * (0.35f + 0.65f * near);
        color = mix(color, tint * 0.95f, dawn * band * 0.9f);
        color = color + tint * (dawn * pow(near, 6f) * 0.35f);
        color = color + new vec3(1f, 0.9f, 0.7f) * (day * pow(near, 40f) * 0.3f);
        return color;
    }

    // 3. The direct light: orange when the sun is low, almost white at the top, blue and weak at night.
    protected vec3 DirectLight()
    {
        float high = Sun().Z;
        vec3 byDay = mix(Three(Settings.DawnColor) * 1.7f, new vec3(1.75f, 1.6f, 1.35f), smoothstep(0.02f, 0.4f, high));
        return mix(new vec3(0.24f, 0.34f, 0.58f), byDay, smoothstep(-0.06f, 0.08f, high));
    }

    // Stars: the sky is divided into cells and some of them have one.
    protected float PaintStars(vec3 looking)
    {
        vec3 p = looking * 42f;
        vec3 cell = floor(p);
        vec3 f = fract(p) - new vec3(0.5f, 0.5f, 0.5f);
        float luck = Random(cell);
        vec3 where = new vec3(Random(cell + new vec3(5f, 0f, 0f)), Random(cell + new vec3(0f, 5f, 0f)), Random(cell + new vec3(0f, 0f, 5f))) * 0.5f - new vec3(0.25f, 0.25f, 0.25f);
        float near = length(f - where);
        float shines = 0.65f + 0.35f * sin(Data.Time * (1.5f + 3f * luck) + luck * 90f);
        return smoothstep(0.17f, 0.02f, near) * step(0.86f, luck) * shines * (luck - 0.8f) * 6f;
    }

    [ShaderStage(Stage.Vertex)]
    public Pixel Vertex(VertexIn vertex)
    {
        float kind = floor(vertex.Uv.X);
        vec3 q = Axes(vertex.Position) / Meter;
        float t = Data.Time;

        // 4. The wind moves the plants and carries the clouds around the scene.
        float flexible = (kind < 7.5f) ? vertex.Color.X : 0f;
        float gust = Patches(new vec3(q.X * 0.16f - t * 0.7f, q.Y * 0.16f, t * 0.1f));
        float strength = Settings.Wind * (0.2f + gust * gust * 1.6f);
        float phase = q.X * 0.8f + q.Y * 0.6f;
        float bend = flexible * strength * (0.22f + 0.16f * sin(t * 2.4f + phase));
        q = q + new vec3(bend, bend * 0.3f, 0f);
        if (kind > 11.5f && kind < 12.5f)
        {
            float a = t * 0.012f * (0.3f + Settings.Wind);
            q = new vec3(q.X * cos(a) - q.Y * sin(a), q.X * sin(a) + q.Y * cos(a), q.Z);
        }

        VertexIn copy = vertex;
        copy.Position = new vec3(q.X, q.Z, -q.Y) * Meter;
        return Place(copy);
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelIn pixel)
    {
        float kind = floor(pixel.Uv.X);
        vec2 uv = new vec2(fract(pixel.Uv.X), pixel.Uv.Y);
        float number = pixel.Color.Z;
        vec3 P = pixel.Point;
        vec3 q = Axes(P) / Meter + new vec3(0.000f, 0.000f, 25.814f);
        vec3 n = normalize(Axes(pixel.Normal));
        vec3 eye = Axes(ToCamera(P));
        vec3 sun = Sun();
        float night = smoothstep(0.08f, -0.12f, sun.Z);

        // 5. From outside you see the inside: the faces between the camera and the center are not drawn.
        bool farAway = kind > 9.5f && kind < 11.5f;
        vec3 outwards = (kind < 10.5f) ? normalize(q) : normalize(new vec3(q.X, q.Y, 0f));
        if (farAway && dot(outwards, eye) > 0f) { discard(); }

        if (kind > 9.5f && kind < 10.5f)
        {
            // 6. The dome. The direction is measured from the center of the scene.
            vec3 looking = normalize(q);
            vec3 sky = SkyColor(looking);

            float star = PaintStars(looking) * night * Settings.Stars * smoothstep(0.02f, 0.25f, looking.Z);
            sky = sky + new vec3(0.85f, 0.9f, 1f) * star;

            // 7. The sun and, on the other side, the moon, with its patches.
            float disk = smoothstep(0.9982f, 0.9988f, dot(looking, sun));
            sky = mix(sky, new vec3(2.2f, 1.9f, 1.3f), disk * smoothstep(-0.1f, 0f, looking.Z));
            vec3 moon = new vec3(-sun.X, -sun.Y, -sun.Z * 0.75f);
            moon = normalize(moon);
            float toMoon = dot(looking, moon);
            float face = smoothstep(0.9975f, 0.9981f, toMoon);
            float patch = 0.75f + 0.35f * Patches(looking * 60f);
            sky = mix(sky, new vec3(0.95f, 0.97f, 1f) * patch, face * night);
            sky = sky + new vec3(0.1f, 0.13f, 0.2f) * (pow(max(toMoon, 0f), 90f) * night);

            // 8. The high clouds: noise on a flat ceiling. Far from the center they get closer together, as in real life.
            vec2 ceiling = new vec2(looking.X, looking.Y) / max(looking.Z + 0.12f, 0.05f);
            vec3 p = new vec3(ceiling.X * 1.1f + Data.Time * 0.02f * Settings.Wind, ceiling.Y * 1.7f, 4f);
            float h = Layers(p) * 0.7f + Patches(p * 9f) * 0.12f + 0.06f;
            float cut = mix(0.75f, 0.36f, Settings.Clouds);
            float cloud = smoothstep(cut, cut + 0.22f, h) * smoothstep(0.02f, 0.3f, looking.Z);
            vec3 cloudColor = DirectLight() * 0.42f + SkyColor(new vec3(0f, 0f, 1f)) * 0.7f;
            sky = mix(sky, cloudColor, cloud * 0.75f);
            return new vec4(pow(sky, new vec3(0.62f, 0.62f, 0.62f)), 1f);
        }

        vec3 color = new vec3(0f, 0f, 0f);
        vec3 own = new vec3(0f, 0f, 0f);
        float through = 0f;
        float open = pixel.Color.Y;
        float patch2 = Layers(new vec3(q.X * 0.3f, q.Y * 0.3f, 2f));
        float grain = Patches(q * 3.5f);
        vec3 meadow = mix(new vec3(0.1f, 0.2f, 0.05f), new vec3(0.24f, 0.36f, 0.07f), smoothstep(0.3f, 0.7f, patch2));

        // 9. What is under the sky.
        if (kind < 0.5f)
        {
            float leaf = Twig(new vec2(fract(uv.X * 2f), fract(uv.Y * 2f)));
            if (leaf < 0f) { discard(); }
            color = new vec3(0.15f, 0.3f, 0.055f) * (0.8f + 0.4f * number);
            through = 0.5f;
        }
        else if (kind < 1.5f)
        {
            color = meadow * (0.45f + 0.8f * pixel.Color.X);
            through = 0.4f * pixel.Color.X;
        }
        else if (kind < 3.5f)
        {
            float needle = Teeth(uv, 9f);
            if (needle < 0f && number > 0f) { discard(); }
            color = (number > 0f) ? new vec3(0.04f, 0.13f, 0.065f) * (0.8f + 0.5f * number) : new vec3(0.2f, 0.12f, 0.07f) * (0.7f + 0.5f * grain);
        }
        else if (kind < 5.5f)
        {
            float groove = Patches(new vec3(uv.X * 14f, uv.Y * 2f, 1f));
            color = (kind < 4.5f) ? mix(new vec3(0.07f, 0.05f, 0.04f), new vec3(0.28f, 0.2f, 0.15f), groove) : new vec3(0.55f, 0.53f, 0.5f) * (0.5f + 0.5f * groove);
        }
        else if (kind < 6.5f)
        {
            color = mix(new vec3(0.2f, 0.19f, 0.18f), new vec3(0.5f, 0.47f, 0.43f), Layers(q * 1.2f));
        }
        else if (kind < 8.5f)
        {
            vec3 pathColor = mix(new vec3(0.25f, 0.18f, 0.11f), new vec3(0.45f, 0.36f, 0.24f), grain);
            vec3 grassColor = meadow * (0.6f + 0.3f * grain);
            color = mix(grassColor, pathColor, smoothstep(0.35f, 0.65f, uv.X + (grain - 0.5f) * 0.4f));
        }
        else if (kind < 11.5f)
        {
            // Rock, and snow where the mountain is high.
            float rock = Layers(new vec3(q.X * 0.35f, q.Y * 0.35f, q.Z * 0.9f));
            color = mix(new vec3(0.09f, 0.11f, 0.11f), new vec3(0.26f, 0.25f, 0.25f), rock);
            color = mix(color, new vec3(0.85f, 0.88f, 0.92f), smoothstep(5f, 7.5f, q.Z + (rock - 0.5f) * 5f) * 0.8f);
        }
        else if (kind < 12.5f)
        {
            color = new vec3(0.9f, 0.9f, 0.92f) * (0.9f + 0.1f * grain);
            through = 0.7f;
        }
        else if (kind < 13.5f)
        {
            float turnAngle = atan(q.Y, q.X) * 9f;
            float row = floor(q.Z * 2.1f);
            float joint = min(abs(fract(q.Z * 2.1f) - 0.5f), abs(fract(turnAngle / 3.1416f * 1.9f + fract(row * 0.5f)) - 0.5f));
            color = mix(new vec3(0.42f, 0.38f, 0.33f), new vec3(0.66f, 0.6f, 0.52f), Layers(q * 1.6f)) * (0.72f + 0.28f * smoothstep(0.02f, 0.07f, 0.5f - abs(joint - 0.5f)));
        }
        else if (kind < 14.5f)
        {
            color = mix(new vec3(0.13f, 0.3f, 0.27f), new vec3(0.3f, 0.5f, 0.43f), Layers(q * 1.3f));
        }
        else
        {
            // A window lights up at night, each one at its own time.
            float lit = smoothstep(0.02f, -0.06f, sun.Z + (number - 0.5f) * 0.12f);
            color = new vec3(0.05f, 0.07f, 0.1f);
            own = new vec3(1.5f, 0.85f, 0.32f) * (lit * (0.9f + 0.1f * sin(Data.Time * 3f + number * 40f)));
        }

        // 10. The light comes from the sky: the sun or the moon, and the color that comes from above.
        vec3 light = (sun.Z > -0.03f) ? sun : normalize(new vec3(-sun.X, -sun.Y, -sun.Z * 0.75f));
        float direct = Saturate(dot(n, light) * (1f - through * 0.5f) + through * 0.5f);
        vec3 ambient = SkyColor(new vec3(0f, 0f, 1f)) * 0.9f + SkyColor(normalize(new vec3(n.X, n.Y, 0.25f))) * 0.5f;
        float behind = pow(max(dot(-light, eye), 0f), 3f) * through;
        vec3 result = color * (DirectLight() * (direct * open + behind) + ambient * (0.25f + 0.5f * open)) + own;

        // 11. The air: the further away, the more it looks like the sky behind it.
        float fromCenter = length(new vec2(q.X, q.Y));
        float toMe = length(Three(Data.CameraPosition) - P) / Meter;
        float distance2 = min(fromCenter, toMe);
        float haze = 1f - exp(-max(distance2 - 14f, 0f) * 0.045f * Settings.Air * 1.6f);
        haze = haze * smoothstep(26f, 4f, q.Z * ((kind > 11.5f) ? 0.6f : 1f));
        result = mix(result, SkyColor(normalize(new vec3(q.X, q.Y, 3f))), haze);
        return new vec4(pow(result, new vec3(0.62f, 0.62f, 0.62f)), 1f);
    }
}
```

### One function for everyone

`SkyColor` receives a direction and returns a color. Four things use it:

| Who calls it | With which direction | What for |
| --- | --- | --- |
| The dome | Towards the point it paints | To draw the sky |
| The mountains | Towards them | To mix with what they have behind |
| The light | Upwards | To know what color the shadow is |
| The clouds | Upwards | To lighten their dark part |

That is why nothing looks out of place. If you change `DawnColor` to pink, the pink appears on the horizon, in the mist and on the stone walls.

### Where the sun is

A day has 24 hours and a full turn measures 6.28. So `(hour - 6) / 24 * 6.28` says how far it has turned:

| Hour | Turn | `sin`: height | What you see |
| --- | --- | --- | --- |
| 6 | 0 | 0 | It rises |
| 9 | An eighth | 0.71 | Mid morning |
| 12 | A quarter | 1 | At the top |
| 18 | Half | 0 | It sets |
| 24 | Three quarters | −1 | It is below: night |

You subtract 6 so that the height starts at 0 at six in the morning.

### When it is dawn

Dawn is a short time. It isn't enough to ask if the sun is low: it has to be close to the horizon. You get it by multiplying two transitions:

| Height of the sun | It has started | It hasn't ended | Dawn |
| --- | --- | --- | --- |
| −0.3 | 0 | 1 | 0 |
| −0.1 | 0.71 | 1 | 0.71 |
| 0 | 1 | 1 | 1 |
| 0.2 | 1 | 0.64 | 0.64 |
| 0.5 | 1 | 0 | 0 |

Use this idea whenever you want something to appear and disappear.

### The air

Between you and a mountain there is a lot of air, and that air has the color of the sky. The sum is the same as for water, `1f - exp(-distance * ...)`, and it mixes the mountain with the sky right behind it.

![Without air, and with air](../../assets/blender/sky-air.jpg)

### Look at it

1. Choose **Sky** and drag in `sky.glb`. You will see the dome from outside.
2. Get closer with the wheel until you are inside.
3. Move `Hour` slowly, from 4 to 8. The stars go out and the sun rises.
4. Go on to 12 and then to 23. The windows light up, each one at its own time.
5. Lower `Air` to 0 and raise it again.
6. Change `DawnColor` to pink.

![A whole day in the viewer](../../assets/blender/en/see-sky.mp4)

![5:24, 6:36, 12 and 23](../../assets/blender/sky-hours.jpg)

**Why do I see the inside from outside?** The shader doesn't draw the faces that are between the camera and the center. It is useful while you work. In a game you don't need it, because you never leave.

![The whole scene, from outside](../../assets/blender/sky-out.jpg)

## Common mistakes

| What happens | Why | What to do |
| --- | --- | --- |
| The dome disappears when you go in | The faces look outwards | `Ctrl + Shift + N` in edit mode |
| There is a gap at the horizon | The dome ends at the height of the ground | Make it go down a little more |
| The mountains look cut out | There is no air between them | Raise `Air`, or separate the rows more |
| The night is all black | The light of the moon is missing | Always leave a weak blue |
| You see the sun, but another wall is the bright one | The sky and the light use different suns | Use `Sun()` in both |
| The scene looks small in the viewer | The viewer fits the size to the dome | Get closer with the wheel |

## Challenges

1. Make a storm: a number that darkens the sky, turns off the sun and brings the mist closer.
2. Make a shooting star go by from time to time.
3. Put in a second moon. What do you have to change so that it also gives light?
4. Change the mountains for the roofs of a city. What would you do with their windows at night?

## Files

- [sky.blend](/assets/blender/files/sky.blend): the dome, the mountains, the clouds and the observatory on its hill.
- [sky.glb](/assets/blender/files/sky.glb): for the viewer.

## Explain it yourself

You are asked to have the street lamps light up and fireflies come out at eight in the evening. Say which number both things come from and how you keep them from all starting at once.
