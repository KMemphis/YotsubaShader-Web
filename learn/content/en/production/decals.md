---
title: Decals
summary: A magic circle that follows the shape of the ground and impacts that burn the grass, without changing the terrain.
order: 13
---

**The problem:** a character hits the ground and you want to leave a mark. You cannot paint it in the texture of the terrain, because the texture repeats over the whole island. And if you put a flat square on top, the ground has relief: one part of the square stays in the air and another part is buried.

A **decal** is an image projected on something that is already drawn. It follows the shape of the ground, and you can add it and remove it whenever you want.

![The island without marks, with a magic circle and with burnt ground](../../assets/production/decals.jpg)

Divide the problem into four questions:

- **Where do you paint?** Inside a box.
- **Which point of the ground is in each pixel?** The distance that you already store tells you.
- **In which place of the drawing is that point?** You measure it from the center of the box.
- **What do you paint?** A light, a stain or a relief.

## A box that paints what it has inside

Place a box on the ground, so that the grass is inside. The shader of the box does not draw its walls. In each pixel that the box covers, it does this:

1. It finds the point of the scene that this pixel shows.
2. It asks if that point is inside the box.
3. If it is inside, it paints it. If it is outside, it does nothing.

![On the left, the box; on the right, the drawing that it leaves on the ground](../../assets/production/caja.jpg)

In the image on the left, the colors show the points that are inside. The rest of the box does not touch anything.

### A box without a model

A box has 6 faces. Each face is 2 triangles, and each triangle has 3 vertices: 6 × 2 × 3 = **36 vertices**.

`Corner` receives the number of the vertex and returns its place. **How?** It divides the number by 6: the result tells the face, and the remainder tells which of its vertices it is.

| Vertex | Face (`index / 6`) | Which (`index % 6`) |
| --- | --- | --- |
| 0 | 0 | 0 |
| 7 | 1 | 1 |
| 35 | 5 | 5 |

### The point that the pixel shows

**What do I need?** The position of the ground in that pixel. **And for that?** Three pieces of data: where the camera is, where the pixel looks and how far the ground is.

You already know the camera. The direction goes from the camera to the wall of the box, and passes through that pixel. The distance is the fourth number of the image, the same one that you used with the fog and with the rain:

```csharp
vec3 point = camera + normalize(pixel.Spot - camera) * m.Scene.W;
```

Try it with numbers. The camera is at `(0, 1, 0)`, the pixel looks towards `(0, -0.6, 0.8)` and the distance is 1.5:

| | X | Y | Z |
| --- | --- | --- | --- |
| Camera | 0 | 1 | 0 |
| Direction × 1.5 | 0 | -0.9 | 1.2 |
| Point | 0 | 0.1 | 1.2 |

### Inside or outside

Now measure the point from the center of the box. The box has three directions: the side, the front and up. `dot` tells how much the point advances in each one. Then divide by the size of the box.

The result goes from -1 to 1 inside the box, whatever its size is:

| Distance to the center | Size of the box | Result | What happens |
| --- | --- | --- | --- |
| 0 | 0.16 | 0 | It is at the center |
| 0.08 | 0.16 | 0.5 | It is halfway |
| 0.16 | 0.16 | 1 | It is at the wall |
| 0.24 | 0.16 | 1.5 | It is outside: it is not painted |

The point is inside if the three numbers are between -1 and 1. That is why looking at the largest of the three is enough.

Two of those numbers, the side and the front, are also the place in the drawing. You already have the coordinates that you needed.

### On a slope

If the box is straight and the ground is tilted, part of the grass comes out through the top. The drawing is cut.

![On the left, the straight box cuts the drawing; on the right, the box tilts with the ground](../../assets/production/inclinar.jpg)

**What do I need?** The box needs the same tilt as the ground. **And for that?** The normal of the ground at its center. It is stored in `HeightMap` since chapter 9, next to the height.

The vertex reads the height to put the box in its place, and reads the normal to tilt it. You only write where it goes.

### The edge

A vertical wall inside the box stretches the drawing, because many of its points fall in the same place. Compare the normal of that point with the direction of the box: if they are very different, the drawing disappears little by little.

Do the same near the top and the bottom. This way you never see a cut.

Create `Decal.cs`:

```csharp title="Decal.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ProductionShaders;

public struct DecalSettings
{
    public vec2 Place;         // ui: -1.2..1.2 default -0.34,0.5
    public float Size;       // ui: 0.02..0.6 default 0.16
    public float Depth;        // ui: 0.01..0.5 default 0.1
    public float Turn;         // ui: 0..6.3 default 0
    public float Align;      // ui: 0..1 default 1
    public int View;          // ui: 0..2 default 0
}

public struct DecalPixel
{
    [gl_Position] public vec4 Screen;
    [location(0)] public vec4 Where;    // the same place on the screen, to read the image
    [location(1)] public vec3 Spot;    // the point of the box
    [location(2)] public vec3 Center;
    [location(3)] public vec3 Up;
    [location(4)] public vec3 Front;
    [location(5)] public vec2 Own;   // the size of this box and its random number
}

public struct DecalPixelIn
{
    [location(0)] public vec4 Where;
    [location(1)] public vec3 Spot;
    [location(2)] public vec3 Center;
    [location(3)] public vec3 Up;
    [location(4)] public vec3 Front;
    [location(5)] public vec2 Own;
}

// What a decal knows about a pixel.
public struct Mark
{
    public vec4 Scene;     // the color that was already there and its distance
    public vec3 Inside;     // the place inside the box: from -1 to 1
    public vec3 Normal;     // where the ground faces
    public vec3 Side;
    public float Strength;    // 0 outside the box, 1 inside
}

// A box that paints what it has inside.
public abstract class Decal : Scene
{
    [uniform, layout(0, 1)] protected DecalSettings Settings;
    [layout(0, 2)] protected sampler2D Image;
    [layout(0, 3)] protected sampler2D HeightMap;

    // A corner of the box. There are 6 faces and each one has 2 triangles: 36 vertices.
    private static vec3 Corner(int index)
    {
        int face = index / 6;
        int e = index % 6;
        float a = e == 1 || e == 2 || e == 4 ? 1f : -1f;
        float b = e == 2 || e == 4 || e == 5 ? 1f : -1f;
        float side = face % 2 == 0 ? 1f : -1f;
        int axis = face / 2;
        if (axis == 0) { return new vec3(side, a, b); }
        if (axis == 1) { return new vec3(a, side, b); }
        return new vec3(a, b, side);
    }

    // The height of the ground and its normal, stored in chapter 9.
    private vec4 Ground(vec2 place)
    {
        vec4 data = textureLod(HeightMap, place / 3f + 0.5f, 0f);
        return new vec4(Three(data), data.W);
    }

    // Places the box on the ground and tilts it the same way.
    protected DecalPixel PlaceBox(int index, vec2 place, float size, float turn, float random)
    {
        vec4 data = Ground(place);
        vec3 straight = new vec3(0f, 1f, 0f);
        vec3 tilted = new vec3(data.Y, data.Z, data.W);
        vec3 up = normalize(mix(straight, tilted, Settings.Align));
        vec3 side = normalize(cross(up, new vec3(sin(turn), 0f, cos(turn))));
        vec3 front = cross(side, up);

        vec3 corner = Corner(index);
        vec3 center = new vec3(place.X, data.X, place.Y);
        vec3 spot = center + (side * corner.X + front * corner.Z) * size + up * (corner.Y * Settings.Depth);

        DecalPixel pixel;
        pixel.Screen = Data.ViewProjection * new vec4(spot, 1f);
        pixel.Where = pixel.Screen;
        pixel.Spot = spot;
        pixel.Center = center;
        pixel.Up = up;
        pixel.Front = front;
        pixel.Own = new vec2(size, random);
        return pixel;
    }

    // From the place on the screen to the position in the image: from 0 to 1.
    private static vec2 InTheImage(vec4 where)
    {
        vec2 p = new vec2(where.X, where.Y) / where.W;
        return new vec2(p.X, p.Y) * 0.5f + 0.5f;
    }

    // Finds the point of the scene that this pixel shows, and measures it from the center of the box.
    protected Mark Find(DecalPixelIn pixel)
    {
        vec4 scene = textureLod(Image, InTheImage(pixel.Where), 0f);
        Mark m;
        m.Scene = new vec4(Three(scene), scene.W);

        vec3 camera = Three(Data.CameraPosition);
        vec3 point = camera + normalize(pixel.Spot - camera) * m.Scene.W;
        vec3 r = point - pixel.Center;
        m.Side = cross(pixel.Up, pixel.Front);
        m.Inside = new vec3(dot(r, m.Side) / pixel.Own.X, dot(r, pixel.Up) / Settings.Depth, dot(r, pixel.Front) / pixel.Own.X);

        vec4 data = Ground(new vec2(point.X, point.Z));
        m.Normal = normalize(new vec3(data.Y, data.Z, data.W));

        vec3 far = abs(m.Inside);
        float outside = max(far.X, max(far.Y, far.Z));
        // Near the top and the bottom of the box, and on the walls, the drawing disappears little by little.
        m.Strength = outside > 1f ? 0f : smoothstep(1f, 0.6f, far.Y) * smoothstep(0.15f, 0.45f, dot(m.Normal, pixel.Up));
        return m;
    }
}
```

`Decal` is an abstract class: it finds the point and measures it, but it does not decide what to paint. Each class that inherits from it does that.

## A magic circle

The circle does not use any image. Each line comes from a distance, so it looks sharp even when the camera gets close.

**What do I need for a ring?** The distance from each point to the center. If you subtract 0.93, the result is 0 exactly on the ring. `Stroke` receives that number and returns the light:

| Distance to the center | Minus 0.93 | Light |
| --- | --- | --- |
| 0.93 | 0 | All: it is the line |
| 0.90 | -0.03 | A little: it is the light around it |
| 0.70 | -0.23 | None |

The other parts come from the same idea:

- **The star** is two triangles. One is the other one turned half a turn.
- **The signs** are in 24 cells. The angle of the point tells which cell it is in, and a random number decides its lines.
- **The charge** compares the distance with `Charge`. When you raise it, the circle appears from the center.
- **The wave** is a ring that grows with time and gives more light to everything it touches.

At the end, the color is **added** to the scene. Adding can only make it brighter, and that is why it looks like light.

Create `MagicCircle.cs`:

```csharp title="MagicCircle.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ProductionShaders;

public struct CircleSettings
{
    public vec4 Tint;         // ui: color default 0.25,0.75,1
    public float Intensity;   // ui: 0..20 default 6
    public float Charge;        // ui: 0..1 default 1
    public float Speed;      // ui: 0..3 default 0.4
}

// A magic circle projected on the ground.
public class MagicCircle : Decal
{
    [uniform, layout(0, 5)] protected CircleSettings Circle;

    [ShaderStage(Stage.Vertex)]
    public DecalPixel Vertex([gl_VertexIndex] int index)
    {
        return PlaceBox(index, Settings.Place, Settings.Size, Settings.Turn, 0f);
    }

    // A line with a very bright center and a soft light around it. It receives how far the point is.
    private static float Stroke(float far)
    {
        float d = abs(far);
        return smoothstep(0.014f, 0.004f, d) + exp(d * -38f) * 0.28f;
    }

    // Three straight lines that form a triangle.
    private static float Triangle(vec2 p)
    {
        float a = max(p.Y, max(p.X * 0.866f - p.Y * 0.5f, p.X * -0.866f - p.Y * 0.5f));
        return a - 0.27f;
    }

    // A different sign in each cell: the random number decides which lines it has.
    private static float Sign(vec2 p, float random)
    {
        float within = smoothstep(0.42f, 0.36f, abs(p.Y));
        float straight = smoothstep(0.1f, 0.03f, abs(p.X + (random - 0.5f) * 0.4f)) * within;
        float crosses = smoothstep(0.1f, 0.03f, abs(p.Y - p.X * (random > 0.5f ? 1.2f : -1.2f))) * step(abs(p.X), 0.3f);
        float cuts = smoothstep(0.1f, 0.03f, abs(p.Y - fract(random * 7f) * 0.5f + 0.1f)) * step(abs(p.X), 0.28f);
        return max(straight, fract(random * 13f) > 0.4f ? crosses : cuts);
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(DecalPixelIn pixel)
    {
        Mark m = Find(pixel);
        if (Settings.View == 1) { return new vec4(abs(m.Inside) * m.Strength, m.Scene.W); }
        if (Settings.View == 2) { return new vec4(Three(m.Scene) + 0.12f, m.Scene.W); }
        if (m.Strength <= 0f) { discard(); }

        vec2 p = new vec2(m.Inside.X, m.Inside.Z);
        float r = length(p);
        // The full turn goes from 0 to 1.
        float around = atan(p.Y, p.X) / 6.2831853f + 0.5f;
        float time = Data.Time * Circle.Speed;

        // The rings and the star of two triangles, which turns the other way.
        float drawing = Stroke(r - 0.93f) + Stroke(r - 0.86f) * 0.7f + Stroke(r - 0.58f);
        float c = cos(time * 0.5f);
        float s = sin(time * 0.5f);
        vec2 turned = new vec2(p.X * c - p.Y * s, p.X * s + p.Y * c);
        float star = Stroke(Triangle(turned)) + Stroke(Triangle(turned * -1f));
        drawing += star * smoothstep(0.585f, 0.57f, r) + Stroke(r - 0.2f) * 0.8f;

        // The signs: 24 cells between two rings.
        float cell = fract(around + time * 0.06f) * 24f;
        float random = Noise.Random(new vec3(floor(cell), 4f, 9f));
        vec2 mark = new vec2(fract(cell) - 0.5f, (r - 0.72f) / 0.2f);
        drawing += Sign(mark, random) * (0.55f + 0.45f * sin(Data.Time * 2f + random * 30f));

        // The charge draws the circle from the center, and a wave goes outwards.
        float reaches = smoothstep(Circle.Charge * 1.1f, Circle.Charge * 1.1f - 0.1f, r);
        float wave = fract(Data.Time * 0.45f);
        float pulse = smoothstep(0.12f, 0f, abs(r - wave)) * (1f - wave);
        float light = drawing * (1f + pulse * 1.5f) + (pulse * 0.12f + 0.05f) * smoothstep(0.95f, 0.8f, r);

        vec3 color = Three(Circle.Tint) * (light * reaches * m.Strength * Circle.Intensity * 0.12f);
        // The most intense part gets close to white.
        color = color + new vec3(dot(color, color) * 0.12f);
        return new vec4(Three(m.Scene) + color, m.Scene.W);
    }
}
```

## The mark of an impact

A burn does the opposite: it removes light. That is why the color is **multiplied** by a small number. Look at the difference with a grass that is 0.4:

| Operation | Calculation | Result | What it is for |
| --- | --- | --- | --- |
| Add | 0.4 + 0.5 | 0.9 | Light, magic, fire |
| Multiply | 0.4 × 0.07 | 0.03 | Burns, blood, moisture, dirt |
| Mix | `mix(0.4, 0.8, 1)` | 0.8 | Paint, signs, leaves |

![The ground before the impact, after the impact and at sunset](../../assets/production/marcas.jpg)

### A relief without changing the ground

The impact leaves a dent with cracks. But the ground is already drawn, and its light is already calculated. **How do you give it relief?**

**What do I need?** The light that the ground would have with the dent. **And for that?** To know how much it changes. Calculate the light twice, with the old normal and with the new normal, and divide:

| Place | Light before | Light now | Change |
| --- | --- | --- | --- |
| The part that faces the sun | 0.8 | 1.2 | × 1.5 |
| A place without a dent | 0.8 | 0.8 | × 1 |
| The part that faces away from the sun | 0.8 | 0.4 | × 0.5 |

Multiply the color that was already there by that change. One side of the dent gets brighter, the other gets darker, and the eye sees a relief.

The new normal comes from a height, the same as in the terrain: you look at the height in two nearby points and subtract.

### The fire of the cracks

The cracks are the ridges of a noise. That same number works twice: it lowers the height and it tells where there is fire. The fire is added at the end, because it is light.

### Many marks in a single pass

Each impact is one more box. You do not need one pass per impact: the pass draws the box several times, and `which` tells which copy it is. With that number, each copy chooses its place, its size and its turn.

In your game, that data comes from a list: every time someone hits the ground, you add a mark. When the list is full, you delete the oldest one.

Create `Scorch.cs`:

```csharp title="Scorch.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ProductionShaders;

public struct ScorchSettings
{
    public float Scatter;     // ui: 0..1 default 0.1
    public float Black;        // ui: 0..1 default 0.9
    public float Bump;        // ui: 0..2 default 1
    public float Heat;        // ui: 0..1 default 0.7
}

// The mark of an impact: burnt ground, a dent with cracks and fire inside them.
public class Scorch : Decal
{
    [uniform, layout(0, 5)] protected ScorchSettings Impact;

    // Each instance is another mark: the instance number chooses its place, its size and its turn.
    [ShaderStage(Stage.Vertex)]
    public DecalPixel Vertex([gl_VertexIndex] int index, [gl_InstanceIndex] int which)
    {
        float n = (float)which;
        float random = Noise.Random(new vec3(n, 2f, 5f));
        vec2 shift = new vec2(Noise.Random(new vec3(n, 11f, 3f)), Noise.Random(new vec3(n, 17f, 8f))) - 0.5f;
        if (which == 0) { shift = new vec2(0f, 0f); }
        vec2 place = Settings.Place + shift * (Impact.Scatter * 4f);
        float size = Settings.Size * (which == 0 ? 1f : 0.35f + random * 0.5f);
        return PlaceBox(index, place, size, Settings.Turn + random * 6f, random);
    }

    // The cracks are the ridges of a noise bent by another noise.
    private static float Crack(vec2 p, float random)
    {
        vec2 q = p * 4.2f + random * 40f;
        q = q + new vec2(Relief.Value(q * 2.3f), Relief.Value(q * 2.3f + 19f)) * 0.7f;
        float ridge = Relief.Ridge(Relief.Value(q));
        return smoothstep(0.84f, 0.97f, ridge) * smoothstep(0.85f, 0.25f, length(p));
    }

    // The height of the impact: a dent, a raised rim and the cracks.
    private static float Height(vec2 p, float random)
    {
        float r = length(p);
        float dent = -0.16f * smoothstep(0.55f, 0f, r);
        float rim = 0.05f * smoothstep(0.2f, 0f, abs(r - 0.55f));
        return dent + rim - Crack(p, random) * 0.05f;
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(DecalPixelIn pixel)
    {
        Mark m = Find(pixel);
        if (Settings.View == 1) { return new vec4(abs(m.Inside) * m.Strength, m.Scene.W); }
        if (Settings.View == 2) { return new vec4(Three(m.Scene) + 0.12f, m.Scene.W); }
        if (m.Strength <= 0f) { discard(); }

        vec2 p = new vec2(m.Inside.X, m.Inside.Z);
        float random = pixel.Own.Y;
        // A noise breaks the edge so that the stain is not a perfect circle.
        float r = length(p) + (Relief.Value(p * 5f + random * 30f) - 0.5f) * 0.35f;
        float stain = smoothstep(0.92f, 0.3f, r) * m.Strength;

        // The light with the new normal, divided by the light with the old normal: it is the change to apply.
        float e = 0.02f;
        float here = Height(p, random);
        float x = here - Height(p + new vec2(e, 0f), random);
        float z = here - Height(p + new vec2(0f, e), random);
        vec3 bump = (m.Side * x + pixel.Front * z) * (Impact.Bump / e);
        vec3 fresh = normalize(m.Normal + bump);
        vec3 l = ToLightSource();
        float before = 0.35f + max(dot(m.Normal, l), 0f);
        float now = 0.35f + max(dot(fresh, l), 0f);
        float change = mix(1f, now / before, m.Strength);

        vec3 color = Three(m.Scene) * change;
        vec3 ash = color * new vec3(0.07f, 0.06f, 0.055f);
        color = mix(color, ash, stain * Impact.Black);

        // The fire: only inside the cracks, stronger in the center, and it moves.
        float alive = 0.6f + 0.4f * sin(Data.Time * 1.7f + Relief.Value(p * 6f + Data.Time * 0.3f) * 9f);
        float heat = Crack(p, random) * m.Strength * Impact.Heat * smoothstep(0.85f, 0.1f, length(p)) * alive;
        color = color + new vec3(6f, 1.3f, 0.16f) * (heat * heat * 1.6f) + new vec3(1.2f, 0.16f, 0.02f) * (heat * 0.6f);
        return new vec4(color, m.Scene.W);
    }
}
```

## See it

1. Open the scene of chapter 12 and remove `Snowfall`. Set `Gray`, `Wetness` and `Snow` to 0, and raise `Sun` to 5 on the island and on the sea.
2. Add `MagicCircle` and move it before `Fog`.
3. In `Drawing`, write 36 in `Vertices` and choose `The previous image` in `Draws on`.
4. In `Textures`, choose the pass `StoreHeight` in `HeightMap`.
5. Set `View` to 1 to see the box. Then go back to 0.
6. Move the two numbers of `Place`: the circle travels over the island and follows its shape.
7. Lower `Charge` to 0 and raise it to 1.
8. Add `Scorch`, move it before `Fog` and repeat steps 3 and 4. Write 9 in `Instances`.
9. Move `Scatter` and `Heat`.

![The circle travels over the ground and then the marks of the impacts appear](../../assets/production/en/see-decals.mp4)

The order matters. The decals go after the ground, because they need it to be drawn. And they go before the fog, so that the fog also covers them.

## How much it costs

A decal only works on the pixels that its box covers. On the computer where this tutorial was made, drawing **200** circles at once takes about **8** milliseconds, and **360** burns take about **10**. A single one is hardly noticeable.

If a box fills the screen, it works on all the pixels. Make the box only as large as the drawing.

## When to use it and when not

| Technique | Use it | Do not use it |
| --- | --- | --- |
| Decal in a box | Marks that appear during the game, attack areas, signs | If the mark never changes: paint it in the texture |
| Decal that adds light | Magic, warnings on the ground | To darken: adding cannot do it |
| Decal with relief | Impacts, bullets, footprints | If the dent must hide things or have real depth: change the height of the terrain |
| Many copies in one pass | More than two or three equal marks | If each mark needs a different shader |

A decal paints everything that enters its box, also a character that walks over it. Make the box low, or draw the decals before the characters.

## Challenges

1. Make the marks cool down: lower `Heat` and then `Black` with the time of each one.
2. Draw an attack area with the shape of a cone. Use the angle of the point, the same as in the signs.
3. Make footprints in the snow of chapter 12: a dent with a rim, without fire, and two rows of copies that advance.

## Explain it yourself

Explain how the box knows which point of the ground is in a pixel, if the box does not touch the ground.
