---
title: "What is left: the whole attack"
summary: The floor breaks and cools down, sparks rise and the courtyard returns to calm. Then you review the whole attack.
order: 22
---

**The problem:** the hit is over and the courtyard is the same as before. An attack this strong that leaves no mark does not seem real, and the player does not know if there is still danger.

![The floor breaks, cools down and closes](../../assets/production/huella.jpg)

The last part answers two questions of the player: *what happened here?* and *can I step on it yet?* The floor answers both. It is broken, and its color says how much heat is left.

## The cracks

**What do I need?** Lines that cross and divide the floor into pieces with different shapes. **And for that?** Do not draw the lines: place the pieces, and the lines appear between them.

Put a random point in each square of the floor. Each place on the floor belongs to the point it has closest. A crack is a place that is equally close to **two** points.

| To the closest point | To the second one | Difference | What it is |
| --- | --- | --- | --- |
| 0.2 | 0.6 | 0.4 | The inside of a piece |
| 0.4 | 0.5 | 0.1 | Near the edge |
| 0.48 | 0.49 | 0.01 | A crack |

The difference between the two distances gives the line. With a small limit, the crack is thin. The limit is larger near the center: the hit was stronger there.

Lines made this way are very straight. A little noise, added to the place before you look for the points, bends them.

### The floor is not always flat

The courtyard has steps. If you only use X and Z, on the side of a step the crack becomes vertical stripes, because all those points have almost the same X and the same Z.

That is why the code first looks at which way the surface faces. On what faces up it uses X and Z. On the sides it uses the height as one of the two measures.

### A color that cools down

A very hot material changes color as it cools down. It is not a color that you choose: it always follows the same order.

| Heat | Color |
| --- | --- |
| 1.3 | Almost white |
| 0.95 | Yellow |
| 0.45 | Reddish orange |
| 0.1 | Very dark red |
| 0 | Nothing: the crack is black |

`Hot` receives a number and returns that color. Red rises first, then green and finally blue.

The edge cools down before the center, because you subtract the distance from the heat. You will see how the light retreats toward the dragon.

### The order matters

The cracks appear when the wave reaches them, not before. `step(length(p), Plan.Wave(t) * 9)` compares the distance of each point with the radius of the wave. First the wave passes and then the floor breaks. That way it is clear that one thing causes the other.

Create `AttackMark.cs`:

```csharp title="AttackMark.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ProductionShaders;

public struct MarkSettings
{
    public mat4 InverseViewProjection;
    public vec4 CameraPosition;
    public float Radius;        // ui: 0.5..5 default 2.7
    public float Cracks;      // ui: 0.5..6 default 2.1
    public float Shine;       // ui: 0..30 default 9
}

// What is left on the floor: hot cracks that cool down and a dark stain.
public class AttackMark : CanvasWithDepth
{
    [uniform, layout(0, 1)] protected MarkSettings Settings;
    [layout(0, 2)] protected sampler2D Image;

    [ShaderStage(Stage.Vertex)]
    public CanvasPixel Vertex([gl_VertexIndex] int index)
    {
        return Cover(index);
    }

    // Divides the floor into pieces. Returns 0 on the line that separates two pieces and grows inward.
    private static float Crack(vec2 p)
    {
        vec2 cell = floor(p);
        float near = 9f;
        float other = 9f;
        for (int i = 0; i < 9; i++)
        {
            vec2 c = cell + new vec2((float)(i % 3) - 1f, (float)(i / 3) - 1f);
            float x = Noise.Random(new vec3(c.X, c.Y, 1f));
            float y = Noise.Random(new vec3(c.X, c.Y, 5f));
            float d = distance(p, c + new vec2(x, y));
            other = min(other, max(near, d));
            near = min(near, d);
        }
        return other - near;
    }

    // The color of something hot: dark red, orange, yellow and almost white.
    private static vec3 Hot(float heat)
    {
        return new vec3(smoothstep(0f, 0.45f, heat), 0.1f * heat + smoothstep(0.2f, 0.95f, heat) * 0.55f, 0.02f + smoothstep(0.6f, 1.3f, heat) * 0.5f);
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(CanvasPixelIn pixel)
    {
        vec4 scene = textureLod(Image, ToCenter(pixel.Uv), 0f);
        float t = Plan.Clock(Data.Time);
        vec3 point = PointAt(pixel.Uv, scene.W, Settings.InverseViewProjection, Three(Settings.CameraPosition));
        vec2 p = new vec2(point.X, point.Z);

        // The derivatives go before the if: all the pixels have to calculate them.
        vec3 n = abs(cross(dFdx(point), dFdy(point)));
        float r = length(p) / Settings.Radius;
        if (t < 3.3f || scene.W > 500f || point.Y > -0.85f || r > 1.2f) { return new vec4(Three(scene), scene.W); }

        // On the sides of the steps the floor is upright: there the height is one of the two measures.
        vec2 flat = n.Y > max(n.X, n.Z) * 0.7f ? p : new vec2(point.X + point.Z, point.Y);

        // A little noise bends the lines. The cracks are wider near the center.
        float bends = Noise.Layers(new vec3(flat.X * 3f, 2f, flat.Y * 3f), 3) - 0.5f;
        float line = Crack(flat * Settings.Cracks + bends * 0.7f);
        float across = 0.11f * Saturate(1.05f - r + bends * 0.3f);
        float gap = 1f - smoothstep(across * 0.4f, across + 0.001f, line);

        // They appear when the wave passes. The edge cools down before the center.
        float arrives = step(length(p), Plan.Wave(t) * 9f);
        float heat = Plan.Heat(t) * 1.5f - r * 0.35f;
        float lasts = 1f - Plan.Calm(t);

        float stain = Saturate(1.1f - r + bends) * 0.6f * lasts * arrives;
        vec3 color = Three(scene) * (1f - stain);
        color = color * (1f - gap * 0.8f * lasts * arrives);
        color += Hot(Saturate(heat) * 1.2f) * (gap * Saturate(heat) * arrives * Settings.Shine);
        return new vec4(color, scene.W);
    }

    private static float Saturate(float x)
    {
        return clamp(x, 0f, 1f);
    }
}
```

It goes before `AttackLight`, so that the light of the dragon also lights the broken floor.

## The sparks

![The sparks come out of the floor, rise and go out](../../assets/production/chispas.jpg)

Hot air rises and carries small pieces of burning material. It is a particle, and you already know its method: with the time you know its age, and with the age you know everything else.

| Age | Color | Size |
| --- | --- | --- |
| 0, just born | Yellow | 100 % |
| 0.5 | Orange | 75 % |
| 0.9 | Dark red | 19 % |
| 1 | — | 0, it is not drawn |

**When is each one born?** Between 0 and 2 seconds after the impact. The code multiplies the same random number twice. The result is almost always small, so many are born at the beginning and few at the end.

The air does not rise in a straight line. Two sines of different size move the spark sideways, and the wind always pushes it in the same direction.

Create `RisingEmbers.cs`:

```csharp title="RisingEmbers.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ProductionShaders;

public struct RisingEmberSettings
{
    public mat4 PreviousViewProjection;
    public float Shine;       // ui: 0..60 default 14
    public float Size;       // ui: 0.002..0.05 default 0.014
    public float Wind;       // ui: 0..2 default 0.35
}

public struct EmberPixel
{
    [gl_Position] public vec4 Screen;
    [location(0)] public vec3 Point;
    [location(1)] public vec2 Side;
    [location(2)] public float Age;
    [location(3)] public vec4 Now;
    [location(4)] public vec4 Before;
}

public struct EmberPixelIn
{
    [location(0)] public vec3 Point;
    [location(1)] public vec2 Side;
    [location(2)] public float Age;
    [location(3)] public vec4 Now;
    [location(4)] public vec4 Before;
}

// Sparks that come out of the cracks, rise with the hot air and go out.
public class RisingEmbers : Scene
{
    [uniform, layout(0, 1)] protected RisingEmberSettings Settings;

    private static float Luck(int which, float use)
    {
        return Noise.Random(new vec3((float)which, use, 8f));
    }

    // 0 when it is born and 1 when it goes out. Each spark is born at a different moment.
    private static float Age(int which, float t)
    {
        float born = 3.35f + 2f * Luck(which, 1f) * Luck(which, 1f);
        float lasts = 1.2f + 1.3f * Luck(which, 2f);
        return (t - born) / lasts;
    }

    private vec3 Place(int which, float t)
    {
        float x = max(Age(which, t), 0f) * (1.2f + 1.3f * Luck(which, 2f));
        float angle = Luck(which, 3f) * 6.2831853f + x * 0.5f;
        float far = 0.25f + 2f * sqrt(Luck(which, 4f));

        // It rises, and the air moves it sideways with two waves of different size.
        float tall = -1.25f + x * (0.5f + 0.7f * Luck(which, 5f));
        float sway = sin(x * 3.1f + angle * 5f) + 0.5f * sin(x * 7.3f + angle * 11f);
        vec3 place = new vec3(cos(angle) * far, tall, sin(angle) * far);
        return place + new vec3(sway * 0.09f + x * Settings.Wind, 0f, sway * 0.05f);
    }

    [ShaderStage(Stage.Vertex)]
    public EmberPixel Vertex([gl_VertexIndex] int index, [gl_InstanceIndex] int which)
    {
        float x = index == 1 || index == 2 || index == 4 ? 1f : -1f;
        float y = index == 2 || index == 4 || index == 5 ? 1f : -1f;
        float t = Plan.Clock(Data.Time);
        float age = Age(which, t);
        vec3 center = Place(which, t);
        vec3 v = ToCamera(center);
        vec3 side = normalize(cross(new vec3(0f, 1f, 0f), v));
        vec3 tall = cross(v, side);

        // Before it is born and after it goes out it measures 0: it is not drawn.
        float alive = age > 0f && age < 1f ? 1f - age * age : 0f;
        float size = Settings.Size * (0.35f + Luck(which, 6f)) * alive;

        EmberPixel o;
        o.Point = center + (side * x + tall * y) * size;
        o.Screen = Data.ViewProjection * new vec4(o.Point, 1f);
        o.Side = new vec2(x, y);
        o.Age = clamp(age, 0f, 1f);
        o.Now = Data.ViewProjection * new vec4(center, 1f);
        vec3 previous = Place(which, max(t - 1f / 60f, 0f));
        o.Before = Settings.PreviousViewProjection * new vec4(previous, 1f);
        return o;
    }

    [ShaderStage(Stage.Fragment)]
    public OutputMoving Fragment(EmberPixelIn pixel)
    {
        if (length(pixel.Side) > 1f) { discard(); }

        // It is born yellow, turns orange and ends in dark red.
        vec3 young = new vec3(1f, 0.68f, 0.25f);
        vec3 old = new vec3(0.8f, 0.1f, 0.02f);
        vec3 color = mix(young, old, pixel.Age) * (Settings.Shine * (1f - pixel.Age * 0.8f));

        OutputMoving o;
        o.Light = new vec4(color, distance(pixel.Point, Three(Data.CameraPosition)));
        o.Ambient = new vec4(0f, 0f, 0f, 1f);
        o.Normal = new vec4(0f);
        vec2 now = new vec2(pixel.Now.X, pixel.Now.Y) / pixel.Now.W;
        vec2 before = new vec2(pixel.Before.X, pixel.Before.Y) / pixel.Before.W;
        o.Velocity = new vec4(now - before, 0f, 1f);
        return o;
    }
}
```

## Back to calm

Second 8 has to be the same as second 0. Everything that changed has to return, and without a visible jump:

- The cracks close with `Plan.Calm`.
- The stones get smaller and disappear.
- The lights leave the chest and return to their place.
- The color table goes back to the first one.

In a game you can leave the mark for much longer. It only has to depend on its own clock, and not on the clock of the attack.

## See it

1. Open the scene of the previous chapter and add `AttackMark`. Move it until it is after `PlaceReflection` and before `AttackLight`.
2. Move `Cracks` and `Radius` in second 4. Look at the sides of the steps: the lines go on there.
3. Add `RisingEmbers`. Set **Vertices** to 6, **Instances** to 160 and `Draws on` to **The same scene, with its depth**. Move it until it is before `ChargeLights`.
4. Press `Start again` and watch the whole attack three times in a row. The first time, look at the dragon. The second, the floor. The third, the edges of the image.
5. Open the full screen mode and turn the camera while it happens.

![The mark and the sparks are added, and the whole attack is seen from beginning to end](../../assets/production/en/see-aftermath.mp4)

## Review the whole attack

Ten good effects can give a confusing attack. Do these five tests:

1. **Stop it at any moment.** Is it clear what is happening? In each part there must be a single main character: the dragon in the charge, the wave in the impact and the floor afterward.
2. **Watch it in gray.** If it loses strength, it depended on the color and not on the light.
3. **Watch it small**, in a corner of the screen. In a game, the player is looking at something else.
4. **Skip one pass at a time** with the eye button. If you do not notice the difference, delete it.
5. **Watch it ten times.** An attack that repeats a lot and becomes tiring needs to be shorter.

### The budget

In chapter 19 you set a limit of 0.5 ms. Add up what each pass costs:

| Pass | Time |
| --- | --- |
| `DragonEnergy` | 0.1 ms |
| `AttackMark` | 0.1 ms |
| `AttackLight` | 0.09 ms |
| `ShockWave` | 0.03 ms |
| `Shards` | 0.01 ms |
| `RisingEmbers` | 0.01 ms |
| `ChargeLights` and `AttackImage` | 0: they replace two passes that were already there |
| **Total** | **0.34 ms** |

You have met it, and there is still room left. You do not have to use it.

## Make your own

With the same method you can design another attack. First change the sentence, then the `Plan`, and only at the end the shaders:

| | This attack | An ice attack |
| --- | --- | --- |
| Sentence | It gathers the energy and releases it | The air freezes and breaks |
| Charge | The lights come in | The frost grows along the floor |
| Impact | A wave outward | Everything stops, and breaks at once |
| What is left | Hot cracks | Pieces of ice and vapor |
| Main curve | It speeds up | It grows in jumps |

Many shaders work without changes. `Shards` is ice if you give it another color and less weight. `ShockWave` can go inward if you reverse the curve.

## Challenges

1. Make the whole ice attack. Start with the sketch.
2. Add its own clock to the mark, so that it stays on the floor for 20 seconds after the attack.
3. Make a two second version for a normal hit. Which passes do you remove first?

## Explain it yourself

Explain how the player knows, without reading any text, that the floor no longer burns.
