---
title: "The impact: a tenth of a second"
summary: The stones fly away, a wave bends the image and the hit freezes in two tones.
order: 21
---

**The problem:** the charge promises something big. If only a white light appears after it, the attack is disappointing. The impact lasts a very short time, so it has to be noticed in many places at once.

![The impact: the wave, the stones and the light at the same moment](../../assets/production/impacto.jpg)

**Where can the player notice a hit?** Make the list before you write code:

| Place | What happens | Pass |
| --- | --- | --- |
| The objects | The stones fly away | `Shards` |
| The space | A wave crosses the courtyard and bends the image | `ShockWave` |
| The camera | It shakes | `AttackImage` |
| The whole image | It has only two tones, and the colors split | `AttackImage` |

All four start at the same moment, because all four ask the `Plan`.

## The stones

![The stones rise during the charge, shake and fly away](../../assets/production/fragmentos.jpg)

**What do I need?** Many small stones. Each one has to have a different shape and its own path. **Do I need a model?** No. A simple stone has eight faces, and you can calculate them.

### Eight faces without a model

Imagine three axes that cross. Put a point at each end: two on X, two on Y and two on Z. That is six points. Each face joins one point of X, one of Y and one of Z. With the two signs of each axis you get 2 × 2 × 2 = 8 faces.

The number of the vertex says which face and which point it is:

| Vertex | Face (`index / 3`) | Point (`index % 3`) | Place |
| --- | --- | --- | --- |
| 0 | 0 | 0 | On X |
| 1 | 0 | 1 | On Y |
| 5 | 1 | 2 | On Z |
| 23 | 7 | 2 | On Z, the last one |

That is 8 faces of 3 vertices: **24 vertices**. Then you stretch each axis with a random number, different for each stone. No stone is the same as another.

### Two moments, two formulas

**During the charge** the stone rises slowly and shakes. The height uses the same curve as the energy, progress times progress. The shake is a very fast sine, and it grows with `Plan.Charge`.

**From the impact** there are two different forces, so there are two calculations:

- **Outward:** it starts very fast and the air slows it down. It does not stop all at once: it advances less and less.
- **Upward:** it jumps, and its weight pulls it down. The weight is multiplied by the time twice, and that is why it always wins at the end.

| Seconds after | Way outward | Height |
| --- | --- | --- |
| 0 | 0 | 0 |
| 0.25 | 0.74 | 0.43 |
| 0.5 | 1.24 | 0.59 |
| 1 | 1.8 | 0.05 |
| 2 | 2.16 | On the floor |

`max` stops the stone from going through the floor.

Notice that the formula does not store anything from one frame to the next. With the time you know where each stone is. That is why you can also calculate where it was in the previous frame, which is what `Trail` needs for the motion.

Create `Shards.cs`:

```csharp title="Shards.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ProductionShaders;

public struct ShardSettings
{
    public mat4 PreviousViewProjection;
    public vec4 Tint;         // ui: color default 0.5,0.28,1
    public float Size;       // ui: 0.01..0.2 default 0.075
    public float Strength;       // ui: 0..8 default 3.6
    public float Weight;         // ui: 0..10 default 4.5
}

public struct ShardPixel
{
    [gl_Position] public vec4 Screen;
    [location(0)] public vec3 Point;
    [location(1)] public vec3 Normal;
    [location(2)] public vec4 Now;
    [location(3)] public vec4 Before;
}

public struct ShardPixelIn
{
    [location(0)] public vec3 Point;
    [location(1)] public vec3 Normal;
    [location(2)] public vec4 Now;
    [location(3)] public vec4 Before;
}

// Pieces of stone: they float during the charge and fly away in the impact.
public class Shards : Scene
{
    [uniform, layout(0, 1)] protected ShardSettings Settings;

    // A different random number for each stone and for each use.
    private static float Luck(int which, float use)
    {
        return Noise.Random(new vec3((float)which, use, 3f));
    }

    // Where the center of a stone is at a moment of the attack.
    private vec3 Place(int which, float t)
    {
        float angle = Luck(which, 1f) * 6.2831853f;
        float far = 0.45f + 1.25f * Luck(which, 2f);
        float random = Luck(which, 5f);
        vec3 outward = new vec3(cos(angle), 0f, sin(angle));
        float floor_ = far < 1.35f ? -0.96f : -1.28f;

        // During the charge it rises slowly and shakes more and more.
        float rises = Plan.Progress(t, 0.5f + random * 1.4f, 3.1f);
        float tall = rises * rises * (0.15f + 0.95f * Luck(which, 6f));
        float shakes = sin(t * 31f + angle * 9f) * 0.012f * Plan.Charge(t);
        vec3 start = outward * far + new vec3(shakes, floor_ + tall, shakes * 0.6f);

        // From the impact: the air slows down what goes outward and the weight pulls down.
        float x = max(t - 3.3f, 0f);
        float push = Settings.Strength * (0.45f + 0.8f * Luck(which, 7f));
        float advances = push * (1f - exp(-1.6f * x)) / 1.6f;
        float jumps = Settings.Strength * (0.35f + 0.6f * Luck(which, 8f)) * x - 0.5f * Settings.Weight * x * x;
        vec3 place = start + outward * advances + new vec3(0f, jumps, 0f);
        return new vec3(place.X, max(place.Y, -1.27f), place.Z);
    }

    // Rotates a point around an axis.
    private static vec3 Rotate(vec3 p, vec3 axis, float angle)
    {
        float c = cos(angle);
        float s = sin(angle);
        return p * c + cross(axis, p) * s + axis * (dot(axis, p) * (1f - c));
    }

    [ShaderStage(Stage.Vertex)]
    public ShardPixel Vertex([gl_VertexIndex] int index, [gl_InstanceIndex] int which)
    {
        float t = Plan.Clock(Data.Time);

        // A stone with eight faces: each face looks toward one combination of signs.
        int facing = index / 3;
        int tip = index % 3;
        vec3 sign_ = new vec3(facing % 2 == 0 ? 1f : -1f, (facing / 2) % 2 == 0 ? 1f : -1f, facing / 4 == 0 ? 1f : -1f);
        vec3 shape = new vec3(0.6f, 1f, 0.7f) + new vec3(Luck(which, 10f), Luck(which, 11f), Luck(which, 12f)) * 0.8f;
        vec3 p = new vec3(0f);
        if (tip == 0) { p = new vec3(sign_.X * shape.X, 0f, 0f); }
        if (tip == 1) { p = new vec3(0f, sign_.Y * shape.Y, 0f); }
        if (tip == 2) { p = new vec3(0f, 0f, sign_.Z * shape.Z); }

        // It appears when the charge starts and disappears in the calm.
        float random = Luck(which, 5f);
        float alive = Plan.Progress(t, 0.4f + random * 1.4f, 0.9f + random * 1.4f) * (1f - Plan.Progress(t, 5.8f + random, 6.8f + random));
        float size = Settings.Size * (0.25f + random * random) * alive;

        float x = max(t - 3.3f, 0f);
        float spins = t * 0.5f + (1f - exp(-1.3f * x)) * (4f + 10f * Luck(which, 9f));
        vec3 axis = normalize(new vec3(Luck(which, 13f), Luck(which, 14f), Luck(which, 15f)) - 0.5f);
        vec3 center = Place(which, t);

        ShardPixel o;
        o.Point = center + Rotate(p, axis, spins) * size;
        o.Normal = Rotate(normalize(sign_ / shape), axis, spins);
        o.Screen = Data.ViewProjection * new vec4(o.Point, 1f);
        o.Now = Data.ViewProjection * new vec4(center, 1f);
        vec3 previous = Place(which, max(t - 1f / 60f, 0f));
        o.Before = Settings.PreviousViewProjection * new vec4(previous, 1f);
        return o;
    }

    [ShaderStage(Stage.Fragment)]
    public OutputMoving Fragment(ShardPixelIn pixel)
    {
        float t = Plan.Clock(Data.Time);
        vec3 n = normalize(pixel.Normal);
        vec3 v = ToCamera(pixel.Point);

        // The stone receives the sun and a little sky. Another pass adds the light of the attack.
        vec3 stone = new vec3(0.2f, 0.18f, 0.19f);
        float sun = Saturate(dot(n, ToLightSource()));
        vec3 ambient = stone * (0.18f + 0.12f * n.Y);
        vec3 light = ambient + stone * Three(Data.LightColor) * (sun * 0.35f);

        // The edges fill with energy.
        float rim = pow(1f - Saturate(dot(n, v)), 2f);
        light += Three(Settings.Tint) * (rim * (Plan.Charge(t) * 2f + Plan.Hit(t) * 6f));

        OutputMoving o;
        o.Light = new vec4(light, distance(pixel.Point, Three(Data.CameraPosition)));
        o.Ambient = new vec4(ambient, 1f);
        o.Normal = new vec4(0f);
        vec2 now = new vec2(pixel.Now.X, pixel.Now.Y) / pixel.Now.W;
        vec2 before = new vec2(pixel.Before.X, pixel.Before.Y) / pixel.Before.W;
        o.Velocity = new vec4(now - before, 0f, 1f);
        return o;
    }
}
```

The stone does not calculate the light of the attack. `AttackLight` lights everything that is on the screen, and it lights the stone too.

## The wave

![The wave grows, bends the image and crosses the courtyard](../../assets/production/onda.jpg)

The wave has three parts, and all three read the same radius: `Plan.Wave` multiplied by 9 meters.

### A ring that bends the image

Very compressed air bends light. What is behind it looks moved. **How do you move something that is already drawn?** You read the image from another place.

Measure the distance from each pixel to the ring. At the center of the ring the image does not move. A little outward it is read from the inside, and a little inward it is read from the outside:

| Place on the ring | How much the read moves |
| --- | --- |
| Far inside (-2) | -0.04 |
| A little inside (-0.5) | -0.39 |
| At the center (0) | 0 |
| A little outside (0.5) | 0.39 |
| Far outside (2) | 0.04 |

The calculation is `x × exp(-x × x)`. The edges end at almost 0, so you do not see where the effect starts.

**And how big is the ring on the screen?** What is far away looks smaller. Divide the radius by the distance to the camera and multiply it by 2.41, which is the number of a 45 degree camera. A ring of 1 meter at 4.5 meters measures 0.54, a little more than half the height from the center to the edge.

### A front that touches things

The ring is flat. For the wave to belong to the courtyard, it has to touch the columns and the floor. With the distance you know where each point is. If it is exactly at the distance of the wave, it lights up:

```text
missing = distance to the center - radius of the wave
light = exp(-|missing| × 9)
```

The front reaches the nearby stones first and the wall later. The player sees how far the attack reaches.

### A column of light

The column is a vertical line that passes behind the dragon. Each view passes at some distance from that line: the closer, the more light. A noise stretched upward that moves very fast draws the streaks.

**Why behind?** If you put it in front, it covers the dragon. Behind, it draws its silhouette, and the main character is seen better exactly at the most important moment.

Create `ShockWave.cs`:

```csharp title="ShockWave.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ProductionShaders;

public struct WaveSettings
{
    public mat4 ViewProjection;
    public mat4 InverseViewProjection;
    public vec4 CameraPosition;
    public vec4 Tint;         // ui: color default 0.5,0.28,1
    public float Bend;       // ui: 0..0.4 default 0.16
    public float Shine;       // ui: 0..20 default 5
    public float Pillar;        // ui: 0..30 default 10
}

// The wave of the impact: a ring that bends the image, a front that crosses the courtyard and a column of light.
public class ShockWave : CanvasWithDepth
{
    [uniform, layout(0, 1)] protected WaveSettings Settings;
    [layout(0, 2)] protected sampler2D Image;

    [ShaderStage(Stage.Vertex)]
    public CanvasPixel Vertex([gl_VertexIndex] int index)
    {
        return Cover(index);
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(CanvasPixelIn pixel)
    {
        float t = Plan.Clock(Data.Time);
        float wave = Plan.Wave(t);
        float remains = (1f - wave) * step(3.3f, t);
        vec4 straight = textureLod(Image, pixel.Uv, 0f);
        if (t < 3.3f || t > 5f) { return new vec4(Three(straight), straight.W); }

        // The radius of the wave in the courtyard, and that same radius measured on the screen.
        vec3 source = Plan.Origin();
        vec3 camera = Three(Settings.CameraPosition);
        float radius = wave * 9f;
        vec4 where = Settings.ViewProjection * new vec4(source, 1f);
        vec2 p = Center(pixel.Uv) - Center(InTheImage(where));
        float onScreen = radius * 2.41f / where.W;

        // Close to the ring, the image is read from a moved place: that bends it.
        float d = length(p);
        float across = 0.05f + 0.25f * wave;
        float near = (d - onScreen) / across;
        float ring = exp(-near * near) * remains;
        vec2 toward = p / max(d, 0.001f);
        vec2 uv = pixel.Uv - InUv(toward * (ring * near * Settings.Bend));
        vec4 scene = textureLod(Image, uv, 0f);

        // The front: the points of the courtyard that are exactly at the distance of the wave.
        vec3 point = PointAt(uv, scene.W, Settings.InverseViewProjection, camera);
        float missing = distance(point, source) - radius;
        float front = exp(-abs(missing) * 9f) + exp(-max(-missing, 0f) * 1.6f) * step(missing, 0f) * 0.25f;
        front = scene.W < 500f ? front : 0f;

        // The column comes out behind the dragon: how close the view gets to that vertical line.
        vec3 look = normalize(PointAt(pixel.Uv, 1f, Settings.InverseViewProjection, camera) - camera);
        vec2 flat = new vec2(look.X, look.Z);
        vec2 toCenter = new vec2(source.X - camera.X, source.Z - 0.75f - camera.Z);
        float reach_ = dot(toCenter, flat) / max(dot(flat, flat), 0.0001f);
        vec2 side = flat * reach_ - toCenter;
        float tall = camera.Y + look.Y * reach_;
        float thickness = 0.06f + 0.5f * Plan.Hit(t);
        float streaks = 0.55f + 0.9f * Noise.Layers(new vec3(side.X * 9f, tall * 1.3f - t * 9f, side.Y * 9f), 3);
        float column = exp(-dot(side, side) / (thickness * thickness)) * streaks * Plan.Hit(t);
        column = column * smoothstep(-1.3f, -0.9f, tall) * step(reach_, scene.W);

        vec3 white = new vec3(1f);
        vec3 tint = Three(Settings.Tint);
        vec3 pale = mix(tint, white, 0.65f);
        vec3 color = Three(scene);
        color += tint * (front * remains * Settings.Shine);
        color += pale * (column * Settings.Pillar + ring * 0.5f);
        return new vec4(color, straight.W);
    }
}
```

## The image that receives the hit

![The same tenth of a second: in two tones, then the flash, and on the right without these effects](../../assets/production/golpe.jpg)

### The shake

Move the whole image with two sines: one for the width and another one for the height. They use different speeds, 71 and 53, so that the path is not a line that repeats. The strength is `Plan.Hit`, so it fades out on its own.

When you move the image, an empty edge would appear. To avoid it, the image grows a little while it shakes.

### The colors split

Red is read a little farther from the center and blue a little closer. At the center nothing changes and at the edges colored lines appear. It works for a tenth of a second. If it lasts longer, it tires the eyes.

### The two-tone frame

In hand-drawn animation, the instant of the hit is sometimes painted with only two colors. The eye does not have time to see the details, but it does notice that everything has changed.

**How do you do it?** Measure the brightness of each pixel and compare it with a limit. What is above becomes dark ink, and what is below becomes bright paper. The courtyard was almost black, so the screen becomes bright.

**And the dragon?** In that frame `DragonEnergy` fills its whole body with light, not only the veins. The whole body passes the limit and leaves a silhouette of ink. The veins shine much more than the rest, so a second limit turns them back into paper. Without those bright lines, the dragon would be a blot.

| Brightness | Before | In the frame |
| --- | --- | --- |
| 0.02, the courtyard | Almost black | Bright paper |
| 0.6, the body | Bright | Dark ink |
| 0.9, the veins | Almost white | Bright paper |

It lasts 0.1 seconds: six frames at 60 per second.

### Take care of the player

Fast flashes can harm people with photosensitive epilepsy. Follow these three rules:

- Do not use more than **three flashes in one second**. This attack has one every eight seconds.
- Add an option to reduce them. Here it is `Flash`: with 0, the frame disappears and the attack is still understood.
- Do not use red flashes that fill the screen.

### The color changes with the attack

In chapter 18 you went from one table to another with a number. Now the `Plan` gives that number: the second table comes in with the charge and leaves with the calm.

`AttackImage` inherits from `GradedImage`, the same as `ColoredImage`. It already has the sharpness, the corners, the grain and the search in the tables. It only writes what is new.

Create `AttackImage.cs`:

```csharp title="AttackImage.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ProductionShaders;

public struct AttackImageSettings
{
    public float Sharpness;      // ui: 0..1 default 0.3
    public float Corners;     // ui: 0..1 default 0.35
    public float Grain;        // ui: 0..1 default 0.15
    public float Shake;      // ui: 0..0.1 default 0.022
    public float Split;      // ui: 0..0.05 default 0.014
    public float Flash;     // ui: 0..1 default 1
    public float Cut;        // ui: 0..1 default 0.4
}

// The final image of the attack: it shakes, splits the colors and freezes the impact in two tones.
public class AttackImage : GradedImage
{
    [uniform, layout(0, 1)] protected AttackImageSettings Settings;

    [ShaderStage(Stage.Vertex)]
    public CanvasPixel Vertex([gl_VertexIndex] int index)
    {
        return Cover(index);
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(CanvasPixelIn pixel)
    {
        float t = Plan.Clock(Data.Time);
        float hit = Plan.Hit(t);

        // The shake: two fast waves that fade out. The image grows a little so that the edge is not seen.
        float strength = (hit + Plan.Charge(t) * 0.12f) * Settings.Shake;
        vec2 moves = InUv(new vec2(sin(t * 71f), sin(t * 53f + 1f)) * (strength * 2f));
        vec2 uv = (pixel.Uv - 0.5f) * (1f - strength * 2f) + 0.5f + moves;

        // Red is read a little farther from the center and blue a little closer.
        vec2 outward = (uv - 0.5f) * (hit * Settings.Split);
        vec3 light = Sharpen(uv, Settings.Sharpness);
        float red = textureLod(Light, uv + outward, 0f).X;
        float blue = textureLod(Light, uv - outward, 0f).Z;
        float part = clamp(hit * 4f, 0f, 1f);
        light = new vec3(mix(light.X, red, part), light.Y, mix(light.Z, blue, part));
        light = Darken(light, pixel.Uv, Settings.Corners);

        // The second table comes in with the charge and leaves with the calm.
        float change = clamp(Plan.Progress(t, 0.5f, 2.8f) - Plan.Progress(t, 4.2f, 6.6f), 0f, 1f);
        vec3 color = Color.ToScreen(LookUp(light, change));

        // For 0.1 seconds the image has two tones: dark becomes paper and bright becomes ink.
        // What shines more than everything else is also paper: those are the veins.
        float two = Plan.Frame(t) * Settings.Flash;
        float shine = Color.Shine(color);
        float cut = smoothstep(Settings.Cut - 0.03f, Settings.Cut + 0.03f, shine) - smoothstep(0.78f, 0.84f, shine);
        vec3 ink = new vec3(0.03f, 0.01f, 0.08f);
        vec3 paper = new vec3(0.93f, 0.9f, 1f);
        vec3 flat = mix(paper, ink, cut);
        color = mix(color, flat, two);
        return new vec4(AddGrain(color, pixel.Uv, Settings.Grain), 1f);
    }
}
```

## See it

1. Open the scene of the previous chapter and add `Shards`. In `Drawing`, set **Vertices** to 24, **Instances** to 140 and `Draws on` to **The same scene, with its depth**. Move it until it is before `ChargeLights`.
2. Press `Start again` and watch how the stones rise and fly away.
3. Add `ShockWave` and move it until it is after `SmoothEdges`. In `Trail`, choose `ShockWave` in `Image`.
4. Select the second `ColorTable`. Set `Temperature` to 0, `Boost` to 1, and `Contrast` and `Saturation` to 1.15. Choose a violet in `Shadows` and light colors in `Midtones` and `Highlights`.
5. Remove `ColoredImage` and add `AttackImage`. In `Textures`, choose `AddLight` in `Light`, the first table in `Table` and the second one in `NewTable`.
6. Watch the whole attack.
7. Choose the speed `0.25×`, at the top, next to `Start again`, to see the impact slowly. You will see the two-tone frame, the wave and the silhouette of the dragon.
8. Set `Flash` to 0 and watch the attack again. Go back to 1.

![The stones, the wave and the hit, first at their speed and then slowly](../../assets/production/en/see-impact.mp4)

## How much it costs

| Pass | Time |
| --- | --- |
| `Shards`, 140 stones | **0.01** ms |
| `ShockWave` | **0.03** ms, and almost nothing when there is no wave |
| `AttackImage` | **0.08** ms, the same as `ColoredImage` |

The impact is the most striking part of the attack and one of the cheapest. Almost everything is reading the same image in another way.

## When to use it and when not to

- **Keep the two-tone frame for a single attack.** If every normal hit uses it, it stops being a surprise.
- **The shake must depend on the distance.** A hit far from the player moves the camera less.
- **The wave on the screen only works if you see the center.** If the attack happens behind the camera, do not draw the ring. The front does work, because it uses the points of the world.

## Challenges

1. Make the stones return to the center instead of falling. Which curve of chapter 19 do you use?
2. Turn the wave into a shield dome: the front stays still at 2 meters and the ring bends the image all the time.
3. Add a second two-tone frame, with the colors reversed, right after the first one. Check that you are still below three flashes in one second.

## Explain it yourself

Explain why the column of light passes behind the dragon, and what changes in the image if you put it in front.
