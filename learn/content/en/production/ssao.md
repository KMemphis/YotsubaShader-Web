---
title: "SSAO: the light that does not reach the corners"
summary: Darken the corners, the cracks and the place where two objects touch, using only the image that you already have.
order: 14
---

**The problem:** you put a statue in a stone courtyard and it seems to float. It has good color and good light, but nothing says that it touches the ground.

One thing is missing. In a corner, the stone covers part of the sky. Less light arrives, and that is why the corner is darker. In your scene, all the places receive the same ambient light.

![The courtyard without occlusion, with occlusion and the occlusion alone](../../assets/production/ssao.jpg)

This is called **ambient occlusion**. **SSAO** means screen space ambient occlusion: it is calculated with the image, without looking at the models again.

Divide the problem into four questions:

- **What is near each point?** The distance that the scene stores tells you.
- **How much sky does it have left?** You try several directions and count the free ones.
- **How do you remove the grain?** You mix the neighbor pixels.
- **From which light do you subtract it?** Only from the ambient light.

## A scene that stores two images

**What do I need?** To remove ambient light and leave the sunlight the same. **And for that?** To have the two separate. If you only store the sum, you no longer know how much of it was each one.

That is why the scene writes two images at once:

| Image | The first three numbers | The fourth number |
| --- | --- | --- |
| `Light` | The full light | The distance to the camera |
| `Ambient` | Only the ambient light | The roughness |

You do not need the roughness today. You will use it in the next chapter, with the reflections.

### A courtyard without models

In the decals chapter you drew a box with 36 vertices. A stone courtyard is many boxes. The pass draws **90** copies, and `Choose` decides what each one is:

| Copy | What it is |
| --- | --- |
| 0 | The floor |
| 1 and 2 | The two steps of the statue |
| 3 to 34 | Eight columns of four pieces |
| 35 to 64 | The back wall |
| 65 to 89 | Loose stones |

`CourtyardStone` inherits from `Ground`, so it already knows how to read the rock without repetition. It is abstract: it has the shape and the material. `Courtyard` inherits from it and draws it. `Statue` inherits from `Material`, and works for any model. `Courtyard` and `Statue` write the same two images.

Create `Courtyard.cs`:

```csharp title="Courtyard.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ProductionShaders;

// Two images at once: the full light and, separately, the light that comes from everywhere.
public struct OutputScene
{
    [location(0)] public vec4 Light;         // the color and the distance to the camera
    [location(1)] public vec4 Ambient;    // the ambient light and the roughness
}

public struct CourtyardSettings
{
    public float Sun;          // ui: 0..10 default 0.6
    public float Tone;         // ui: 0..1 default 0.75
}

public struct StonePixel
{
    [gl_Position] public vec4 Screen;
    [location(0)] public vec3 Point;
    [location(1)] public vec3 Normal;
    [location(2)] public vec2 Uv;
    [location(3)] public float Tiles;
}

public struct StonePixelIn
{
    [location(0)] public vec3 Point;
    [location(1)] public vec3 Normal;
    [location(2)] public vec2 Uv;
    [location(3)] public float Tiles;
}

// A stone block: where it is, how big it is and how much it turns.
public struct Block
{
    public vec3 Center;
    public vec3 Size;
    public float Turn;
}

// Splits the light of the surroundings between the reflection and the color of the surface.
public static class Surroundings
{
    // What part of the light that arrives from one side comes out as a reflection.
    public static vec3 Share(vec3 f0, float nv, float roughness)
    {
        float edge = Pbr.Edge(nv, roughness);
        float whole = Pbr.OneBounce(nv, roughness);
        return f0 * max(whole - edge, 0f) + edge;
    }

    public static vec3 Split(Surface s, float nv, vec3 reflection, vec3 soft)
    {
        vec3 f0 = mix(new vec3(0.04f), s.Color, s.Metal);
        vec3 part = Share(f0, nv, s.Roughness);
        return reflection * part + soft * s.Color * (new vec3(1f) - part) * (1f - s.Metal);
    }
}

// The sky, in the two images. It is so far away that nothing covers it.
public class CourtyardSky : Canvas
{
    [uniform, layout(0, 1)] protected SkyData Camera;
    [layout(0, 2)] protected samplerCube Sky;

    [ShaderStage(Stage.Vertex)]
    public CanvasPixel Vertex([gl_VertexIndex] int index)
    {
        return Cover(index);
    }

    [ShaderStage(Stage.Fragment)]
    public OutputScene Fragment(CanvasPixelIn pixel)
    {
        vec4 far = Camera.InverseViewProjection * new vec4(pixel.Clip.X, pixel.Clip.Y, 1f, 1f);
        vec3 d = normalize(Three(far) / far.W - Three(Camera.CameraPosition));
        OutputScene o;
        o.Light = new vec4(Three(textureLod(Sky, d, Camera.Sharpness)), 1000f);
        o.Ambient = new vec4(0f, 0f, 0f, 1f);
        return o;
    }
}

// A stone courtyard without any model: each copy of a box is a block.
public abstract class CourtyardStone : Ground
{
    [layout(0, 6)] protected samplerCube Reflections;
    [layout(0, 7)] protected samplerCube Irradiance;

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

    private static vec3 Faces(int index)
    {
        int face = index / 6;
        float side = face % 2 == 0 ? 1f : -1f;
        int axis = face / 2;
        return new vec3(axis == 0 ? side : 0f, axis == 1 ? side : 0f, axis == 2 ? side : 0f);
    }

    // The number of the copy decides which block it is.
    private static Block Choose(int which)
    {
        Block b;
        b.Turn = 0f;
        b.Center = new vec3(0f, -1.55f, 0f);
        b.Size = new vec3(9f, 0.25f, 9f);
        // The base of the statue: two steps.
        if (which == 1) { b.Center = new vec3(0f, -1.22f, 0f); b.Size = new vec3(1.75f, 0.08f, 1.75f); }
        if (which == 2) { b.Center = new vec3(0f, -1.06f, 0f); b.Size = new vec3(1.4f, 0.08f, 1.4f); }

        // Eight columns of four pieces, in two rows.
        if (which > 2 && which < 35)
        {
            int n = (which - 3) / 4;
            int piece = (which - 3) % 4;
            float x = n < 4 ? -2.5f : 2.5f;
            float z = (float)(n % 4) * 1.7f - 3.4f;
            float tall = Noise.Random(new vec3((float)n, 3f, 7f));
            // Two columns are broken.
            float tallness = n == 3 ? 0.55f : (n == 6 ? 1f : 1.75f);
            b.Center = new vec3(x, -1.2f, z);
            b.Size = new vec3(0.42f, 0.1f, 0.42f);
            if (piece == 1) { b.Center = new vec3(x, -1.02f, z); b.Size = new vec3(0.34f, 0.08f, 0.34f); }
            if (piece == 2) { b.Center = new vec3(x, tallness - 0.94f, z); b.Size = new vec3(0.24f, tallness, 0.24f); b.Turn = (tall - 0.5f) * 0.12f; }
            if (piece == 3) { b.Center = new vec3(x, tallness * 2f - 0.86f, z); b.Size = new vec3(0.36f, 0.1f, 0.36f); }
            if (piece == 3 && tallness < 1.5f)
            {
                // The fallen piece of the broken column.
                b.Center = new vec3(x * 0.72f, -1.07f, z + 0.75f);
                b.Size = new vec3(0.23f, 0.23f, 0.6f);
                b.Turn = 0.5f + tall * 1.4f;
            }
        }

        // The back wall, in rows, with an entrance in the center.
        if (which > 34 && which < 65)
        {
            int n = which - 35;
            float row = (float)(n / 6);
            float random = Noise.Random(new vec3((float)n, 5f, 1f));
            float place = (float)(n % 6) - 2.5f;
            float gap = place < 0f ? -0.35f : 0.35f;
            b.Center = new vec3(place * 1.02f + gap + (row - floor(row * 0.5f) * 2f) * 0.12f, -1.09f + row * 0.44f, -4.1f + random * 0.09f);
            b.Size = new vec3(0.5f, 0.21f, 0.4f);
            b.Turn = (random - 0.5f) * 0.05f;
        }

        // Loose stones.
        if (which > 64)
        {
            float n = (float)which;
            float random = Noise.Random(new vec3(n, 2f, 9f));
            float around = Noise.Random(new vec3(n, 8f, 4f)) * 6.283f;
            float far = 1.95f + random * 2.3f;
            float size = 0.05f + 0.13f * fract(random * 17f);
            b.Center = new vec3(cos(around) * far, -1.3f + size * 0.7f, sin(around) * far);
            b.Size = new vec3(size * 1.3f, size * 0.75f, size);
            b.Turn = around * 3f;
        }
        return b;
    }

    // Puts a corner of a block in its place in the courtyard.
    protected StonePixel PlaceBlock(int index, int which)
    {
        Block b = Choose(which);
        vec3 point = Corner(index) * b.Size;
        vec3 n = Faces(index);
        float c = cos(b.Turn);
        float s = sin(b.Turn);

        StonePixel o;
        o.Point = b.Center + new vec3(point.X * c + point.Z * s, point.Y, point.Z * c - point.X * s);
        o.Normal = new vec3(n.X * c + n.Z * s, n.Y, n.Z * c - n.X * s);
        o.Screen = Data.ViewProjection * new vec4(o.Point, 1f);
        // Each face reads the stone with the two measures that you see on it.
        vec2 uv = new vec2(point.X, point.Z);
        if (abs(n.X) > 0.5f) { uv = new vec2(point.Z, point.Y); }
        if (abs(n.Z) > 0.5f) { uv = new vec2(point.X, point.Y); }
        o.Uv = uv * 0.45f + (float)which * 0.37f;
        o.Tiles = which == 0 ? 1f : 0f;
        return o;
    }

    // The material of the stone in a pixel.
    protected Surface ReadStone(StonePixelIn pixel, float tone)
    {
        vec3 n = normalize(pixel.Normal);
        float patch = Relief.Value(pixel.Uv * 2.2f);
        Layer stone = NoRepeat(1, pixel.Uv, Level(pixel.Uv), smoothstep(0.35f, 0.65f, patch));

        // The stone of the courtyard is lighter and grayer than the rock of the island.
        vec3 gray = new vec3(Color.Shine(stone.Color)) * new vec3(1.5f, 1.42f, 1.3f);
        Surface s;
        s.Color = mix(stone.Color, gray, tone) * 1.25f;
        s.Metal = 0f;
        s.Roughness = clamp(0.92f - stone.High * 0.3f, 0.2f, 1f);

        // On the floor, joints separate the tiles.
        vec2 q = new vec2(pixel.Point.X, pixel.Point.Z) * 1.1f;
        vec2 f = abs(fract(q) - 0.5f);
        float joint = smoothstep(0.475f, 0.49f, max(f.X, f.Y)) * pixel.Tiles;
        float random = Noise.Random(new vec3(floor(q.X), 1f, floor(q.Y)));
        s.Color = s.Color * mix(1f, (0.8f + 0.35f * random) * (1f - 0.55f * joint), pixel.Tiles);
        s.Roughness = mix(s.Roughness, 0.35f + 0.35f * stone.High, pixel.Tiles * (1f - joint));

        // The relief uses the two sides of the face.
        vec3 side = normalize(abs(n.Y) > 0.5f ? new vec3(1f, 0f, 0f) : cross(new vec3(0f, 1f, 0f), n));
        vec3 other = cross(n, side);
        s.Normal = normalize(n + (side * stone.Bump.X - other * stone.Bump.Y) * 0.55f);
        return s;
    }

    // The light of that stone, split into the two images.
    protected OutputScene Shade(Surface s, vec3 point, float sun)
    {
        vec3 v = ToCamera(point);
        float nv = clamp(dot(s.Normal, v), 0.02f, 1f);
        vec3 reflection = Three(textureLod(Reflections, reflect(-v, s.Normal), s.Roughness * 6f));
        vec3 soft = Three(textureLod(Irradiance, s.Normal, 0f));
        vec3 ambient = Surroundings.Split(s, nv, reflection, soft);
        vec3 direct = DirectLight(s, ToLightSource(), v, Three(Data.LightColor) * sun, 1f);

        OutputScene o;
        o.Light = new vec4(ambient + direct, distance(point, Three(Data.CameraPosition)));
        o.Ambient = new vec4(ambient, s.Roughness);
        return o;
    }
}

// The dry courtyard: the stone and its light, nothing else.
public class Courtyard : CourtyardStone
{
    [uniform, layout(0, 1)] protected CourtyardSettings Settings;

    [ShaderStage(Stage.Vertex)]
    public StonePixel Vertex([gl_VertexIndex] int index, [gl_InstanceIndex] int which)
    {
        return PlaceBlock(index, which);
    }

    [ShaderStage(Stage.Fragment)]
    public OutputScene Fragment(StonePixelIn pixel)
    {
        return Shade(ReadStone(pixel, Settings.Tone), pixel.Point, Settings.Sun);
    }
}

public struct StatueSettings
{
    public vec4 Tint;          // ui: color default 1,0.78,0.45
    public float Metal;         // ui: 0..1 default 0
    public float Roughness;     // ui: 0..1 default 0.5
    public float Sun;           // ui: 0..10 default 0.6
}

// A model inside the same scene. It stores the same two images.
public class Statue : Material
{
    [uniform, layout(0, 1)] protected StatueSettings Settings;
    [layout(0, 6)] protected samplerCube Reflections;
    [layout(0, 7)] protected samplerCube Irradiance;

    [ShaderStage(Stage.Vertex)]
    public Pixel Vertex(VertexIn vertex)
    {
        return Place(vertex);
    }

    [ShaderStage(Stage.Fragment)]
    public OutputScene Fragment(PixelIn pixel)
    {
        Surface s = ReadSurface(pixel);
        s.Color = mix(s.Color, Three(Settings.Tint), Settings.Metal);
        s.Metal = mix(s.Metal, 1f, Settings.Metal);
        s.Roughness = SteadyRoughness(s.Normal, clamp(s.Roughness + Settings.Roughness - 0.5f, 0.05f, 1f));

        vec3 v = ToCamera(pixel.Point);
        float nv = clamp(dot(s.Normal, v), 0.02f, 1f);
        vec3 r = reflect(-v, s.Normal);
        float open = Saturate(1f + 1.3f * dot(r, normalize(pixel.Normal)));
        vec3 reflection = Three(textureLod(Reflections, r, s.Roughness * 6f)) * (open * open);
        vec3 soft = Three(textureLod(Irradiance, s.Normal, 0f));
        vec3 ambient = Surroundings.Split(s, nv, reflection, soft);
        vec3 direct = DirectLight(s, ToLightSource(), v, Three(Data.LightColor) * Settings.Sun, 1f);

        OutputScene o;
        o.Light = new vec4(ambient + direct, distance(pixel.Point, Three(Data.CameraPosition)));
        o.Ambient = new vec4(ambient, s.Roughness);
        return o;
    }
}
```

## From a pixel to a point

This pass covers the screen and only receives an image. **What do I need?** The point of the scene that is in each pixel. **And for that?** The stored distance and the direction in which the pixel looks, the same as in the fog.

`PointAt` does that calculation. `InTheImage` does the opposite: it receives a point and tells in which place of the image it is. With the two you can go and come back.

### The normal, without storing it

You also need to know where the surface faces. It is not in any image, but you can calculate it.

Read the point of this pixel, the one of the pixel next to it and the one of the pixel above. Between them there are two directions that follow the surface. The cross product of the two gives the direction that comes out of it: the normal.

![On the left, the stored distance; on the right, the normals that come from it](../../assets/production/distancia.jpg)

At the edge of an object there is a problem: the next pixel may belong to another object, much farther away. That is why you look at both sides, and choose the nearest neighbor.

## How many directions are covered

Stand on a point of the floor and look up. Choose 12 nearby places, spread in all directions. In each one, ask the same question: **is this place inside something?**

**What do I need to know it?** Two distances:

1. The distance from the camera to that place. You calculate it.
2. The distance from the camera to what you see in that pixel. It is stored in the image.

If what you see is closer, it covers the place:

| Distance of the place | Stored distance | Difference | What it means |
| --- | --- | --- | --- |
| 5.2 | 5.6 | -0.4 | It is in the air: free |
| 5.2 | 5.0 | 0.2 | It is behind the stone: covered |
| 5.2 | 2.0 | 3.2 | There is something far in front: it hardly counts |

The last row is important. A column that is near the camera does not cover the light of the back wall. If the difference is much larger than `Radius`, the place hardly counts.

At the end, divide:

| Places tried | Covered | Still open |
| --- | --- | --- |
| 12 | 0 | 1 |
| 12 | 3 | 0.75 |
| 12 | 6 | 0.5 |

### The radius

`Radius` tells how far you look. With a small radius you only see the cracks. With a large one, a whole column darkens the floor next to it.

![A small radius, a medium one and a large one](../../assets/production/radio.jpg)

Choose the radius according to the size of your objects. If a character is 2 tall, try 1.

## The grain

Twelve directions are few. If all the pixels use the same ones, bands appear. If each pixel uses different ones, a grain appears.

The grain is better, because you can remove it. **How?** Divide the screen into squares of 4 × 4 pixels. The 16 pixels of the square turn their directions in a different way. Then, another pass mixes those 16 results:

| | Directions |
| --- | --- |
| One pixel | 12 |
| A square of 16 pixels | 192 |

This way each pixel pays for 12 and receives the result of 192.

![Before and after mixing the neighbor pixels](../../assets/production/grano.jpg)

The mix also looks at the distance. If a neighbor is much farther away, it belongs to another object and it is not mixed. The edges stay clean.

## Only the ambient light

The occlusion tells how much sky a point sees. It says nothing about the sun. If the sun enters a corner, that corner is lit.

Look at a point that receives 0.3 of ambient light and 0.5 of sun. Its occlusion is 0.47:

| What you do | Calculation | Result |
| --- | --- | --- |
| You multiply everything | 0.8 × 0.47 | 0.38: the sun also goes down |
| You remove only ambient | 0.8 - 0.3 × (1 - 0.47) | 0.64: the sun stays the same |

`Strength` is a power. An open place is 1, and 1 raised to any number is still 1. The corners, on the other hand, go down a lot:

| Open | `pow(exposed, 2.6)` |
| --- | --- |
| 1 | 1 |
| 0.9 | 0.76 |
| 0.75 | 0.47 |
| 0.5 | 0.16 |

Create `Occlusion.cs`. It has the three passes and an abstract class, `CanvasWithDepth`, with the calculations to go from the image to the scene:

```csharp title="Occlusion.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ProductionShaders;

public struct OcclusionSettings
{
    public mat4 ViewProjection;
    public mat4 InverseViewProjection;
    public vec4 CameraPosition;
    public float Radius;        // ui: 0.02..1.5 default 0.9
    public int Samples;       // ui: 1..32 default 12
    public int View;          // ui: 0..2 default 0
}

// Everything you need to go back from the image to the scene.
public abstract class CanvasWithDepth : Canvas
{
    // The position in the image, at the exact center of a pixel. This way two distances never mix.
    protected vec2 ToCenter(vec2 uv)
    {
        return (floor(uv * Data.Resolution) + 0.5f) / Data.Resolution;
    }

    // From the place on the screen to the position in the image: from 0 to 1.
    protected static vec2 InTheImage(vec4 where)
    {
        vec2 p = new vec2(where.X, where.Y) / where.W;
        return new vec2(p.X, p.Y) * 0.5f + 0.5f;
    }

    // The opposite: from the position in the image, and its distance, to the point of the scene.
    protected static vec3 PointAt(vec2 uv, float reach, mat4 inverseCamera, vec3 camera)
    {
        vec2 clip = new vec2(uv.X, uv.Y) * 2f - 1f;
        vec4 end = inverseCamera * new vec4(clip.X, clip.Y, 1f, 1f);
        return camera + normalize(Three(end) / end.W - camera) * reach;
    }

    // A number for each pixel of a 4 x 4 square: from 0 to 15.
    protected float InTheSquare(vec2 uv)
    {
        vec2 place = floor(Center(uv) * Data.Resolution.Y * 0.5f + Data.Resolution * 0.5f);
        vec2 q = place - floor(place / 4f) * 4f;
        return q.X + q.Y * 4f;
    }
}

// Measures how much scene there is near each point. 1 is an open place; 0, a covered place.
public class Occlusion : CanvasWithDepth
{
    [uniform, layout(0, 1)] protected OcclusionSettings Settings;
    [layout(0, 2)] protected sampler2D Image;

    [ShaderStage(Stage.Vertex)]
    public CanvasPixel Vertex([gl_VertexIndex] int index)
    {
        return Cover(index);
    }

    private vec3 Read(vec2 uv)
    {
        vec2 center = ToCenter(uv);
        vec4 data = textureLod(Image, center, 0f);
        return PointAt(center, data.W, Settings.InverseViewProjection, Three(Settings.CameraPosition));
    }

    // Of two neighbors, the nearest one: the other one may belong to another object.
    private static vec3 Nearest(vec3 point, vec3 a, vec3 b)
    {
        vec3 ahead = a - point;
        vec3 around = point - b;
        return dot(ahead, ahead) < dot(around, around) ? ahead : around;
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(CanvasPixelIn pixel)
    {
        vec4 scene = textureLod(Image, ToCenter(pixel.Uv), 0f);
        if (scene.W > 500f) { return new vec4(1f, 1f, 1f, scene.W); }

        // The normal comes from the neighbor points: two directions of the surface and their cross product.
        vec3 camera = Three(Settings.CameraPosition);
        vec3 point = Read(pixel.Uv);
        vec2 px = new vec2(1f / Data.Resolution.X, 0f);
        vec2 py = new vec2(0f, 1f / Data.Resolution.Y);
        vec3 across = Nearest(point, Read(pixel.Uv + px), Read(pixel.Uv - px));
        vec3 tall = Nearest(point, Read(pixel.Uv + py), Read(pixel.Uv - py));
        vec3 n = normalize(cross(across, tall));
        if (dot(n, camera - point) < 0f) { n = n * -1f; }

        // Two more directions, to be able to turn the samples around the normal.
        vec3 support = abs(n.Y) < 0.9f ? new vec3(0f, 1f, 0f) : new vec3(1f, 0f, 0f);
        vec3 t = normalize(cross(support, n));
        vec3 b = cross(n, t);

        float square = InTheSquare(pixel.Uv);
        float turn = fract(square * 0.618034f) * 6.2831853f;
        float howMany = (float)Settings.Samples;
        float covered = 0f;
        for (int i = 0; i < Settings.Samples; i++)
        {
            // Directions spread in a spiral over the upper half.
            float k = ((float)i + 0.5f) / howMany;
            float r = sqrt(k);
            float a = (float)i * 2.39996f + turn;
            vec3 d = t * (cos(a) * r) + b * (sin(a) * r) + n * sqrt(1f - k);

            // Many samples near and few far away: what is near covers more.
            float stride = fract((float)i * 0.7548777f + square * 0.0625f);
            vec3 probe = point + n * (scene.W * 0.002f) + d * (Settings.Radius * mix(0.04f, 1f, stride * stride));

            vec4 where = Settings.ViewProjection * new vec4(probe, 1f);
            vec4 data = textureLod(Image, ToCenter(InTheImage(where)), 0f);
            float inFront = distance(probe, camera) - data.W;

            // If the scene is far in front, it is another object and does not touch this point.
            float counts = smoothstep(0f, 1f, Settings.Radius / max(inFront, 0.0001f));
            covered += inFront > scene.W * 0.0022f ? counts : 0f;
        }

        if (Settings.View == 1) { return new vec4(n * 0.5f + 0.5f, scene.W); }
        if (Settings.View == 2) { return new vec4(new vec3(scene.W / 10f), scene.W); }
        float exposed = 1f - covered / howMany;
        return new vec4(exposed, exposed, exposed, scene.W);
    }
}

// Mixes the 16 pixels of the square. It does not mix two objects that are at different distances.
public class SmoothOcclusion : Canvas
{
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
        vec4 here = textureLod(Image, pixel.Uv, 0f);
        float sum = 0f;
        float weights = 0.0001f;
        for (int i = 0; i < 16; i++)
        {
            vec2 q = new vec2((float)(i % 4), (float)(i / 4)) - 2f;
            vec4 other = textureLod(Image, pixel.Uv + InUv(q * 2f / Data.Resolution.Y), 0f);
            float weight = max(0f, 1f - abs(other.W - here.W) / (here.W * 0.03f));
            sum += other.X * weight;
            weights += weight;
        }
        float exposed = sum / weights;
        return new vec4(exposed, exposed, exposed, here.W);
    }
}

public struct ApplySettings
{
    public float Strength;       // ui: 0..4 default 2.6
    public int View;          // ui: 0..3 default 0
}

// Removes ambient light in the covered places. The direct light does not change.
public class ApplyOcclusion : Canvas
{
    [uniform, layout(0, 1)] protected ApplySettings Settings;
    [layout(0, 2)] protected sampler2D Occlusion;
    [layout(0, 3)] protected sampler2D Image;
    [layout(0, 4)] protected sampler2D AmbientLight;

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
        vec4 ambient = textureLod(AmbientLight, pixel.Uv, 0f);
        vec4 data = textureLod(Occlusion, pixel.Uv, 0f);
        float exposed = pow(max(data.X, 0.001f), Settings.Strength);

        if (Settings.View == 1) { return new vec4(new vec3(exposed), scene.W); }
        if (Settings.View == 2) { return new vec4(Three(ambient), scene.W); }
        if (Settings.View == 3) { return new vec4(Three(scene) * exposed, scene.W); }
        return new vec4(Three(scene) - Three(ambient) * (1f - exposed), scene.W);
    }
}
```

![On the left, the statue seems to float; on the right, it rests on the stone](../../assets/production/apoyo.jpg)

## See it

1. Choose `CourtyardSky`. In the sun menu, **HDRI environment**, open `atardecer.hdr`.
2. Add `Courtyard`. In `Drawing`, write 36 in `Vertices` and 90 in `Instances`, and choose `The same scene, with its depth` in `Draws on`.
3. In `Textures`, set `ground-color.jpg` in `ColorMap` and `ground-relief.jpg` in `NormalMap`.
4. Add `Statue` with `dragon.glb` and also choose `The same scene, with its depth`.
5. Add `Occlusion`, `SmoothOcclusion`, `ApplyOcclusion` and `FinalImage`, in that order.
6. In `ApplyOcclusion`, choose `Statue` in `Image`. In `AmbientLight`, choose `Statue, output 2`.
7. Set `View` to 1 to see the occlusion alone. Then go back to 0.
8. Lower `Strength` to 0 and raise it. Look at the floor below the dragon.
9. In `Occlusion`, move `Radius` and `Samples`.

![The courtyard is built, and the occlusion joins the dragon and the stone](../../assets/production/en/see-ssao.mp4)

## How much it costs

On the computer where this tutorial was made, with a window of 1376 × 768:

| How | `Occlusion` |
| --- | --- |
| 12 samples | **0.22** ms |
| 32 samples | **0.6** ms |
| 12 samples at half resolution | **0.11** ms |

The Shader Viewer may show a larger number. When the GPU has little work, it lowers its speed and takes longer. To measure for real, draw the pass 100 times and divide the time by 100.

The cost depends on the pixels and on the samples. It does not depend on how many models you have. For half resolution, choose `Half` in `Resolution`.

## When to use it and when not

| Technique | Use it | Do not use it |
| --- | --- | --- |
| SSAO | Scenes with objects that move and many corners | If everything is still: calculate the occlusion once and store it in a texture |
| Occlusion stored in the model | The folds of a character | For the contact with the ground: the character moves |
| Occlusion in anime style | Very soft, or with a color | With a lot of strength: it makes flat colors dirty |

SSAO only knows what you see. An object that is outside the screen does not cover anything. That is why a moderate radius is better.

## Challenges

1. Give color to the occlusion: instead of going to black, make the corners go towards a warm tone.
2. Make the radius go down with the distance to the camera. What gets better on the back wall?
3. Use the courtyard with the rain of chapter 12. In which order do the passes go?

## Explain it yourself

Explain how this pass knows that there is a stone next to a point, if it only receives an image.
