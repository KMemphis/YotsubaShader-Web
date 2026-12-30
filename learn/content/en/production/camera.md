---
title: "The camera: motion, focus and glow"
summary: Lights that leave a trail, a background out of focus and highlights that spread, so the image looks recorded with a camera.
order: 16
---

**The problem:** the scene has good materials, shadows and reflections, but everything looks equally sharp. A real camera does not record like that.

A camera has a glass, a hole where the light enters and a time during which the light enters. Each of those three things changes the image:

- **The time:** if something moves while the light enters, it leaves a trail.
- **The hole:** what is far from the focus becomes blurry.
- **The glass:** a strong light spreads a little around it.

![The scene without a camera and with the three effects](../../assets/production/lente.jpg)

The three effects work the same way: they read many pixels and mix them. **What changes between them?** Where they read and how much each read weighs.

| Effect | Where it reads | What it depends on |
| --- | --- | --- |
| Trail | Along a line | The velocity |
| Focus | In a circle | The distance |
| Glow | In a large area | The light |

## Something that moves

To see a trail you need movement. You are going to draw 60 small lights that turn around the dragon. Each copy is a square that faces the camera, and the shader cuts a circle out of it.

The position of a light comes from a formula that receives the time. That solves the hard part.

**What do I need for the trail?** To know how much each light has moved on the screen. **And for that?** Two positions: the one now and the one a frame before. **And for that?** To call the same formula twice: with `Time` and with `Time - 1/60`. Each position uses the camera of its moment.

| Moment | Position on the screen |
| --- | --- |
| One frame before | 0.300 |
| Now | 0.326 |
| Velocity | 0.026 |

The velocity is stored in a new image, the fourth of the scene. The fourth number is 1 where there is a light.

With an object that does not come from a formula, you do the same with its matrix: you keep the matrix of the previous frame and calculate the two positions.

Create `Orbs.cs`:

```csharp title="Orbs.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ProductionShaders;

// The three images of the wet courtyard and a fourth one: how much each thing moves in a frame.
public struct OutputMoving
{
    [location(0)] public vec4 Light;          // the color and the distance to the camera
    [location(1)] public vec4 Ambient;     // the ambient light and the roughness
    [location(2)] public vec4 Normal;       // the normal; 0 where there is no wet floor
    [location(3)] public vec4 Velocity;    // the movement on the screen; the fourth number is 1 if there is any
}

public struct OrbSettings
{
    public mat4 PreviousViewProjection;
    public vec4 One;           // ui: color default 1,0.5,0.16
    public vec4 Other;          // ui: color default 0.5,0.28,1
    public float Glow;       // ui: 0..60 default 9
    public float Size;       // ui: 0.005..0.2 default 0.024
    public float Speed;      // ui: 0..8 default 3
}

public struct OrbPixel
{
    [gl_Position] public vec4 Screen;
    [location(0)] public vec3 Point;
    [location(1)] public vec2 Side;
    [location(2)] public vec3 Tone;
    [location(3)] public vec4 Now;
    [location(4)] public vec4 Before;
}

public struct OrbPixelIn
{
    [location(0)] public vec3 Point;
    [location(1)] public vec2 Side;
    [location(2)] public vec3 Tone;
    [location(3)] public vec4 Now;
    [location(4)] public vec4 Before;
}

// Small lights that turn around the statue. Each copy is a light.
public class Orbs : Scene
{
    [uniform, layout(0, 1)] protected OrbSettings Settings;

    // Where a light is at a moment. With two moments you know how much it has moved.
    private vec3 Place(int which, float t)
    {
        float n = (float)which;
        float a = Noise.Random(new vec3(n, 1f, 5f));
        float b = Noise.Random(new vec3(n, 7f, 2f));
        float c = Noise.Random(new vec3(n, 4f, 9f));
        float turn = a * 6.2831853f + t * Settings.Speed * (0.5f + b);
        float far = 0.95f + 1.15f * c * c;
        float tall = mix(-0.72f, 0.85f, fract(a * 13f + b * 7f)) + 0.1f * sin(t * 1.7f + a * 20f);
        return new vec3(cos(turn) * far, tall, sin(turn) * far);
    }

    [ShaderStage(Stage.Vertex)]
    public OrbPixel Vertex([gl_VertexIndex] int index, [gl_InstanceIndex] int which)
    {
        // Two triangles that always face the camera.
        float x = index == 1 || index == 2 || index == 4 ? 1f : -1f;
        float y = index == 2 || index == 4 || index == 5 ? 1f : -1f;
        vec3 center = Place(which, Data.Time);
        vec3 v = ToCamera(center);
        vec3 side = normalize(cross(new vec3(0f, 1f, 0f), v));
        vec3 tall = cross(v, side);
        float random = Noise.Random(new vec3((float)which, 3f, 3f));

        OrbPixel o;
        o.Point = center + (side * x + tall * y) * (Settings.Size * (0.4f + random));
        o.Screen = Data.ViewProjection * new vec4(o.Point, 1f);
        o.Side = new vec2(x, y);
        o.Tone = random < 0.6f ? Three(Settings.One) : Three(Settings.Other);
        // The center now and the center one frame before, seen with the camera of each moment.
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
        vec3 color = mix(pixel.Tone, white, 0.45f * (1f - r)) * Settings.Glow;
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

## The trail

### The movement of the camera

The courtyard is still and nobody has written its velocity. But if the camera turns, the courtyard also moves in the image. **How do you calculate it?** With what you already have:

1. The stored distance gives you the point of the world.
2. `ViewProjection` tells where that point is seen now.
3. `PreviousViewProjection` tells where it was seen one frame before.
4. The subtraction is the velocity.

`PreviousViewProjection` is the matrix of the camera in the previous frame. The Shader Viewer gives it by itself. You need version **1.4.2** or higher of the Yotsuba Shader Hub.

### The open time

The shutter is the part of the camera that lets the light in. `Shutter` tells which part of the frame is open. A light that moves 10 pixels per frame leaves this trail:

| `Shutter` | Length of the trail |
| --- | --- |
| 0.5 | 5 pixels |
| 1 | 10 pixels |
| 2 | 20 pixels |

Films usually use 0.5. A value higher than 1 does not exist in a camera, but you can use it to exaggerate a hit.

![Short shutter, long shutter and the camera turning](../../assets/production/estela.jpg)

### The trail leaves the object

Here a difficulty appears. Think of a pixel of the wall, still, next to a light that passes by. Its velocity is 0. If it only looks at its own velocity, it reads nothing, and the trail is cut at the edge of the light.

**What does that pixel need to know?** If there is something fast nearby. That is why there are two passes:

1. `NearbyMotion` looks for the largest velocity of the area. It is drawn at an eighth of the size: each pixel sums up a square.
2. `Trail` reads 16 pixels along that velocity.

### How much each read weighs

Each read is at some distance from your pixel. Ask who is in front:

| What you read is | It counts if |
| --- | --- |
| In front of you | Its movement reaches your pixel |
| Behind you | Your movement is long enough to let it be seen |

If 4 reads of 16 count, the light covered your pixel during a quarter of the time. The result is 4 parts of light and 12 parts of what was already there. That is why a fast trail is more transparent than a slow one.

Create `Trail.cs`:

```csharp title="Trail.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ProductionShaders;

public struct TrailSettings
{
    public mat4 ViewProjection;
    public mat4 InverseViewProjection;
    public mat4 PreviousViewProjection;
    public vec4 CameraPosition;
    public float Shutter;    // ui: 0..2 default 1
    public float Limit;         // ui: 0.005..0.2 default 0.08
    public int Samples;       // ui: 1..32 default 16
    public int View;          // ui: 0..1 default 0
}

// What the passes that work with movement share.
public abstract class CanvasWithMotion : CanvasWithDepth
{
    [uniform, layout(0, 1)] protected TrailSettings Settings;
    [layout(0, 2)] protected sampler2D Image;
    [layout(0, 3)] protected sampler2D Velocities;

    // From screen units to positions in the image, while the shutter is open.
    protected vec2 InSteps(vec2 v)
    {
        vec2 stride = InTheImage(new vec4(v.X, v.Y, 0f, 1f)) - InTheImage(new vec4(0f, 0f, 0f, 1f));
        return stride * Settings.Shutter;
    }

    // How much the thing that you see in that place has moved in the image.
    protected vec2 Motion(vec2 uv, float reach)
    {
        vec4 own = textureLod(Velocities, uv, 0f);
        vec2 v = new vec2(own.X, own.Y);
        if (own.W < 0.5f)
        {
            // What is still only moves because the camera moves.
            vec3 point = PointAt(uv, reach, Settings.InverseViewProjection, Three(Settings.CameraPosition));
            vec4 now = Settings.ViewProjection * new vec4(point, 1f);
            vec4 before = Settings.PreviousViewProjection * new vec4(point, 1f);
            v = new vec2(now.X, now.Y) / now.W - new vec2(before.X, before.Y) / before.W;
        }
        return InSteps(v);
    }

    // The length of a movement, measured in heights of the image. This way it is the same across and up.
    protected float Extent(vec2 stride)
    {
        return length(new vec2(stride.X * Data.Resolution.X / Data.Resolution.Y, stride.Y));
    }
}

// Looks for the largest movement nearby. It is drawn very small: one pixel sums up a square.
public class NearbyMotion : CanvasWithMotion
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
        vec2 largest = new vec2(0f);
        float longest = 0f;
        // The camera moves the image in a similar way across the whole area: nine places are enough.
        for (int i = 0; i < 9; i++)
        {
            vec2 q = new vec2((float)(i % 3), (float)(i / 3)) - 1f;
            vec2 uv = clamp(pixel.Uv + InUv(q * Settings.Limit), new vec2(0f), new vec2(1f));
            vec4 data = textureLod(Image, uv, 0f);
            vec2 v = Motion(uv, data.W);
            float amount = Extent(v);
            if (amount > longest) { longest = amount; largest = v; }
        }
        // A small object fits between two of those places: objects are searched more closely.
        for (int i = 0; i < 144; i++)
        {
            vec2 q = (new vec2((float)(i % 12), (float)(i / 12)) + 0.5f) / 6f - 1f;
            vec2 uv = clamp(pixel.Uv + InUv(q * Settings.Limit), new vec2(0f), new vec2(1f));
            vec4 own = textureLod(Velocities, uv, 0f);
            if (own.W > 0.5f)
            {
                vec2 v = InSteps(new vec2(own.X, own.Y));
                float amount = Extent(v);
                if (amount > longest) { longest = amount; largest = v; }
            }
        }
        // A huge movement is cut: otherwise the samples would be too far apart.
        largest = largest * (min(longest, Settings.Limit) / max(longest, 0.00001f));
        return new vec4(largest.X, largest.Y, 0f, 1f);
    }
}

// Spreads each thing along the path that it covered while the shutter was open.
public class Trail : CanvasWithMotion
{
    [layout(0, 5)] protected sampler2D Nearby;

    [ShaderStage(Stage.Vertex)]
    public CanvasPixel Vertex([gl_VertexIndex] int index)
    {
        return Cover(index);
    }

    // 1 if a movement of that length reaches that distance.
    private float Reaches(float longest, float far)
    {
        return clamp((longest * 0.5f - far) * Data.Resolution.Y + 1f, 0f, 1f);
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(CanvasPixelIn pixel)
    {
        vec4 scene = textureLod(Image, ToCenter(pixel.Uv), 0f);
        vec4 nearby = textureLod(Nearby, pixel.Uv, 0f);
        vec2 path = new vec2(nearby.X, nearby.Y);
        float longest = Extent(path);
        if (Settings.View == 1) { return new vec4(new vec3(abs(path.X), abs(path.Y), 0f) * 20f, scene.W); }
        if (longest * Data.Resolution.Y < 1f) { return new vec4(Three(scene), scene.W); }

        float mine = Extent(Motion(pixel.Uv, scene.W));
        float start = (InTheSquare(pixel.Uv) + 0.5f) / 16f;
        vec3 sum = new vec3(0f);
        float weights = 0f;
        float nearest = scene.W;
        for (int i = 0; i < Settings.Samples; i++)
        {
            float t = ((float)i + start) / (float)Settings.Samples - 0.5f;
            vec2 uv = ToCenter(pixel.Uv + path * t);
            vec4 data = textureLod(Image, uv, 0f);
            float far = abs(t) * longest;

            // What is in front covers me if its movement reaches here. What is behind is visible if I move away.
            float inFront = clamp(1f + (scene.W - data.W) / (scene.W * 0.05f), 0f, 1f);
            float theirs = Extent(Motion(uv, data.W));
            float weight = mix(Reaches(mine, far), Reaches(theirs, far), inFront);
            sum += Three(data) * weight;
            weights += weight;
            if (weight > 0.5f) { nearest = min(nearest, data.W); }
        }
        // During the time when nobody filled this pixel, you see what was already there. The trail keeps the distance of its object.
        float howMany = (float)Settings.Samples;
        return new vec4(sum / howMany + Three(scene) * (1f - weights / howMany), nearest);
    }
}
```

## The focus

A glass can only focus at one distance. A point at another distance does not reach the image as a point: it arrives as a circle. The farther from the focus, the larger the circle.

**How large is it?** `Aperture * |distance - Focus| / distance`. With `Focus` at 4.6, `Aperture` at 0.05 and an image 768 pixels high:

| Distance | Calculation | Radius |
| --- | --- | --- |
| 3.7 | 0.05 × 0.9 / 3.7 = 0.012 | 9 pixels |
| 4.6 | 0 | Sharp |
| 6 | 0.05 × 1.4 / 6 = 0.012 | 9 pixels |
| 20 | 0.05 × 15.4 / 20 = 0.039 | 17 pixels, the maximum |

`Limit` sets that maximum. Without it, an object right next to the camera would need a huge circle and the reads would be too far apart.

![The focus near, the focus on the dragon and the size of the circle](../../assets/production/foco.jpg)

In the third image, blue is in front of the focus, orange is behind and black is sharp.

### Spread the reads

You have to fill a circle with 48 points, without gaps or groups. **How?** With a spiral: each point turns 137.5 degrees from the one before. With that angle, the points never line up.

The distance to the center is `sqrt(i / 48)`. The root is needed because the outer rings are larger and need more points.

### Who enters your pixel

A read counts if its circle reaches you. It is the same question as in the trail, with a circle instead of a line.

There is a special case. The dragon is sharp and the sky behind it is blurry. The circle of the sky reaches the dragon, but the dragon covers it. That is why, for what is behind, you use the smaller circle of the two.

### Two passes to reach 768 reads

With 48 reads, a small strong light looks dotted. With 768 it would look good, but it costs too much. **How do you get both things?** You already did it in SSAO: the 16 pixels of each square read different places and the next pass joins them. 16 × 48 is 768.

`DepthOfField` writes a second image with two numbers: how blurry the pixel is and how much something in front covers it. `JoinFocus` uses them so it does not mix what is sharp with what is blurry.

Create `DepthOfField.cs`:

```csharp title="DepthOfField.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ProductionShaders;

public struct FocusSettings
{
    public float Focus;         // ui: 0.2..20 default 4.6
    public float Aperture;     // ui: 0..0.2 default 0.05
    public float Limit;         // ui: 0.002..0.08 default 0.022
    public int Samples;       // ui: 4..128 default 48
    public int View;          // ui: 0..1 default 0
}

// The out-of-focus image and two numbers that the next pass needs.
public struct OutputFocus
{
    [location(0)] public vec4 Light;      // the color and the distance to the camera
    [location(1)] public vec4 Blurry;  // how much blur mine has and how much what is in front covers me
}

// What is far from the focus is spread over a circle, as in a real camera.
public class DepthOfField : CanvasWithDepth
{
    [uniform, layout(0, 1)] protected FocusSettings Settings;
    [layout(0, 2)] protected sampler2D Image;

    [ShaderStage(Stage.Vertex)]
    public CanvasPixel Vertex([gl_VertexIndex] int index)
    {
        return Cover(index);
    }

    // The radius of the circle for a distance, measured in heights of the image.
    private float Circle(float reach)
    {
        return min(Settings.Aperture * abs(reach - Settings.Focus) / max(reach, 0.05f), Settings.Limit);
    }

    [ShaderStage(Stage.Fragment)]
    public OutputFocus Fragment(CanvasPixelIn pixel)
    {
        OutputFocus o;
        vec4 scene = textureLod(Image, ToCenter(pixel.Uv), 0f);
        float mine = Circle(scene.W);
        if (Settings.View == 1)
        {
            // Blue: in front of the focus. Orange: behind. Black: sharp.
            vec3 tone = scene.W < Settings.Focus ? new vec3(0.1f, 0.35f, 1f) : new vec3(1f, 0.45f, 0.08f);
            o.Light = new vec4(tone * (mine / Settings.Limit), scene.W);
            o.Blurry = new vec4(0f);
            return o;
        }

        // The 16 pixels of each square look at different places. The next pass joins them.
        float square = InTheSquare(pixel.Uv);
        float edge = 1f / Data.Resolution.Y;
        vec3 sum = Three(scene);
        float weights = 1f;
        float covered = 0f;
        for (int i = 0; i < Settings.Samples; i++)
        {
            float r = sqrt(((float)i + (square + 0.5f) / 16f) / (float)Settings.Samples) * Settings.Limit;
            float a = (float)i * 2.39996f + square * 2.7f;
            vec4 data = textureLod(Image, ToCenter(pixel.Uv + InUv(new vec2(cos(a), sin(a)) * (r * 2f))), 0f);

            // What is behind cannot invade what is sharp: its circle stays as large as mine.
            float theirs = Circle(data.W);
            if (data.W > scene.W * 1.02f) { theirs = min(theirs, mine); }
            float weight = clamp((theirs - r) / edge + 0.5f, 0f, 1f);
            sum += Three(data) * weight;
            weights += weight;
            if (data.W < scene.W * 0.98f) { covered += weight; }
        }
        o.Light = new vec4(sum / weights, scene.W);
        o.Blurry = new vec4(mine * Data.Resolution.Y, covered / weights, 0f, 1f);
        return o;
    }
}

// Joins the 16 pixels of each square, only where the image is out of focus.
public class JoinFocus : Canvas
{
    [layout(0, 2)] protected sampler2D Image;
    [layout(0, 3)] protected sampler2D Blurry;

    [ShaderStage(Stage.Vertex)]
    public CanvasPixel Vertex([gl_VertexIndex] int index)
    {
        return Cover(index);
    }

    // One of the 16 pixels of the square around this one.
    private vec2 Neighbor(vec2 uv, int i)
    {
        vec2 q = new vec2((float)(i % 4), (float)(i / 4)) - 2f;
        return uv + InUv(q * 2f / Data.Resolution.Y);
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(CanvasPixelIn pixel)
    {
        vec4 here = textureLod(Image, pixel.Uv, 0f);
        vec4 mine = textureLod(Blurry, pixel.Uv, 0f);

        // How much what is in front covers, looking at the whole square: a single pixel may not have seen it.
        float covered = 0f;
        for (int i = 0; i < 16; i++)
        {
            vec4 other = textureLod(Blurry, Neighbor(pixel.Uv, i), 0f);
            covered += other.Y / 16f;
        }
        covered = clamp(covered * 8f, 0f, 1f);
        float amount = max(clamp(mine.X - 0.5f, 0f, 1f), covered);
        if (amount <= 0f) { return new vec4(Three(here), here.W); }

        vec3 sum = new vec3(0f);
        float weights = 0.0001f;
        for (int i = 0; i < 16; i++)
        {
            // A sharp neighbor is not mixed with what is blurry, except where something in front covers both.
            vec2 uv = Neighbor(pixel.Uv, i);
            vec4 other = textureLod(Image, uv, 0f);
            vec4 theirs = textureLod(Blurry, uv, 0f);
            float weight = clamp(theirs.X + covered, 0f, 1f);
            sum += Three(other) * weight;
            weights += weight;
        }
        vec3 joined = sum / weights;
        return new vec4(mix(Three(here), joined, amount), here.W);
    }
}
```

## The glow

The glass of a camera is not perfect. A small part of the light is deflected and falls around. It happens with all the light, but you only notice it next to what is very bright.

**What do I need?** To mix each pixel with a large area around it. **How many reads is that?** An area of 64 × 64 is 4096 reads per pixel. It is too much.

**How do you do it with a few?** Reduce the image. In a small image, one pixel already contains the mix of many:

| Copy | One pixel contains | Pixels that are drawn |
| --- | --- | --- |
| Half | 2 × 2 | 25 % |
| Quarter | 4 × 4 | 6 % |
| Eighth | 8 × 8 | 1.6 % |
| Sixteenth | 16 × 16 | 0.4 % |

The four copies together are a third of the image. All of them use the same shader, `ReduceLight`: each one reduces the one before.

`ReduceLight` reads 13 places and not only 4. With 4, a light of one pixel would change its brightness as it moves and the glow would flicker.

### Add the copies

`AddLight` reads the four copies and mixes them. `Width` decides which one weighs more:

![Width at 0, at 0.4 and at 1](../../assets/production/ancho.jpg)

Then it mixes the result with the scene: `mix(scene, light, 0.12)`. 88 % is the sharp image and 12 % is the deflected light.

### Without a brightness limit

Many tutorials choose a limit: what is brighter than 1 glows and the rest does not. The problem is that an object that goes from 0.9 to 1.1 starts to glow suddenly.

Here you do not need a limit. Look at what happens to a pixel that is next to another one:

| The neighbor | Light that arrives with 12 %, at most | How it looks |
| --- | --- | --- |
| Stone, 0.2 | 0.02 | You do not notice it |
| Sky, 1 | 0.12 | A little |
| Light, 9 | 1.08 | It glows |

The light has its real brightness, 9, and that is enough. That is why it is important that the images store numbers higher than 1 until the end.

![Without glow, with glow and the deflected light alone](../../assets/production/resplandor.jpg)

Create `Glow.cs`:

```csharp title="Glow.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ProductionShaders;

public struct ReduceSettings
{
    public float Limit;         // ui: 1..200 default 60
}

// Stores the image at half the size, without losing any small light.
public class ReduceLight : Canvas
{
    [uniform, layout(0, 1)] protected ReduceSettings Settings;
    [layout(0, 2)] protected sampler2D Image;

    [ShaderStage(Stage.Vertex)]
    public CanvasPixel Vertex([gl_VertexIndex] int index)
    {
        return Cover(index);
    }

    private vec3 Read(vec2 uv)
    {
        return min(Three(textureLod(Image, uv, 0f)), new vec3(Settings.Limit));
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(CanvasPixelIn pixel)
    {
        vec2 px = new vec2(0.5f) / Data.Resolution;
        vec3 sum = new vec3(0f);
        // Nine reads in a square: the center counts more than the corners.
        for (int i = 0; i < 9; i++)
        {
            vec2 q = new vec2((float)(i % 3), (float)(i / 3)) - 1f;
            float weight = (2f - abs(q.X)) * (2f - abs(q.Y)) / 32f;
            sum += Read(pixel.Uv + q * 2f * px) * weight;
        }
        // And four closer ones, which are the other half of the total.
        for (int i = 0; i < 4; i++)
        {
            vec2 q = new vec2((float)(i % 2), (float)(i / 2)) * 2f - 1f;
            sum += Read(pixel.Uv + q * px) * 0.125f;
        }
        return new vec4(sum, 1f);
    }
}

public struct AddSettings
{
    public float Amount;     // ui: 0..1 default 0.12
    public float Width;        // ui: 0..1 default 0.6
    public int View;          // ui: 0..1 default 0
}

// Mixes the scene with its four small copies, each one blurrier than the one before.
public class AddLight : Canvas
{
    [uniform, layout(0, 1)] protected AddSettings Settings;
    [layout(0, 2)] protected sampler2D Image;
    [layout(0, 3)] protected sampler2D Half;
    [layout(0, 4)] protected sampler2D Quarter;
    [layout(0, 5)] protected sampler2D Eighth;
    [layout(0, 6)] protected sampler2D Sixteenth;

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
        vec2 px = new vec2(1f) / Data.Resolution;
        vec3 a = new vec3(0f);
        vec3 b = new vec3(0f);
        vec3 c = new vec3(0f);
        vec3 d = new vec3(0f);
        for (int i = 0; i < 9; i++)
        {
            // The same nine reads, separated according to the size of each copy.
            vec2 q = new vec2((float)(i % 3), (float)(i / 3)) - 1f;
            float weight = (2f - abs(q.X)) * (2f - abs(q.Y)) / 16f;
            a += Three(textureLod(Half, pixel.Uv + q * 2f * px, 0f)) * weight;
            b += Three(textureLod(Quarter, pixel.Uv + q * 4f * px, 0f)) * weight;
            c += Three(textureLod(Eighth, pixel.Uv + q * 8f * px, 0f)) * weight;
            d += Three(textureLod(Sixteenth, pixel.Uv + q * 16f * px, 0f)) * weight;
        }
        // With Width at 0 the sharpest copy rules; at 1, the blurriest one.
        float w = Settings.Width;
        float n = 1f - w;
        float t = n * n * n + n * n * w + n * w * w + w * w * w;
        vec3 light = (a * (n * n * n) + b * (n * n * w) + c * (n * w * w) + d * (w * w * w)) / t;
        if (Settings.View == 1) { return new vec4(light * Settings.Amount, scene.W); }
        vec3 joined = mix(Three(scene), light, Settings.Amount);
        return new vec4(joined, scene.W);
    }
}
```

## The order

The three effects go after the reflections and before `FinalImage`:

1. **The trail** first, because it happens in the scene.
2. **The focus** next. A trail that is far from the focus also becomes blurry.
3. **The glow** at the end. A light that is out of focus also glows.

`FinalImage` is always the last one: it turns the large numbers into colors of the screen. If you put it before, a light of 9 becomes 1, and it can no longer glow.

## See it

1. Open the scene of the previous chapter. In the environment menu, lower `Light` to 0.4. In `Statue` and in `WetCourtyard`, lower `Sun` to 0.35.
2. Add `Orbs` and move it with the `Run earlier` arrow until it is after `WetCourtyard`. Write 6 in `Vertices` and 60 in `Instances`, and choose `The same scene, with its depth` in `Draws on`.
3. The passes that read the image of `WetCourtyard` now read those of `Orbs`: `Occlusion`, `ApplyOcclusion`, `ScreenReflection` and `PlaceReflection`. This way the lights are reflected in the water.
4. The new passes go right before `FinalImage`: use the same arrow. Add `NearbyMotion`. Choose `Orbs, output 4` in `Velocities` and `Eighth` in `Resolution`. You will see the image almost black: those are the velocities.
5. Add `Trail`. Choose `PlaceReflection` in `Image`, `Orbs, output 4` in `Velocities` and `NearbyMotion` in `Nearby`.
6. Add `DepthOfField` and `JoinFocus`. In the second one, choose `DepthOfField, output 2` in `Blurry`.
7. Add `ReduceLight` four times. In `Resolution`, choose `Half`, `Quarter`, `Eighth` and `Sixteenth`.
8. Add `AddLight`. Choose `JoinFocus` in `Image` and the four copies, from the largest to the smallest.
9. In `Trail`, move `Shutter`. Then turn the camera fast: the whole courtyard leaves a trail.
10. In `DepthOfField`, set `View` to 1 and move `Focus`. Black is what stays sharp.
11. Set `View` back to 0 and move `Focus` again.
12. In `AddLight`, move `Amount` and `Width`.

![The lights leave a trail, the focus changes and the light spreads](../../assets/production/en/see-camera.mp4)

## How much it costs

On the machine where this tutorial was made, with a window of 1376 × 768:

| Pass | Time |
| --- | --- |
| `NearbyMotion` | less than **0.45** ms |
| `Trail`, 16 reads | **0.10** ms |
| `DepthOfField`, 48 reads | **0.31** ms |
| `JoinFocus` | **0.13** ms |
| `ReduceLight`, all four | **0.10** ms |
| `AddLight` | **0.10** ms |

The glow is cheap and improves almost any image. The focus is the most expensive of the three: on a modest machine, lower `Samples` to 24.

## When to use it and when not

| Effect | Use it | Do not use it |
| --- | --- | --- |
| Trail | Hits, runs, fast turns | If the player has to aim while turning |
| Focus | Dialogues, menus, recorded scenes | During combat: the player needs to see the background |
| Glow | Almost always, in a small amount | In a large amount: the image loses contrast |

Give the player an option to turn off the trail and the focus. They make some people dizzy.

## Challenges

1. Make the focus follow the dragon: read the distance at the center of the image and use it as `Focus`.
2. Change the shape of the blur: instead of a circle, spread the reads in a hexagon.
3. Make `Shutter` go up to 2 during a hit and come back to 0.5 little by little.

## Explain it

Explain why the glow does not need a brightness limit if the image stores numbers higher than 1.
