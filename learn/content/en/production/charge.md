---
title: "The charge: gathering the energy"
summary: The lights come in along a spiral, the dragon fills with veins of light and a single point lights the whole courtyard.
order: 20
---

**The problem:** for three seconds there is no hit. Even so, the player has to feel that the energy grows. If nothing happens in that time, the impact arrives without warning.

The plan says three things about the charge: the lights go to the dragon, the dragon fills with energy and the light changes the whole courtyard. Each one is a shader, and all three ask `Plan.Charge`.

## The lights come in along a spiral

**What do I need?** Each light has to go from its normal path to the chest of the dragon. **And for that?** One number for each light: 0 when it is in its place and 1 when it has arrived.

You could mix the two places with that number. But then all of them would go in a straight line. You get a spiral by changing two things at the same time: the radius gets smaller and the angle grows.

| Number | Distance to the center | Angle it has turned |
| --- | --- | --- |
| 0 | 1.5 | 0° |
| 0.5 | 0.75 | 143° |
| 0.9 | 0.15 | 258° |
| 1 | 0 | 286° |

The number is the progress multiplied by itself three times. At first the lights hardly move, and at the end they fall very fast toward the center.

**And if they all arrive at once?** It looks like a single movement. That is why each light waits a different time, between 0 and 1 seconds, that comes from a random number.

Create `ChargeLights.cs`. It replaces `Orbs`, so it uses the same inputs and outputs:

```csharp title="ChargeLights.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ProductionShaders;

public struct LightSettings
{
    public mat4 PreviousViewProjection;
    public vec4 One;           // ui: color default 1,0.5,0.16
    public vec4 Other;          // ui: color default 0.5,0.28,1
    public float Shine;       // ui: 0..60 default 9
    public float Size;       // ui: 0.005..0.2 default 0.024
    public float Turns;      // ui: 0..12 default 5
}

// The lights of the courtyard. During the charge they spiral into the chest of the dragon.
public class ChargeLights : Scene
{
    [uniform, layout(0, 1)] protected LightSettings Settings;

    // 0 on its normal path, 1 inside the dragon. Each light leaves at a different moment.
    private static float Gathered(float n, float t)
    {
        float waits = Noise.Random(new vec3(n, 4f, 9f));
        float a = Plan.Progress(t, 0.2f + waits, 2f + waits);
        return a * a * a * (1f - Plan.Calm(t));
    }

    private vec3 Place(int which, float seconds)
    {
        float n = (float)which;
        float a = Noise.Random(new vec3(n, 1f, 5f));
        float b = Noise.Random(new vec3(n, 7f, 2f));
        float c = Noise.Random(new vec3(n, 4f, 9f));
        float gathered = Gathered(n, Plan.Clock(seconds));

        // The radius gets smaller while the angle grows: that is a spiral.
        float turn = a * 6.2831853f + seconds * (0.5f + b) + gathered * Settings.Turns;
        float far = (0.95f + 1.15f * c * c) * (1f - gathered);
        float tall = mix(-0.72f, 0.85f, fract(a * 13f + b * 7f)) + 0.1f * sin(seconds * 1.7f + a * 20f);
        vec3 center = Plan.Origin() * gathered;
        return new vec3(cos(turn) * far, tall * (1f - gathered), sin(turn) * far) + center;
    }

    [ShaderStage(Stage.Vertex)]
    public OrbPixel Vertex([gl_VertexIndex] int index, [gl_InstanceIndex] int which)
    {
        float x = index == 1 || index == 2 || index == 4 ? 1f : -1f;
        float y = index == 2 || index == 4 || index == 5 ? 1f : -1f;
        vec3 center = Place(which, Data.Time);
        vec3 v = ToCamera(center);
        vec3 side = normalize(cross(new vec3(0f, 1f, 0f), v));
        vec3 tall = cross(v, side);
        float random = Noise.Random(new vec3((float)which, 3f, 3f));

        // When it reaches the center the light goes out: the dragon keeps it.
        float gathered = Gathered((float)which, Plan.Clock(Data.Time));
        float size = Settings.Size * (0.4f + random) * (1f - smoothstep(0.92f, 1f, gathered));

        OrbPixel o;
        o.Point = center + (side * x + tall * y) * size;
        o.Screen = Data.ViewProjection * new vec4(o.Point, 1f);
        o.Side = new vec2(x, y);
        vec3 tone = random < 0.6f ? Three(Settings.One) : Three(Settings.Other);
        vec3 violet = Three(Settings.Other);
        o.Tone = mix(tone, violet, gathered) * (1f + gathered * 2f);
        o.Now = Data.ViewProjection * new vec4(center, 1f);
        vec3 previous = Place(which, Data.Time - 1f / 60f);
        o.Before = Settings.PreviousViewProjection * new vec4(previous, 1f);
        return o;
    }

    [ShaderStage(Stage.Fragment)]
    public OutputMoving Fragment(OrbPixelIn pixel)
    {
        float r = length(pixel.Side);
        if (r > 1f) { discard(); }

        OutputMoving o;
        vec3 white = new vec3(1f);
        vec3 color = mix(pixel.Tone, white, 0.45f * (1f - r)) * Settings.Shine;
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

## The dragon fills up

![The energy rises through the body and leaves the veins lit](../../assets/production/venas.jpg)

**How do you add light to a model that is already drawn?** You draw it again in the same place, and you **add** the result. This second drawing only contains the energy. The material of the dragon does not change, and you can use the same shader with any other model.

The energy has three parts.

### From bottom to top

`height` is 0 at the feet and 1 at the horns. `level` rises with time. Where the height is lower than the level, the body is already full. Right at the level there is a band of light: it is the part that is filling now.

### The veins

**How do you get a line from a noise?** The noise gives a different value at each point, almost always between 0 and 1. Look for the points where it is 0.5. Those points are together and form curved lines.

| Noise | Distance to 0.5, times 2 | 1 − distance × 9 | Vein |
| --- | --- | --- | --- |
| 0.5 | 0 | 1 | Lit |
| 0.52 | 0.04 | 0.64 | Halfway |
| 0.56 | 0.12 | -0.08 | Off |
| 0.9 | 0.8 | -6.2 | Off |

The 9 is the width: with a larger number, the line is thinner. The noise goes down slowly with time, and that is why the veins move.

### The chest

Near the central point a little more light is added. The player sees where the energy gathers, and knows where the hit will come from.

### Adding without spoiling the distance

In this scene, the alpha of the first image stores the distance to the camera. The depth of field and the reflections need it.

The `Add` mode does two calculations: it multiplies the light by the alpha and adds it, and it also adds the alpha. If you write alpha 1, the distance grows one meter. If you write 0, no light arrives. The solution is to use a very small alpha and a much larger light:

| You write | Light that is added | Change in the distance |
| --- | --- | --- |
| Light × 1, alpha 1 | Light | 1, it is spoiled |
| Light × 1, alpha 0 | 0, you cannot see it | 0 |
| Light × 1000, alpha 0.001 | Light | 0.001, you do not notice it |

Create `DragonEnergy.cs`:

```csharp title="DragonEnergy.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ProductionShaders;
public struct EnergySettings
{
    public vec4 Tint;         // ui: color default 0.5,0.28,1
    public float Shine;       // ui: 0..30 default 10
    public float Veins;        // ui: 1..12 default 4.5
    public float Height;         // ui: 0.5..3 default 1.9
}

// Adds light on top of the dragon: veins that light up from bottom to top and cool down after the impact.
public class DragonEnergy : Material
{
    [uniform, layout(0, 1)] protected EnergySettings Settings;

    [ShaderStage(Stage.Vertex)]
    public Pixel Vertex(VertexIn vertex)
    {
        return Place(vertex);
    }

    [ShaderStage(Stage.Fragment)]
    public OutputMoving Fragment(PixelIn pixel)
    {
        float t = Plan.Clock(Data.Time);
        vec3 n = normalize(pixel.Normal);
        float nv = Saturate(dot(n, ToCamera(pixel.Point)));

        // 0 at the feet and 1 at the horns. The energy fills the body from below.
        float height = (pixel.Point.Y + 0.98f) / Settings.Height;
        float level = Plan.Progress(t, 0.3f, 2.8f) * 1.15f;
        float filled = t > 3.3f ? 1f : 1f - smoothstep(level - 0.12f, level, height);
        float front = exp(-abs(height - level) * 30f) * Plan.Charge(t);

        // The noise is 0.5 on a thin line: that is where the veins are.
        float noise = Noise.Layers(pixel.Point * Settings.Veins - new vec3(0f, Data.Time * 0.4f, 0f), 3);
        float vein = Saturate(1f - abs(noise * 2f - 1f) * 9f);
        float rim = pow(1f - nv, 3f);

        // The chest is the center: the energy gathers there.
        vec3 far = pixel.Point - Plan.Origin();
        float chest = exp(-dot(far, far) * 12f);

        float charge = Plan.Charge(t);
        float hit = Plan.Hit(t);
        float heat = Plan.Heat(t);
        float strength = filled * (vein * vein + rim * 0.2f) * (charge + heat * 0.8f) + chest * charge * 0.16f + front * 0.6f + rim * hit * 2f;

        // In the impact frame the whole body has light: that leaves a silhouette.
        strength += Plan.Frame(t) * 0.2f;

        // The energy is violet, white in the impact and orange when it cools down.
        vec3 tint = Three(Settings.Tint);
        vec3 orange = new vec3(1f, 0.3f, 0.05f);
        tint = mix(tint, orange, Plan.Progress(t, 3.4f, 4.1f));
        vec3 white = new vec3(1f);
        vec3 color = mix(tint, white, Saturate(hit * 0.8f + vein * 0.15f)) * (strength * Settings.Shine);

        // The Add mode multiplies the light by the alpha, and adds the alpha to the distance that is already stored.
        // With a very small alpha the distance does not change, and the light is multiplied by 1000 so that all of it arrives.
        // The zeros leave the other images as they were.
        OutputMoving o;
        o.Light = new vec4(color * 1000f, 0.001f);
        o.Ambient = new vec4(0f);
        o.Normal = new vec4(0f);
        o.Velocity = new vec4(0f);
        return o;
    }
}
```

## A light that changes the courtyard

The dragon shines, but the floor is still the same. If a very bright object does not light what is near it, it looks pasted on top of the image.

**Do you have to change the materials of the courtyard?** No. The color of each point is already on the screen, and with the distance you can know where that point is in the world. With that, a single pass can light the whole scene.

![First the darkened scene, then the light on the stones, the light in the air and the circle](../../assets/production/luz-ataque.jpg)

The pass does four things, in this order:

1. It **darkens** the scene with `Plan.Darkness`. What already shines a lot, like the veins, is kept.
2. It **lights** each point from the chest. The light is divided by the distance multiplied by itself, and depends on which way the surface faces.
3. It **lights the air** between the camera and that point.
4. It **draws** the circle on the floor.

### Which way does the surface face?

Nobody has stored the normal in this image, but you can calculate it. Take the point, one to its right and another one above it. Both paths are on the surface, and the cross product gives the direction that comes out of it.

At the edge of an object, the point on the right may belong to another object, much farther away. That is why the code looks at both sides and keeps the shorter path.

### The light in the air

There is dust and water in the air. The light hits them and a part reaches the camera. **How much?** You have to add the light of all the points on the way. In the fog chapter you took steps to do that sum. Here the light is a single point, and for that case there is an exact calculation. It only depends on how close the view passes to the light:

| The view passes at | Light in the air |
| --- | --- |
| 0.1 | 30.9 |
| 0.5 | 5.8 |
| 2 | 1.1 |

You get a glow around the chest, with a single operation per pixel.

### The circle on the floor

![The circle grows and gets brighter with the charge](../../assets/production/circulo.jpg)

To draw a circle you need two numbers: the distance to the center and the angle. The rings depend on the distance. The marks and the rays repeat with the angle: `fract(turn * 36)` divides the turn into 36 parts.

The circle only appears on what faces up and is close to the floor. That way it follows the steps and does not paint the columns.

Create `AttackLight.cs`:

```csharp title="AttackLight.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ProductionShaders;
public struct AttackLightSettings
{
    public mat4 InverseViewProjection;
    public vec4 CameraPosition;
    public vec4 Tint;         // ui: color default 0.5,0.28,1
    public float Shine;       // ui: 0..12 default 4
    public float Haze;       // ui: 0..1 default 0.35
    public float Circle;      // ui: 0..12 default 4
}

// The light that comes from the chest of the dragon: it darkens the scene, lights the courtyard and draws the circle on the floor.
public class AttackLight : CanvasWithDepth
{
    [uniform, layout(0, 1)] protected AttackLightSettings Settings;
    [layout(0, 2)] protected sampler2D Image;

    [ShaderStage(Stage.Vertex)]
    public CanvasPixel Vertex([gl_VertexIndex] int index)
    {
        return Cover(index);
    }

    private vec3 Read(vec2 uv)
    {
        vec2 center = ToCenter(uv);
        float reach = textureLod(Image, center, 0f).W;
        return PointAt(center, reach, Settings.InverseViewProjection, Three(Settings.CameraPosition));
    }

    // Of the two sides, the shorter one: the other may belong to another object.
    private static vec3 Shorter(vec3 a, vec3 b)
    {
        return dot(a, a) < dot(b, b) ? a : b;
    }

    // The normal comes from the points that are four pixels away, in the four directions.
    private vec3 Normal(vec2 uv, vec3 point)
    {
        vec2 px = new vec2(4f / Data.Resolution.X, 0f);
        vec2 py = new vec2(0f, 4f / Data.Resolution.Y);
        vec3 across = Shorter(Read(uv + px) - point, point - Read(uv - px));
        vec3 tall = Shorter(Read(uv + py) - point, point - Read(uv - py));
        return normalize(cross(across, tall));
    }

    // The light in the air between the camera and a point. It is the exact sum of 1 / distance² along the whole path.
    private static float InTheAir(vec3 camera, vec3 look, float reach_, vec3 source)
    {
        vec3 toward = source - camera;
        float near = dot(toward, look);
        float side = sqrt(max(dot(toward, toward) - near * near, 0.0004f));
        return (atan((reach_ - near) / side) + atan(near / side)) / side;
    }

    private static float Line(float r, float radius, float across)
    {
        return 1f - smoothstep(across * 0.5f, across, abs(r - radius));
    }

    // Rings, a row of marks that turns and rays between the last two.
    private static float Pattern(vec2 p, float t)
    {
        float r = length(p);
        float turn = atan(p.Y, p.X) / 6.2831853f;
        float grows = 0.6f + 0.4f * Plan.Progress(t, 0f, 2.6f);
        r = r / grows;
        float line = Line(r, 0.85f, 0.02f) + Line(r, 1.3f, 0.03f) + Line(r, 1.36f, 0.012f) + Line(r, 2.05f, 0.035f);
        float mark = step(0.35f, fract(turn * 36f + t * 0.5f)) * step(1.42f, r) * step(r, 1.52f);
        float ray = step(0.9f, fract(turn * 12f - t * 0.12f)) * step(1.6f, r) * step(r, 2.05f);
        float triangle = abs(fract(turn * 6f - t * 0.06f) - 0.5f) * 2f;
        float tip = Line(r, mix(0.85f, 1.3f, triangle), 0.03f);
        return Saturate(line + mark + ray + tip);
    }

    private static float Saturate(float x)
    {
        return clamp(x, 0f, 1f);
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(CanvasPixelIn pixel)
    {
        vec4 scene = textureLod(Image, ToCenter(pixel.Uv), 0f);
        vec3 camera = Three(Settings.CameraPosition);
        vec3 point = PointAt(pixel.Uv, scene.W, Settings.InverseViewProjection, camera);

        vec3 v = normalize(camera - point);
        vec3 n = Normal(pixel.Uv, point);
        if (dot(n, v) < 0f) { n = n * -1f; }

        float t = Plan.Clock(Data.Time);
        float strength = Plan.Charge(t) + Plan.Hit(t) * 5f + Plan.Heat(t) * 0.25f;
        vec3 source = Plan.Origin();
        vec3 white = new vec3(1f);
        vec3 tint = Three(Settings.Tint);
        tint = mix(tint, white, Saturate(Plan.Hit(t) * 0.6f));
        vec3 orange = new vec3(1f, 0.35f, 0.08f);
        tint = mix(tint, orange, Plan.Progress(t, 3.7f, 4.8f));

        // The scene goes dark and the stone receives the new light. What already shines is kept.
        vec3 color = Three(scene);
        float bright = smoothstep(1.5f, 4f, Color.Shine(color));
        vec3 dimmed = color * (1f - Plan.Darkness(t) * (1f - bright));
        if (scene.W < 500f)
        {
            vec3 toward = source - point;
            float d2 = dot(toward, toward);
            float facing = Saturate(dot(n, toward / sqrt(d2)) * 0.75f + 0.25f);
            dimmed += (color + 0.02f) * tint * (strength * Settings.Shine * facing / (0.3f + d2));

            // The circle is only drawn on what faces up and is close to the floor.
            float floor_ = smoothstep(0.7f, 0.9f, n.Y) * step(point.Y, -0.9f);
            float circle = Pattern(new vec2(point.X, point.Z), t) * floor_ * (Plan.Charge(t) + Plan.Hit(t));
            dimmed += tint * (circle * Settings.Circle);
        }

        float air = InTheAir(camera, v * -1f, min(scene.W, 20f), source);
        float inAir = Plan.Charge(t) + Plan.Hit(t) * 1.2f + Plan.Heat(t) * 0.1f;
        dimmed += tint * (air * inAir * Settings.Haze * 0.12f);
        return new vec4(dimmed, scene.W);
    }
}
```

## See it

1. Open the scene of chapter 18. In `ColoredImage`, set `Change` and `Compare` to 0.
2. Add `ChargeLights`. In `Drawing`, set **Vertices** to 6, **Instances** to 60 and `Draws on` to **The same scene, with its depth**.
3. Move it with the `Run earlier` arrow until it is right before `Orbs`. Then select `Orbs` and remove it. The textures that used it now use `ChargeLights`.
4. Add `DragonEnergy`. In `Model`, choose `dragon.glb`. Set `Draws on` to **The same scene, with its depth** and `Blending` to **Add**. Move it until it is before `ChargeLights`.
5. Add `AttackLight` and move it until it is after `PlaceReflection`.
6. In `DepthOfField`, lower `Aperture` to 0.018. That way you can also see the floor.
7. Watch the whole charge. In `DragonEnergy`, move `Veins` and `Shine`.
8. In `AttackLight`, lower `Circle` to 0 and then `Shine`. Look at how much the courtyard changes. Go back to the previous values.

![The three passes are added and the dragon gathers the energy of the courtyard](../../assets/production/en/see-charge.mp4)

After second 3.3 the image returns to the normal light all at once. That is correct: the impact does not exist yet.

## How much it costs

| Pass | Time |
| --- | --- |
| `ChargeLights` | The same as `Orbs` |
| `DragonEnergy` | **0.1** ms |
| `AttackLight` | **0.09** ms |

`AttackLight` reads the image five times for each pixel. Even so it is cheap, because it replaces a new light in all the materials of the courtyard.

## When to use it and when not to

- **The light on the screen is good for an effect that lasts a short time.** It has no shadows. For a lamp that is always on, use the lights of chapter 4.
- **Drawing the model again** costs its triangles again. With one character it is fine. With a hundred enemies, put the energy inside their material.
- **Do not fill the screen during the charge.** If everything is already very bright, the impact has no room to grow.

## Challenges

1. Make the veins start at the chest and spread toward the feet and the horns. Which distance do you use instead of the height?
2. Change the drawing of the circle: remove the points and add a second row of marks that turns the other way.
3. Make the courtyard receive orange light from the lights that have not arrived yet. How many lights can you add before you go over 0.3 ms?

## Explain it yourself

Explain why the energy pass writes the light multiplied by 1000 and an alpha of 0.001.
