---
title: Terrain
summary: An island with mountains made with a formula, four materials that place themselves and joins that follow the stones.
order: 9
---

**The problem:** the dragon and the character came in a file. A world is too big for that. You need mountains, valleys and beaches, and the ground has to look good up close and from far away.

In this chapter you are going to build a whole island with two images and no model. You will also use it in the next chapters: that is where the water, the sky and the rain arrive.

![The island of the chapter: beach, grass, rock and snow](../../assets/production/terreno.jpg)

Split the problem into three questions:

1. **What height does each place have?** The shape comes from there.
2. **What material goes in each place?** The color comes from there.
3. **How do two materials join?** That is what makes it look real.

## The height of each place

**What do I need?** A function that receives a place on the plane and returns a height.

**And for that?** A smooth noise. You already know it: `Noise.Layers` adds several noises, each one smaller and weaker. But that sum gives round hills, and a mountain has sharp ridges.

**And how do I get a ridge?** The noise passes through 0.5 many times. If you make 0.5 the highest point, a high line appears at each one of those passes. The calculation is `1 - abs(number * 2 - 1)`, and then the square to sharpen it:

| `number` | `1 - abs(number * 2 - 1)` | Squared |
| --- | --- | --- |
| 0 | 0 | 0 |
| 0.25 | 0.5 | 0.25 |
| 0.5 | 1 | 1 |
| 0.75 | 0.5 | 0.25 |
| 1 | 0 | 0 |

### Detail only where it is needed

If you add eight equal layers, the whole island fills with stones, the valleys too. On a real mountain, the top is rough and the valley is smooth, because water carries earth down and fills it.

**What do I need?** Each layer has to know whether it is in a high place. **And for that?** Multiply it by the previous layer. It is the variable `previous`:

| Ridge of the previous layer | `previous` | Detail that is added |
| --- | --- | --- |
| 0.9, a top | 1 | All of it |
| 0.3, a slope | 0.48 | Half |
| 0.05, a valley | 0.08 | Almost nothing |

![The island with 1, 2, 4 and 8 layers](../../assets/production/capas.jpg)

There are three more details that make it look natural:

- **Bend the place.** Before reading the noise, the place moves a little with another noise. The straight ridges become curved.
- **Turn each layer.** The noise is made with a grid. With a turn in each layer, that grid stops showing.
- **A large patch.** A very wide noise decides where there are mountains and where there are plains. Without it, the whole island would be mountain.

Create `Relief.cs`:

```csharp title="Relief.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ProductionShaders;

// The shape of the terrain: for each place on the plane, a height.
public static class Relief
{
    // A smooth number between 0 and 1: it mixes the random numbers of the four corners of the cell.
    public static float Value(vec2 p)
    {
        vec2 cell = floor(p);
        vec2 f = fract(p);
        vec2 u = f * f * (3f - 2f * f);

        float a = Noise.Random(new vec3(cell.X, 7f, cell.Y));
        float b = Noise.Random(new vec3(cell.X + 1f, 7f, cell.Y));
        float c = Noise.Random(new vec3(cell.X, 7f, cell.Y + 1f));
        float d = Noise.Random(new vec3(cell.X + 1f, 7f, cell.Y + 1f));
        return mix(mix(a, b, u.X), mix(c, d, u.X), u.Y);
    }

    // Turns the middle of the number into a ridge: it is 1 at 0.5 and goes down on both sides.
    public static float Ridge(float number)
    {
        float c = 1f - abs(number * 2f - 1f);
        return c * c;
    }

    // How much land there is: 1 in the center of the island and 0 in the sea, with an irregular coast.
    public static float Island(vec2 p, float seed)
    {
        float coast = Value(p * 2.3f + seed) * 0.4f + Value(p * 6.1f + seed) * 0.16f;
        return 1f - smoothstep(0.55f, 1f, length(p) / 1.42f + coast * 0.6f);
    }

    // The height of a place. More layers give more detail.
    public static float Height(vec2 place, int layers, float seed)
    {
        // Moving the place with another noise bends the ridges.
        vec2 p = place * 2.1f + seed;
        p = p + (new vec2(Value(p * 1.7f), Value(p * 1.7f + 31.7f)) - 0.5f) * 0.7f;

        float sum = 0f;
        float strength = 0.5f;
        float previous = 1f;
        for (int i = 0; i < layers; i++)
        {
            float ridge = Ridge(Value(p));
            // Each layer is multiplied by the previous one: the detail appears high up and the valley stays smooth.
            sum += ridge * strength * previous;
            previous = clamp(ridge * 1.6f, 0f, 1f);
            strength *= 0.5f;
            // Turning the place in each layer hides the grid of the noise.
            p = new vec2(p.X * 1.6f - p.Y * 1.2f, p.X * 1.2f + p.Y * 1.6f) + 5.3f;
        }

        // A large patch decides where there are mountains and where there are plains.
        float mountain = smoothstep(0.3f, 0.75f, Value(place * 1.5f + seed * 1.7f));
        float island = Island(place, seed);
        return island * (0.11f + sum * (0.14f + 0.86f * mountain * island)) - 0.06f;
    }
}
```

The function stores nothing. With the same place and the same seed it always returns the same height. That is why you can call it from the vertex, from the pixel and from the shadow, and the three agree.

## The mesh and the normal

The mesh is made with the number of the vertex, without any model. There are 256 by 256 cells, with 6 vertices each: **393,216** vertices. The cell and the corner come from each number, and the place comes from them.

The normal is missing. **What do I need?** To know which way the ground leans. **And for that?** Measure the height a little to the left and a little to the right, and subtract. Here the distance between the two measurements is 0.006:

| Left | Right | Subtraction | Normal |
| --- | --- | --- | --- |
| 0.1 | 0.1 | 0 | 0, 1, 0: straight up |
| 0.1 | 0.106 | -0.006 | -0.71, 0.71, 0: 45° to the left |
| 0.106 | 0.1 | 0.006 | 0.71, 0.71, 0: 45° to the right |

The normal is calculated in each pixel, not in each vertex. That way, a stone smaller than a cell of the mesh also receives its light.

## What material goes in each place

Nobody paints the island. **The shape decides.** Think about what happens in a real place:

| Material | Rule | Why |
| --- | --- | --- |
| Sand | Height close to 0 | The waves leave it there |
| Snow | Height greater than `SnowLine` | It is colder up there |
| Rock | Very steep ground | Earth and snow fall off |
| Grass | Everything else | It needs earth and a gentle slope |

The slope comes from the normal, with `1 - n.Y`:

| Angle of the ground | `1 - n.Y` |
| --- | --- |
| 0° | 0 |
| 30° | 0.13 |
| 45° | 0.29 |
| 60° | 0.5 |
| 90°, a wall | 1 |

`Slope` is 0.3. So the rock starts close to 45 degrees.

With exact numbers, each limit would be a straight line. A small noise, added before comparing, moves that limit and makes it irregular.

![The height, the slope, the chosen material and the result](../../assets/production/mapas.jpg)

## Four materials in two images

Download the two images:

- [ground-color.jpg](/assets/production/ground-color.jpg)
- [ground-relief.jpg](/assets/production/ground-relief.jpg)

The first one stores the color of the grass, the rock, the sand and the snow, one next to another. The second one stores their relief: the normal is in the red and the green, and the height is in the blue. They were made with photos by Rob Tuytel, Dario Barresi and Rico Cilliers, published on Poly Haven with a CC0 license: you can use them in your games.

**Why together?** Each texture takes a slot in the shader, and many engines only give you 16. Four materials with three images each would be 12. This way there are 2.

To read a material you have to choose its quarter of the image. And a problem appears there: `texture` chooses the level of the image from the change of the coordinate between neighboring pixels. When the image repeats, the coordinate jumps from 1 to 0, and at that jump it would choose a wrong level. That is why you calculate it yourself with `Level`, before repeating:

| Pixels of the image in one of the screen | `log2` | Level |
| --- | --- | --- |
| 1 | 0 | The original |
| 2 | 1 | Half |
| 4 | 2 | A quarter |
| 8 | 3 | An eighth |

### Hide the repetition

An image of the ground repeats many times, and the eye soon finds the same stone in each copy.

**What do I need?** Two copies must not look the same. `NoRepeat` reads the material twice: once as it is, and once turned and with another size. A large patch chooses between the two. Also, another very wide noise makes some areas lighter and others darker.

## Join two materials

The easy way to join grass and rock is to mix the colors. The result is a blurry area, half green and half gray, that does not exist anywhere.

Look at the ground of a path. The grass fills the gaps, and the tall stones stay above. There is no mixing: at each point **the highest one wins**.

`Wins` does that calculation. It adds its weight to the height of each material, and compares:

| Weight of the rock | Height of the rock | Height of the grass | Rock | Grass | You see |
| --- | --- | --- | --- | --- | --- |
| 0.3 | 0.8 | 0.3 | 0.4 | 0.7 | Grass |
| 0.5 | 0.8 | 0.3 | 0.8 | 0.3 | Rock |
| 0.5 | 0.2 | 0.6 | 0.2 | 0.6 | Grass |
| 0.7 | 0.2 | 0.6 | 0.6 | 0.2 | Rock |

With the same weight, 0.5, a tall stone shows and a crack fills with grass. `Blend` is the width of the edge: with 1 you go back to the blurry mix.

![On the left, mixed colors. On the right, the highest one wins](../../assets/production/union.jpg)

Create `Ground.cs`. It inherits from `Material`, so it already has the textures and the light of the first chapters:

```csharp title="Ground.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ProductionShaders;

// What is read from a material of the ground.
public struct Layer
{
    public vec3 Color;
    public vec2 Bump;
    public float High;
}

// Four materials stored in two images: 0 grass, 1 rock, 2 sand, 3 snow.
public abstract class Ground : Material
{
    // In which part of the image that material is. The margin keeps it from mixing with the one next to it.
    private static vec2 InTheImage(int which, vec2 uv)
    {
        vec2 inside = fract(uv) * 0.875f + 0.0625f;
        return new vec2((inside.X + (float)which) * 0.25f, inside.Y);
    }

    // Which level of the image to use, depending on how many of its pixels fit in one of the screen.
    protected static float Level(vec2 uv)
    {
        vec2 dx = dFdx(uv) * 896f;
        vec2 dy = dFdy(uv) * 896f;
        float howMany = sqrt(max(length(dx) * length(dy), 0.0001f));
        return clamp(log2(howMany), 0f, 5f);
    }

    protected Layer ReadLayer(int which, vec2 uv, float level)
    {
        vec2 place = InTheImage(which, uv);
        vec4 data = textureLod(NormalMap, place, level);

        Layer c;
        c.Color = Color.ToLight(Three(textureLod(ColorMap, place, level)));
        c.Bump = new vec2(data.X, data.Y) * 2f - 1f;
        // Small, light stones stick out: the brightness adds fine detail to the height.
        c.High = Saturate(data.Z * 0.6f + sqrt(Color.Shine(c.Color)) * 0.8f);
        return c;
    }

    // Reads the material twice, with another size and another turn, and chooses with a large patch.
    protected Layer NoRepeat(int which, vec2 uv, float level, float patch)
    {
        Layer a = ReadLayer(which, uv, level);
        if (patch < 0.01f) { return a; }

        // A turn of 37 degrees and a size of 0.62.
        vec2 other = new vec2(uv.X * 0.495f - uv.Y * 0.373f, uv.X * 0.373f + uv.Y * 0.495f) + 0.37f;
        Layer b = ReadLayer(which, other, max(level - 0.69f, 0f));
        // The relief of the second reading is turned too.
        vec2 turned = new vec2(b.Bump.X * 0.8f + b.Bump.Y * 0.6f, b.Bump.Y * 0.8f - b.Bump.X * 0.6f);

        Layer c;
        c.Color = mix(a.Color, b.Color, patch);
        c.Bump = mix(a.Bump, turned, patch);
        c.High = mix(a.High, b.High, patch);
        return c;
    }

    // Joins two materials by looking at their height: the one that sticks out covers the other.
    protected static float Wins(float weight, float highNew, float highOld, float width)
    {
        float fresh = highNew + weight * 2f - 1f;
        float old = highOld + 1f - weight * 2f;
        return smoothstep(-width, width, fresh - old);
    }

    protected static Layer Join(Layer below, Layer above, float howMuch)
    {
        Layer c;
        c.Color = mix(below.Color, above.Color, howMuch);
        c.Bump = mix(below.Bump, above.Bump, howMuch);
        c.High = mix(below.High, above.High, howMuch);
        return c;
    }

    // The light of the sun after crossing the air. At mid height it is white; when low, it is weaker and more orange.
    protected vec3 SunLight()
    {
        float high = ToLightSource().Y;
        float path = 1f / max(high + 0.06f, 0.03f) - 2.34f;
        vec3 passes = exp(new vec3(-0.04f, -0.1f, -0.22f) * path);
        return Three(Data.LightColor) * passes * smoothstep(-0.06f, 0.03f, high);
    }
}
```

## The shadow of the mountain

A mountain blocks the sun. In the expert tutorial you stored the distance of the light in an image to find that out. Here there is a shorter way, because **you know the height of any place**.

**What do I need?** To know whether there is something between this point and the sun. **And for that?** Move toward the sun step by step. At each step, compare the height of the path with the height of the terrain:

| Height of the path | Height of the terrain | What it means |
| --- | --- | --- |
| 0.4 | 0.2 | The path is clear |
| 0.4 | 0.39 | It passes very close: soft shadow |
| 0.4 | 0.6 | The terrain blocks the sun: shadow |

The steps grow with the distance. Up close you need precision, and far away it is enough to find the mountain. With 24 steps it reaches 0.94, almost a third of the island.

## The complete shader

Now everything has to come together. `Landscape.cs` holds the mesh, the choice of materials and the light. It is an abstract class, because at the end of the chapter you will have two different terrains that inherit from it:

```csharp title="Landscape.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ProductionShaders;

public struct TerrainSettings
{
    public float Height;       // ui: 0..1.5 default 0.85
    public float Seed;      // ui: 0..20 default 3
    public int Layers;          // ui: 1..8 default 8
    public float Repeat;      // ui: 1..12 default 8
    public float SnowLine;   // ui: 0..1 default 0.3
    public float Slope;  // ui: 0..1 default 0.3
    public float Blend;        // ui: 0.02..1 default 0.2
    public float Vary;       // ui: 0..1 default 1
    public float Sun;          // ui: 0..10 default 5
    public int View;          // ui: 0..5 default 0
}

// The material that goes in a place of the ground.
public struct Zone
{
    public vec3 Color;
    public vec3 Normal;
    public float Roughness;
    public float High;
    public vec3 Marca;
}

// What all the terrains share: the mesh, the materials and the light.
public abstract class Landscape : Ground
{
    [uniform, layout(0, 1)] protected TerrainSettings Settings;
    [layout(0, 7)] protected samplerCube Irradiance;

    // The mesh: 256 x 256 cells, each one with 6 vertices. The number of the vertex tells its place.
    protected static vec2 PlaceOf(int index)
    {
        int cell = index / 6;
        int corner = index % 6;
        float x = (float)(cell % 256);
        float z = (float)(cell / 256);
        if (corner == 2 || corner == 3 || corner == 5) { x += 1f; }
        if (corner == 1 || corner == 4 || corner == 5) { z += 1f; }
        return (new vec2(x, z) / 256f - 0.5f) * 3f;
    }

    protected Pixel Raise(vec2 place, float height)
    {
        VertexIn vertex;
        vertex.Position = new vec3(place.X, height, place.Y);
        vertex.Normal = new vec3(0f, 1f, 0f);
        vertex.Uv = place;
        return Place(vertex);
    }

    // Chooses the materials from the height and the slope.
    protected Zone Choose(PixelIn pixel, vec3 n)
    {
        vec2 place = pixel.Uv;
        vec3 point = pixel.Point;
        vec2 uv = place * Settings.Repeat;
        float level = Level(uv);
        float levelX = Level(new vec2(point.Z, -point.Y) * Settings.Repeat);
        float levelZ = Level(new vec2(point.X, -point.Y) * Settings.Repeat);

        float steep = 1f - n.Y;

        // Where each material goes. A noise moves the limits so that they are not straight lines.
        float noise = Relief.Value(place * 9f) * 0.45f + Relief.Value(place * 37f) * 0.3f + Relief.Value(place * 140f) * 0.25f - 0.5f;
        float patch = smoothstep(0.35f, 0.65f, Relief.Value(place * 5f + 3f)) * Settings.Vary;
        float sand = 1f - smoothstep(0f, 0.045f, point.Y + noise * 0.04f);
        float snow = smoothstep(-0.09f, 0.09f, point.Y - Settings.SnowLine + noise * 0.2f);
        snow *= 1f - smoothstep(0.45f, 0.7f, steep);
        float rock = smoothstep(-0.16f, 0.16f, steep - Settings.Slope + noise * 0.3f) * (1f - snow);

        // From bottom to top: grass, sand, rock and snow.
        Layer ground = NoRepeat(0, uv, level, patch);
        // The grass in the photo is yellow: this color takes it toward green.
        ground.Color = ground.Color * new vec3(0.62f, 0.86f, 1.1f);
        vec3 mark = new vec3(0.1f, 0.5f, 0.08f);
        if (sand > 0f)
        {
            Layer layer = NoRepeat(2, uv, level, patch);
            layer.Color = layer.Color * 1.7f;
            float wins = Wins(sand, layer.High, ground.High, Settings.Blend);
            ground = Join(ground, layer, wins);
            mark = mix(mark, new vec3(0.9f, 0.7f, 0.25f), wins);
        }

        vec3 bump = new vec3(ground.Bump.X, 0f, -ground.Bump.Y);
        if (rock > 0f)
        {
            // On a wall, the image is read from the side. Each reading weighs according to where the normal points.
            vec3 weights = pow(abs(n), new vec3(4f));
            weights = weights / (weights.X + weights.Y + weights.Z);
            Layer a = ReadLayer(1, new vec2(point.Z, -point.Y) * Settings.Repeat, levelX);
            Layer b = ReadLayer(1, uv, level);
            Layer c = ReadLayer(1, new vec2(point.X, -point.Y) * Settings.Repeat, levelZ);

            float high = a.High * weights.X + b.High * weights.Y + c.High * weights.Z;
            vec3 color = a.Color * weights.X + b.Color * weights.Y + c.Color * weights.Z;
            vec3 rockBump = new vec3(0f, a.Bump.Y, a.Bump.X) * weights.X + new vec3(b.Bump.X, 0f, -b.Bump.Y) * weights.Y + new vec3(c.Bump.X, c.Bump.Y, 0f) * weights.Z;

            float wins = Wins(rock, high, ground.High, Settings.Blend);
            // The rock loses a little color so that it does not compete with the grass.
            vec3 stone = mix(new vec3(Color.Shine(color)), color, 0.45f) * 1.2f;
            ground.Color = mix(ground.Color, stone, wins);
            ground.High = mix(ground.High, high, wins);
            bump = mix(bump, rockBump, wins);
            mark = mix(mark, new vec3(0.35f, 0.3f, 0.3f), wins);
        }

        float roughness = 0.9f;
        if (snow > 0f)
        {
            Layer layer = NoRepeat(3, uv, level, patch);
            float wins = Wins(snow, layer.High, ground.High, Settings.Blend);
            ground.Color = mix(ground.Color, layer.Color * 0.6f + 0.55f, wins);
            bump = mix(bump, new vec3(layer.Bump.X, 0f, -layer.Bump.Y) * 0.5f, wins);
            roughness = mix(roughness, 0.55f, wins);
            mark = mix(mark, new vec3(0.95f, 0.97f, 1f), wins);
        }

        Zone z;
        // Large patches, lighter and darker: from far away they hide the repetition.
        z.Color = ground.Color * mix(1f, 0.75f + 0.5f * Relief.Value(place * 3.1f + 11f), Settings.Vary);
        z.Normal = normalize(n + bump * 0.8f);
        z.Roughness = roughness;
        z.High = ground.High;
        z.Marca = mark;
        return z;
    }

    // Calculates the light: the one from the sky and the one from the sun.
    protected vec4 LightUp(Zone z, vec3 point, vec3 n, float shadow)
    {
        Surface s;
        s.Color = z.Color;
        s.Normal = z.Normal;
        s.Roughness = SteadyRoughness(z.Normal, z.Roughness);
        s.Metal = 0f;

        vec3 l = ToLightSource();
        // The cracks of the material receive less light from the sky.
        float exposed = 0.55f + 0.45f * z.High;
        vec3 sky = Three(textureLod(Irradiance, s.Normal, 0f)) * s.Color * exposed;
        vec3 direct = DirectLight(s, l, ToCamera(point), SunLight() * Settings.Sun, 0f) * shadow;

        if (Settings.View == 1) { return new vec4(new vec3(Saturate(point.Y * 1.6f + 0.06f)), 1f); }
        if (Settings.View == 2) { return new vec4(n * 0.5f + 0.5f, 1f); }
        if (Settings.View == 3) { return new vec4(new vec3(1f - n.Y), 1f); }
        if (Settings.View == 4) { return new vec4(z.Marca, 1f); }
        if (Settings.View == 5) { return new vec4(new vec3(shadow), 1f); }
        // The fourth number is free: it stores the distance to the camera.
        return new vec4(sky + direct, distance(point, Three(Data.CameraPosition)));
    }

    // Each terrain brings the normal and the shadow.
    protected vec4 Paint(PixelIn pixel, vec3 n, float shadow)
    {
        return LightUp(Choose(pixel, n), pixel.Point, n, shadow);
    }
}
```

The rock is read from three sides, with the triplanar projection of the expert tutorial. A wall seen from above is very narrow, and the image would stretch downward.

The `if` statements avoid work. A pixel of the beach does not read the rock or the snow.

`Terrain.cs` inherits all of that and adds what depends on the formula: the height, the normal and the shadow.

```csharp title="Terrain.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ProductionShaders;

// An island with mountains. The shape comes from a formula and the materials come from the shape.
public class Terrain : Landscape
{
    protected float HeightAt(vec2 place, int layers)
    {
        return Relief.Height(place, layers < Settings.Layers ? layers : Settings.Layers, Settings.Seed) * Settings.Height;
    }

    [ShaderStage(Stage.Vertex)]
    public Pixel Vertex([gl_VertexIndex] int index)
    {
        vec2 place = PlaceOf(index);
        return Raise(place, HeightAt(place, 7));
    }

    // Measures the height on both sides. If it goes up to the right, the normal leans to the left.
    protected vec3 NormalAt(vec2 p)
    {
        float e = 0.003f;
        float x = HeightAt(p - new vec2(e, 0f), 8) - HeightAt(p + new vec2(e, 0f), 8);
        float z = HeightAt(p - new vec2(0f, e), 8) - HeightAt(p + new vec2(0f, e), 8);
        return normalize(new vec3(x, 2f * e, z));
    }

    // Moves toward the light step by step. If the terrain rises above the path, there is shadow.
    protected float MountainShadow(vec2 place, vec3 l)
    {
        float start = HeightAt(place, 4) + 0.004f;
        float open = 1f;
        float t = 0.015f;
        for (int i = 0; i < 24; i++)
        {
            vec2 q = place + new vec2(l.X, l.Z) * t;
            float gap = start + l.Y * t - HeightAt(q, 4);
            open = min(open, gap * 14f / t + 0.5f);
            t += 0.012f + t * 0.09f;
        }
        return smoothstep(0f, 1f, open);
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelIn pixel)
    {
        // Nothing is drawn below the sea.
        if (pixel.Point.Y < -0.035f) { discard(); }
        return Paint(pixel, NormalAt(pixel.Uv), MountainShadow(pixel.Uv, ToLightSource()));
    }
}
```

## See it

1. Choose `Sky` and open `atardecer.hdr` in the sun menu, as in chapter 3. Clear **Show it behind the model**.
2. Add `Terrain` with **+** and open it in the list of passes. In the `Drawing` section, write `393216` in `Vertices` and set `Draws on` to **The same scene, with its depth**.
3. In `Textures`, choose `ground-color.jpg` in `ColorMap` and `ground-relief.jpg` in `NormalMap`. Add `FinalImage`.
4. In `LightDirection`, write 0.75, 0.32 and 0.3: a low sun makes long shadows.
5. Move `Layers` from 1 to 8 and watch the detail appear. Then move `Seed`: each number is another island.
6. Lower `SnowLine` and raise `Slope`. The materials change place and nobody paints them.
7. Change `View`: 1 is the height, 2 the normal, 3 the slope, 4 the material and 5 the shadow.

![The island grows layer by layer and the materials follow the shape](../../assets/production/en/see-terrain.mp4)

## How much it costs

The Shader Viewer writes the milliseconds next to each pass. On the computer where this tutorial was made, `Terrain` takes about **13**. A game at 60 frames per second has 16.6 for everything, so it is too much.

Where does the time go? Almost all the work is reading noise. Count the readings of one pixel:

| Part | Heights | Noise readings |
| --- | --- | --- |
| Normal | 4, with 8 layers | 52 |
| Shadow | 25, with 4 layers | 225 |
| Limits and patches | — | 5 |
| **Total** | 29 | **282** |

The shadow is the most expensive part. It asks for the height 25 times, and each time it is calculated from zero.

## Store it once

**What do I need?** To ask for the height without calculating it. **And for that?** Have it written in an image: the *height map*.

The island does not change while you play. So one pass calculates it once and stores four numbers in each pixel: the height and the normal. After that, each question is a single reading of the image.

Create `HeightMap.cs`. `StoredTerrain` inherits from `Landscape`, just like `Terrain`, and only changes where the data comes from:

```csharp title="HeightMap.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace ProductionShaders;

public struct MapSettings
{
    public float Height;       // ui: 0..1.5 default 0.85
    public float Seed;      // ui: 0..20 default 3
    public int Layers;          // ui: 1..8 default 8
}

// Calculates the island once and stores it in an image: the height in X and the normal in Y, Z and W.
public class StoreHeight : Canvas
{
    [uniform, layout(0, 1)] protected MapSettings Settings;

    [ShaderStage(Stage.Vertex)]
    public CanvasPixel Vertex([gl_VertexIndex] int index)
    {
        return Cover(index);
    }

    private float HeightAt(vec2 place)
    {
        return Relief.Height(place, Settings.Layers, Settings.Seed) * Settings.Height;
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(CanvasPixelIn pixel)
    {
        vec2 p = (pixel.Uv - 0.5f) * 3f;
        float e = 0.003f;
        float x = HeightAt(p - new vec2(e, 0f)) - HeightAt(p + new vec2(e, 0f));
        float z = HeightAt(p - new vec2(0f, e)) - HeightAt(p + new vec2(0f, e));
        return new vec4(HeightAt(p), normalize(new vec3(x, 2f * e, z)));
    }
}

// What the terrains that read the height instead of calculating it share.
public abstract class StoredLandscape : Landscape
{
    [layout(0, 6)] protected sampler2D HeightMap;

    // The island measures 3 and the image goes from 0 to 1.
    protected vec4 Read(vec2 place)
    {
        vec4 data = textureLod(HeightMap, place / 3f + 0.5f, 0f);
        return new vec4(Three(data), data.W);
    }

    protected float StoredShadow(vec2 place, float height, vec3 l)
    {
        float open = 1f;
        float t = 0.015f;
        for (int i = 0; i < 24; i++)
        {
            float gap = height + 0.004f + l.Y * t - Read(place + new vec2(l.X, l.Z) * t).X;
            open = min(open, gap * 14f / t + 0.5f);
            t += 0.012f + t * 0.09f;
        }
        return smoothstep(0f, 1f, open);
    }
}

// The same terrain, with the stored height.
public class StoredTerrain : StoredLandscape
{
    [ShaderStage(Stage.Vertex)]
    public Pixel Vertex([gl_VertexIndex] int index)
    {
        vec2 place = PlaceOf(index);
        return Raise(place, Read(place).X);
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelIn pixel)
    {
        if (pixel.Point.Y < -0.035f) { discard(); }
        vec4 data = Read(pixel.Uv);
        return Paint(pixel, normalize(new vec3(data.Y, data.Z, data.W)), StoredShadow(pixel.Uv, data.X, ToLightSource()));
    }
}
```

1. Choose `StoreHeight`. You will see the island from above: they are the stored numbers, seen as colors.
2. Add `Sky` and open `atardecer.hdr`, as before.
3. Add `StoredTerrain`. Repeat the values of `Drawing` and of `LightDirection`, and the images of `Textures`.
4. In `HeightMap`, choose pass 1, `StoreHeight`. Add `FinalImage`.
5. Compare the milliseconds with the ones from before.

![The same island, read from an image](../../assets/production/en/see-stored.mp4)

| Pass | Milliseconds | When a game does it |
| --- | --- | --- |
| `Terrain` | About 13 | In every frame |
| `StoreHeight` | Between 2 and 7 | Once, when it loads |
| `StoredTerrain` | About 3 | In every frame |

The numbers change with the computer, and the difference stays: the island looks the same and costs **four times less**. Use `Terrain` to search for the shape, because you see each change right away. Use `StoredTerrain` in the game.

The mesh needs care too. A cell that is far away takes less than a pixel, and drawing it is useless. Engines use several meshes: small cells close to the camera, and farther away cells twice as big, four times as big and so on.

## When to use it and when not

| Technique | Use it | Do not use it |
| --- | --- | --- |
| Height with a formula | To design, big worlds, random islands, backgrounds | In a level where each stone matters: there a person decides |
| Materials by height and slope | To fill the whole terrain at the start | On paths and squares: paint them on top |
| The highest one wins | Stone, earth, snow, leaves | Between two smooth materials, which have no stones |
| Shadow step by step | Mountains and hills | In caves: one height per place cannot store a ceiling |

## Challenges

1. Add moss: dark grass on the rock that faces away from the sun.
2. Make a volcanic island. What do you have to subtract in the center so that a crater appears?
3. Make the snow line go down little by little with `Time`, as when winter arrives.

## Explain it yourself

Explain why multiplying each layer by the previous one leaves the valleys smooth, and what would happen on the island without that multiplication.
