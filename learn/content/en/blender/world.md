---
title: "Project: a whole world"
summary: Bring the street, the ruins, the valley and the sky together in a single scene. Learn to decide what the player sees, to join pieces that were made separately and to bring them to life with a single shader.
order: 33
part: Environments
---

**The problem:** you have a street, some ruins, a river, an observatory and a sky. Each one is in its own file, with its size, its materials and its shader. Separately they look good. You put them together and it looks like a pile of loose things.

What turns a pile of pieces into **a place**? The ground joins them, the same light touches them and, from each spot, you can see where to go.

![The street, the pond, the waterfall, the ruins and the observatory](../../assets/blender/world-view.jpg)

## First, what the player sees

Before you move anything, write the route. One line for each stop:

| Stop | What they see | What they want to do |
| --- | --- | --- |
| The gate | A narrow street, and a tower at the end | Follow the street |
| The end of the street | The pond and the waterfall | Get closer to the water |
| The pond | Ruins on the right, higher up | Climb |
| The ruins | The observatory, closer | Look for the path |
| The observatory | Everything they have walked | Stop and look |

Look at the tower: you see it almost all the time. If the player gets lost, they look for it and know where they are going.

**Why a narrow street at the beginning?** Because a huge valley comes next. If you start in an open place, the valley doesn't surprise anyone.

## Bring the pieces

Each piece stays in its file. In the scene you put a **collection** that brings all of it.

1. In the new file, open **File**, **Append**. Choose the file, go into **Collection** and bring the one you want.
2. In the collection of each piece, put its zero point on the ground, in the center.
3. In the scene, press `Shift + A` and type `collection instance` and its name.
4. Place it with `G` and numbers.

| Piece | X | Y | Z |
| --- | --- | --- | --- |
| Street | 2.5 | −39.5 | 0.6 |
| Ruins | 25 | −10 | 6.2 |
| Observatory | 14.5 | 50 | 9.7 |

![Three pieces go into the valley](../../assets/blender/clips/c33-pieces.mp4)

**Why collections and not loose objects?** The observatory has more than twenty objects. As a collection, you move it with a single click and you don't leave a door behind.

## The ground adapts

A house needs flat ground, and a hill isn't flat. So, does the house adapt or the ground? The ground.

1. Go into edit mode on the terrain and look at it from above with `Numpad 7`.
2. Draw with `B` around the vertices under the piece.
3. Turn on proportional editing with `O`.
4. Press `S`, `Z`, `0` and turn the wheel until the circle measures about 6 meters. Accept with `Enter`.
5. Adjust the height with `G`, `Z`.

![The ground gets flat below and curves around it](../../assets/blender/clips/c33-flat.mp4)

**Why with proportional editing?** Without it, there is a straight step all around. With it, the nearby vertices move a little less each time, and the meadow reaches the wall smoothly.

Then, join the pieces with paths. A path does two things: it says which way to go and it keeps the plants from blocking the way.

## Look with a camera

What looks good from above can look bad from the ground. Check each stop.

1. Add a camera.
2. Move until you are where the player would be.
3. Press `Ctrl + Alt + Numpad 0`. The camera comes to your place.
4. With `Numpad 0` you go in and out of it.

![The tower appears at the end of the street](../../assets/blender/clips/c33-view.mp4)

Ask yourself three questions at each stop:

- What is the brightest thing in the picture? The eye goes there first.
- Is there something near, something at a medium distance and something far away?
- Does any tree cover the important thing?

In this scene, trees can't grow between the street and the tower. It is the same idea as the paths: an attribute says where not.

## How much can it cost?

| Part | Triangles |
| --- | --- |
| Terrain, trees, grass and flowers | 212,000 |
| Six houses | 28,000 |
| Observatory | 24,000 |
| Ruins | 20,000 |
| Clouds, mountains and sky | 24,000 |
| Water and waterfall | 16,000 |
| Everything else | 10,000 |
| **Total** | **334,000** |

Almost all of it is plants. If it runs slowly, start there. Removing half of the grass is hardly noticed and saves a lot. Removing a barrel saves nothing.

The grass is only near the paths. Far away, the color of the ground is enough.

## The light of the street lamps

At night, the street needs light. Calculating four lamps for each pixel has a cost, and the lamps don't move. So calculate once, in Blender, **how much light reaches each vertex**.

1. Make an object with a vertex at each flame. Name it `Flames`.
2. On the street, create a group of nodes with `store named attribute` and `combine color`.
3. Add `object info` with **Flames**, and `geometry proximity` in **Points** mode. It gives you the distance to the nearest flame.
4. Add `map range`: from `0` to `5.5` meters, the result goes from `1` to `0`.
5. Take it to red and store it as `Color`.

![Red near each lamp, black far away](../../assets/blender/clips/c33-lamp.mp4)

In `world.blend` it is already stored, on the houses and the barrels too.

## A single material for everything

If each piece uses its own shader, each one has its sun and its mist, and they don't match. Here they all use the same one. The whole number of `U` says what each thing is:

| Number | What it is |
| --- | --- |
| 0 to 9 | Plants, rocks and ground |
| 10 to 14 | Water, waterfall, drops and lily pads |
| 15 | Sky |
| 16 to 22 | Wall, stone, paint, wood, glass, roof tile and paving |
| 23 and 24 | Ruin and copper |
| 25 and 26 | Mountains and clouds |

And the color stores what each one needs:

| Channel | On the plants | On buildings and ground |
| --- | --- | --- |
| Red | How much it bends | How much lamp light reaches it |
| Green | How much sky it sees | How much sky it sees |
| Blue | Its number | Its number |
| Alpha | **Height above the ground**, 1 = 16 m | Not used |

Alpha is new. It is calculated like the depth of the water: a ray downwards and a distance.

## With shaders: the valley comes to life

Export it as `world.glb` and create `World.cs`. It is long, but you know almost all of it: it comes from the meadow, the river and the sky.

```csharp title="World.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Math;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;

namespace BlenderShaders;

public struct WorldSettings
{
    public float Hour;      // ui: 0..24 default 6.8
    public float Life;      // ui: 0..1 default 1
    public float Wind;      // ui: 0..1 default 0.35
    public float Current;   // ui: 0..2 default 1
    public float Air;       // ui: 0..1 default 0.5
    public vec4 DawnColor;  // ui: color default 1,0.45,0.16
}

public class World : Scene
{
    [uniform, layout(0, 1)]
    protected WorldSettings Settings;

    // One meter in the viewer: 2 / 188.
    protected const float Meter = 0.01064f;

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

    // The ground seen from above: earth and stones. It works for the shore and for the bottom of the water.
    protected static vec3 Bed(vec3 q)
    {
        float grain = Patches(new vec3(q.X * 3.2f, q.Y * 3.2f, 1f));
        float pebble = smoothstep(0.55f, 0.75f, Patches(new vec3(q.X * 1.7f, q.Y * 1.7f, 5f)));
        vec3 sand = mix(new vec3(0.24f, 0.18f, 0.11f), new vec3(0.5f, 0.4f, 0.27f), grain);
        return mix(sand, new vec3(0.33f, 0.33f, 0.32f) * (0.7f + 0.5f * grain), pebble);
    }

    // Two noises that move with the current. When one of them has stretched too much, the other one takes over.
    protected static float Drag(vec2 p, vec2 flow, float t)
    {
        float a = fract(t);
        float b = fract(t + 0.5f);
        vec2 pa = p - flow * a;
        vec2 pb = p - flow * b;
        float na = Layers(new vec3(pa.X, pa.Y, floor(t) * 3.7f));
        float nb = Layers(new vec3(pb.X, pb.Y, floor(t + 0.5f) * 3.7f + 50f));
        return mix(na, nb, abs(a * 2f - 1f));
    }

    // From the chapter on the sky: the sun, the color of the sky, the direct light and the stars.
    protected vec3 Sun()
    {
        float turnAngle = (Settings.Hour - 6f) / 24f * 6.28318f;
        return normalize(new vec3(cos(turnAngle) * 0.55f, cos(turnAngle) * 0.83f, sin(turnAngle) * 0.9f + 0.02f));
    }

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

    protected vec3 DirectLight()
    {
        float high = Sun().Z;
        vec3 byDay = mix(Three(Settings.DawnColor) * 1.7f, new vec3(1.75f, 1.6f, 1.35f), smoothstep(0.02f, 0.4f, high));
        return mix(new vec3(0.24f, 0.34f, 0.58f), byDay, smoothstep(-0.06f, 0.08f, high));
    }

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

    // 1. When each place is born: 0 not yet, 1 completely. It starts at the pond and moves away.
    protected float Born(vec3 q)
    {
        float farAway = length(new vec2(q.X - 3f, q.Y - 4f)) / 78f;
        float turn = farAway + (Patches(new vec3(q.X * 0.12f, q.Y * 0.12f, 3f)) - 0.5f) * 0.16f;
        return smoothstep(turn, turn + 0.14f, Settings.Life * 1.25f - 0.05f);
    }

    [ShaderStage(Stage.Vertex)]
    public Pixel Vertex(VertexIn vertex)
    {
        float kind = floor(vertex.Uv.X);
        vec3 q = Axes(vertex.Position) / Meter + new vec3(0.000f, 0.000f, 40.441f);
        float t = Data.Time;

        // 2. The plants come out of the ground. Alpha says how high each point is.
        bool plant = kind < 7.5f && (kind < 5.5f || kind > 6.5f);
        float growth = plant ? Born(q) : 1f;
        float height = plant ? vertex.Color.W * 16f : 0f;
        q = q - new vec3(0f, 0f, height * (1f - growth) + (1f - step(0.01f, growth)) * 0.5f);

        // 3. The wind: a gust that crosses the valley and a tremble of each plant.
        float flexible = plant ? vertex.Color.X * growth : 0f;
        float gust = Patches(new vec3(q.X * 0.1f - t * 0.6f, q.Y * 0.1f, t * 0.1f));
        float strength = Settings.Wind * (0.2f + gust * gust * 1.7f);
        float phase = q.X * 0.8f + q.Y * 0.6f;
        float bend = flexible * strength * (0.24f + 0.18f * sin(t * 2.4f + phase));
        q = q + new vec3(bend, bend * 0.3f, 0f);

        // 4. The water rises when the valley is born. The drops fall and the clouds go around the sky.
        float full = smoothstep(0.02f, 0.2f, Settings.Life);
        if (kind > 9.5f && kind < 14.5f && abs(kind - 11f) > 0.5f)
        {
            float wave = Patches(new vec3(q.X * 0.7f, q.Y * 0.7f, t * 0.6f)) - 0.5f;
            q = q - new vec3(0f, 0f, (1f - full) * 2.6f - wave * 0.1f * smoothstep(0.05f, 0.3f, vertex.Color.Z));
        }
        if (kind > 12.5f && kind < 13.5f)
        {
            float dropLife = fract(t * (0.7f + 0.5f * vertex.Color.Y) * Settings.Current + vertex.Color.Z);
            float rise = (2.2f + 2f * vertex.Color.Y) * dropLife - 4.9f * dropLife * dropLife;
            q = q + new vec3((vertex.Color.X - 0.5f) * 2.4f * dropLife, -(0.3f + vertex.Color.Z) * 1.3f * dropLife, rise);
        }
        if (kind > 25.5f)
        {
            float a = t * 0.01f * (0.3f + Settings.Wind);
            q = new vec3(q.X * cos(a) - q.Y * sin(a), q.X * sin(a) + q.Y * cos(a), q.Z);
        }

        VertexIn copy = vertex;
        vec3 m = (q - new vec3(0.000f, 0.000f, 40.441f)) * Meter;
        copy.Position = new vec3(m.X, m.Z, -m.Y);
        return Place(copy);
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelIn pixel)
    {
        float kind = floor(pixel.Uv.X);
        vec2 uv = new vec2(fract(pixel.Uv.X), pixel.Uv.Y);
        float number = pixel.Color.Z;
        float tip = pixel.Color.X;
        float open = pixel.Color.Y;
        vec3 P = pixel.Point;
        vec3 q = Axes(P) / Meter + new vec3(0.000f, 0.000f, 40.441f);
        vec3 n = normalize(Axes(pixel.Normal));
        vec3 eye = Axes(ToCamera(P));
        vec3 sun = Sun();
        float night = smoothstep(0.08f, -0.12f, sun.Z);
        vec3 upwards = new vec3(0f, 0f, 1f);

        // 5. From outside you see the inside: the faces between the camera and the center are not drawn.
        vec3 outwards = (kind < 15.5f) ? normalize(q) : normalize(new vec3(q.X, q.Y, 0f));
        bool faraway = (kind > 14.5f && kind < 15.5f) || (kind > 24.5f && kind < 25.5f);
        if (faraway && dot(outwards, eye) > 0f) { discard(); }

        if (kind > 14.5f && kind < 15.5f)
        {
            // 6. The dome, with the sun, the moon and the high clouds of the previous chapter.
            vec3 looking = normalize(q);
            vec3 sky = SkyColor(looking);

            float star = PaintStars(looking) * night * 0.9f * smoothstep(0.02f, 0.25f, looking.Z);
            sky = sky + new vec3(0.85f, 0.9f, 1f) * star;

            float disk = smoothstep(0.9982f, 0.9988f, dot(looking, sun));
            sky = mix(sky, new vec3(2.2f, 1.9f, 1.3f), disk * smoothstep(-0.1f, 0f, looking.Z));
            vec3 moon = new vec3(-sun.X, -sun.Y, -sun.Z * 0.75f);
            moon = normalize(moon);
            float toMoon = dot(looking, moon);
            float face = smoothstep(0.9975f, 0.9981f, toMoon);
            float patch = 0.75f + 0.35f * Patches(looking * 60f);
            sky = mix(sky, new vec3(0.95f, 0.97f, 1f) * patch, face * night);
            sky = sky + new vec3(0.1f, 0.13f, 0.2f) * (pow(max(toMoon, 0f), 90f) * night);

            vec2 ceiling = new vec2(looking.X, looking.Y) / max(looking.Z + 0.12f, 0.05f);
            vec3 p = new vec3(ceiling.X * 1.1f + Data.Time * 0.02f * Settings.Wind, ceiling.Y * 1.7f, 4f);
            float h = Layers(p) * 0.7f + Patches(p * 9f) * 0.12f + 0.06f;
            float cut = 0.56f;
            float cloud = smoothstep(cut, cut + 0.22f, h) * smoothstep(0.02f, 0.3f, looking.Z);
            vec3 cloudColor = DirectLight() * 0.42f + SkyColor(new vec3(0f, 0f, 1f)) * 0.7f;
            sky = mix(sky, cloudColor, cloud * 0.75f);
            return new vec4(pow(sky, new vec3(0.62f, 0.62f, 0.62f)), 1f);
        }

        // 7. How this place is: dry, being born or alive.
        float alive = Born(q);
        float front = alive * (1f - alive) * 4f;
        float patch2 = Layers(new vec3(q.X * 0.3f, q.Y * 0.3f, 2f));
        float grain = Patches(q * 3.5f);
        vec3 meadow = mix(new vec3(0.1f, 0.2f, 0.05f), new vec3(0.24f, 0.36f, 0.07f), smoothstep(0.3f, 0.7f, patch2));
        float tone = fract(number * 7.3f) - 0.5f;
        vec3 varied = new vec3(1f + tone * 0.6f, 1f + tone * 0.15f, 1f - tone * 0.3f);

        vec3 color = new vec3(0.5f, 0.5f, 0.5f);
        vec3 own = new vec3(0f, 0f, 0f);
        float through = 0f;
        float solid = 1f;
        float lamp = 0f;

        // 8. The plants.
        if (kind < 0.5f)
        {
            float leaf = Twig(new vec2(fract(uv.X * 2f), fract(uv.Y * 2f)));
            if (leaf < 0f) { discard(); }
            color = new vec3(0.15f, 0.3f, 0.055f) * varied;
            through = 0.5f;
        }
        else if (kind < 1.5f)
        {
            color = meadow * (0.45f + 0.8f * tip);
            through = 0.4f * tip;
        }
        else if (kind < 2.5f)
        {
            color = (uv.X < 0.25f) ? new vec3(0.8f, 0.8f, 0.82f) : new vec3(0.7f, 0.06f, 0.03f);
            through = 0.4f;
        }
        else if (kind < 3.5f)
        {
            float needle = Teeth(uv, 9f);
            if (needle < 0f) { discard(); }
            color = new vec3(0.04f, 0.13f, 0.065f) * varied;
            through = 0.15f;
        }
        else if (kind < 5.5f)
        {
            float groove = Patches(new vec3(uv.X * 14f, uv.Y * 2f, 1f));
            vec3 bark = mix(new vec3(0.07f, 0.05f, 0.04f), new vec3(0.28f, 0.2f, 0.15f), groove);
            color = (kind < 4.5f) ? bark : new vec3(0.55f, 0.53f, 0.5f) * (0.5f + 0.5f * groove);
        }
        else if (kind < 6.5f)
        {
            float layer = Layers(new vec3(q.X * 0.8f, q.Y * 0.8f, q.Z * 2.6f));
            vec3 stone = mix(new vec3(0.2f, 0.19f, 0.18f), new vec3(0.5f, 0.47f, 0.43f), layer);
            color = mix(stone, new vec3(0.14f, 0.22f, 0.05f), smoothstep(0.6f, 0.95f, n.Z + layer * 0.4f - 0.2f) * 0.8f * alive);
        }
        else if (kind < 7.5f)
        {
            float frond = Teeth(uv, 11f);
            if (frond < 0f) { discard(); }
            color = new vec3(0.13f, 0.32f, 0.07f) * varied;
            through = 0.5f;
        }
        else if (kind < 9.5f)
        {
            // 9. The ground: dry earth that becomes meadow, rock where it is steep and sand next to the water.
            float steep = 1f - n.Z + (patch2 - 0.5f) * 0.1f;
            vec3 rock = mix(new vec3(0.2f, 0.19f, 0.18f), new vec3(0.48f, 0.45f, 0.41f), Layers(new vec3(q.X * 0.5f, q.Y * 0.5f, q.Z * 1.9f)));
            vec3 earth = Bed(q);
            vec3 grass = meadow * (0.6f + 0.3f * grain);
            vec3 dry = mix(new vec3(0.2f, 0.17f, 0.14f), new vec3(0.36f, 0.31f, 0.25f), patch2) * (0.75f + 0.4f * grain);
            vec3 field = mix(dry, grass, smoothstep(0.25f, 0.75f, alive + (grain - 0.5f) * 0.4f));
            vec3 flatGround = mix(field, earth, smoothstep(0.35f, 0.65f, uv.X + (grain - 0.5f) * 0.4f));
            color = mix(flatGround, rock, smoothstep(0.2f, 0.34f, steep));
            own = Three(Settings.DawnColor) * (front * front * grain * 0.55f);
            lamp = tip;
        }
        else if (kind < 10.5f)
        {
            // 10. The water of the chapter on the river. Now it reflects the sky of the current hour.
            vec2 flow = new vec2(pixel.Color.X - 0.5f, pixel.Color.Y - 0.5f) * 2f;
            float running = length(flow);
            float deep = pixel.Color.Z * 3f;
            float t = Data.Time * 0.55f * max(Settings.Current, 0.15f);
            vec2 p = new vec2(q.X, q.Y);
            vec2 carried = flow * 2.6f + new vec2(0.25f, 0.1f);
            float h = Drag(p * 0.9f, carried, t);
            float hx = Drag((p + new vec2(0.12f, 0f)) * 0.9f, carried, t);
            float hy = Drag((p + new vec2(0f, 0.12f)) * 0.9f, carried, t);
            float ripple = 0.1f + 0.45f * running;
            vec3 nWater = normalize(new vec3((h - hx) / 0.12f * ripple, (h - hy) / 0.12f * ripple, 1f));

            vec3 seen = new vec3(q.X - nWater.X * deep * 0.8f, q.Y - nWater.Y * deep * 0.8f, 0f);
            float murky = 1f - exp(-deep * 1.4f);
            vec3 waterLight = DirectLight() * 0.35f + SkyColor(upwards) * 0.6f;
            vec3 inside = mix(Bed(seen), new vec3(0.03f, 0.2f, 0.22f), murky) * waterLight;

            vec3 bounced = reflect(-eye, nWater);
            vec3 toSky = normalize(new vec3(bounced.X, bounced.Y, abs(bounced.Z) + 0.05f));
            float side = pow(1f - Saturate(dot(nWater, eye)), 4f);
            float glint = pow(Saturate(dot(bounced, sun)), 220f) * smoothstep(-0.05f, 0.05f, sun.Z);
            float edge = smoothstep(0.24f, 0.02f, deep + (h - 0.5f) * 0.5f);
            float fast = smoothstep(0.55f, 0.72f, h) * smoothstep(0.55f, 0.95f, running) * 0.6f;
            float falls = smoothstep(0.95f - uv.X * 1.1f, 1.05f - uv.X * 0.8f, h + 0.25f) * smoothstep(0.02f, 0.3f, uv.X);
            float whiteness = Saturate(edge * 0.6f + fast + falls);

            own = mix(inside, SkyColor(toSky), 0.08f + 0.8f * side) + DirectLight() * (glint * 1.6f);
            own = mix(own, waterLight * 0.95f, whiteness * 0.9f);
            solid = 0f;
        }
        else if (kind < 11.5f)
        {
            // 11. The waterfall goes down as far as life has reached.
            float down = pixel.Color.Z;
            float along = 1f - pixel.Uv.Y;
            float ribbon = along - Data.Time * 4.4f * Settings.Current;
            float stripe = Patches(new vec3(uv.X * 16f, ribbon * 0.55f, 1f)) * 0.6f + Patches(new vec3(uv.X * 41f, ribbon * 1.1f, 7f)) * 0.4f;
            float sideEdge = min(uv.X, 1f - uv.X) * 5f;
            bool missing = down > smoothstep(0f, 0.15f, Settings.Life) * 1.05f;
            if (missing || sideEdge + stripe < 0.75f || (down > 0.06f && stripe < 0.27f)) { discard(); }
            float whiteness = smoothstep(0.62f - down * 0.3f, 0.8f - down * 0.25f, stripe + down * 0.18f);
            vec3 waterLight = DirectLight() * 0.4f + SkyColor(upwards) * 0.6f;
            own = mix(new vec3(0.22f, 0.42f, 0.48f), new vec3(0.95f, 1f, 1f), whiteness * 0.85f) * waterLight;
            solid = 0f;
        }
        else if (kind < 13.5f)
        {
            if (Settings.Life < 0.15f) { discard(); }
            own = DirectLight() * 0.35f + SkyColor(upwards) * 0.6f;
            solid = 0f;
        }
        else if (kind < 14.5f)
        {
            if (alive < 0.5f) { discard(); }
            color = mix(new vec3(0.1f, 0.26f, 0.07f), new vec3(0.24f, 0.42f, 0.1f), uv.X) * (0.8f + 0.5f * number);
            through = 0.2f;
        }
        else if (kind < 24.5f)
        {
            // 12. What was built. Each number is a material that used to be in its own file.
            lamp = tip;
            float layer = Layers(q * 1.6f);
            if (kind < 16.5f)
            {
                vec3 lime = mix(new vec3(0.72f, 0.64f, 0.5f), new vec3(0.66f, 0.5f, 0.4f), number);
                color = lime * (0.8f + 0.3f * layer);
            }
            else if (kind < 17.5f) { color = mix(new vec3(0.36f, 0.34f, 0.31f), new vec3(0.6f, 0.56f, 0.49f), layer); }
            else if (kind < 18.5f) { color = mix(new vec3(0.1f, 0.24f, 0.28f), new vec3(0.34f, 0.12f, 0.08f), step(0.55f, number)) * (0.7f + 0.5f * grain); }
            else if (kind < 19.5f) { color = mix(new vec3(0.13f, 0.08f, 0.05f), new vec3(0.3f, 0.19f, 0.11f), grain); }
            else if (kind < 20.5f)
            {
                float lit = smoothstep(0.03f, -0.07f, sun.Z + (number - 0.5f) * 0.14f) * step(0.25f, number);
                color = new vec3(0.06f, 0.08f, 0.1f);
                own = new vec3(1.7f, 0.95f, 0.35f) * (lit * (0.9f + 0.1f * sin(Data.Time * 3f + number * 40f)));
            }
            else if (kind < 21.5f) { color = mix(new vec3(0.3f, 0.1f, 0.06f), new vec3(0.52f, 0.22f, 0.12f), grain) * (0.75f + 0.25f * smoothstep(0.1f, 0.3f, abs(fract(q.Z * 3.2f) - 0.5f))); }
            else if (kind < 22.5f)
            {
                float row = floor(q.Y * 2.2f);
                float slab = min(0.5f - abs(fract(q.Y * 2.2f) - 0.5f), 0.5f - abs(fract(q.X * 1.5f + fract(row * 0.5f)) - 0.5f));
                color = mix(new vec3(0.25f, 0.23f, 0.21f), new vec3(0.48f, 0.44f, 0.38f), layer) * (0.5f + 0.5f * smoothstep(0.02f, 0.1f, slab));
            }
            else if (kind < 23.5f)
            {
                // The ruin: old stone, and moss when the valley is alive.
                vec3 old = mix(new vec3(0.24f, 0.23f, 0.22f), new vec3(0.5f, 0.47f, 0.42f), layer);
                color = mix(old, new vec3(0.62f, 0.56f, 0.47f), number * 0.6f);
                float moss = smoothstep(0.45f, 0.75f, n.Z * 0.5f + (1f - open) * 0.5f + (layer - 0.3f) * 0.6f) * alive;
                color = mix(color, new vec3(0.13f, 0.24f, 0.05f) * (0.7f + 0.6f * grain), moss * 0.9f);
            }
            else { color = mix(new vec3(0.13f, 0.3f, 0.27f), new vec3(0.3f, 0.5f, 0.43f), layer); }
        }
        else if (kind < 25.5f)
        {
            float peak = Layers(new vec3(q.X * 0.2f, q.Y * 0.2f, q.Z * 0.5f));
            color = mix(new vec3(0.09f, 0.11f, 0.11f), new vec3(0.26f, 0.25f, 0.25f), peak);
            color = mix(color, new vec3(0.85f, 0.88f, 0.92f), smoothstep(16f, 24f, q.Z + (peak - 0.5f) * 14f) * 0.8f);
        }
        else
        {
            color = new vec3(0.9f, 0.9f, 0.92f) * (0.9f + 0.1f * grain);
            through = 0.7f;
        }

        // 13. A single light for everything: the sun or the moon, the sky and the lamps at night.
        vec3 light = (sun.Z > -0.03f) ? sun : normalize(new vec3(-sun.X, -sun.Y, -sun.Z * 0.75f));
        float direct = Saturate(dot(n, light) * (1f - through * 0.5f) + through * 0.5f);
        vec3 ambient = SkyColor(upwards) * 0.9f + SkyColor(normalize(new vec3(n.X, n.Y, 0.25f))) * 0.5f;
        float bounce = smoothstep(-0.05f, 0.35f, sun.Z) * (0.75f - 0.25f * n.Z);
        ambient = ambient + new vec3(0.3f, 0.25f, 0.18f) * bounce;
        float behind = pow(max(dot(-light, eye), 0f), 3f) * through;
        vec3 warm = new vec3(1.9f, 1.05f, 0.42f) * (lamp * smoothstep(0.03f, -0.05f, sun.Z));
        vec3 result = color * (DirectLight() * (direct * open + behind) + ambient * (0.25f + 0.5f * open) + warm);
        result = result * solid + own;

        // 14. The air, with the color of the sky behind.
        float fromCenter = max(length(new vec2(q.X, q.Y)) - 8f, 0f);
        float toMe = length(Three(Data.CameraPosition) - P) / Meter;
        float distance2 = min(fromCenter, toMe);
        float haze = 1f - exp(-max(distance2 - 12f, 0f) * 0.026f * Settings.Air);
        haze = haze * smoothstep(75f, 8f, q.Z);
        result = mix(result, SkyColor(normalize(new vec3(q.X, q.Y, 5f))), haze);
        return new vec4(pow(result, new vec3(0.62f, 0.62f, 0.62f)), 1f);
    }
}
```

### Born from the water

`Born` decides when life reaches each place. It measures the distance to the pond and compares it with `Life`:

| Place | Distance | Starts with `Life` | Ends with `Life` |
| --- | --- | --- | --- |
| The pond | 0 m | 0.04 | 0.15 |
| The ruins | 26 m | 0.31 | 0.42 |
| The street | 43 m | 0.49 | 0.60 |
| The corners of the valley | 80 m | 0.86 | 0.97 |

The noise that is added keeps the edge from being a perfect circle.

Everything uses that same function. The ground uses it to go from earth to meadow. The ruins, to fill with moss. The plants, to come out.

### A tree that comes out of the ground

How does the shader make a tree grow, if it only knows one vertex at a time? With alpha. If a vertex is 5 meters high and the tree has grown 40%, it should be at 2 meters. You have to lower it by 3:

| Height | Growth | Goes down `height * (1 - growth)` | Ends up at |
| --- | --- | --- | --- |
| 5 m | 0 | 5 m | 0 m |
| 5 m | 0.4 | 3 m | 2 m |
| 5 m | 1 | 0 m | 5 m |
| 0 m | Any | 0 m | 0 m |

The base never moves. That is why it looks like it grows, and not like it goes up in an elevator.

### Look at it

1. Choose **World** and drag in `world.glb`. Get closer with the wheel until you are inside.
2. Lower `Life` to 0. The valley is dry and the river, empty.
3. Raise it slowly to 1. Look at the edge of light that moves forward.
4. Move `Hour` from 5 to 12, and then to 20.5. The lamps and the windows light up.
5. Raise `Wind` and `Current`.
6. Change `DawnColor` and go back to 6.5.

![The valley is born, the sun rises and night falls](../../assets/blender/en/see-world.mp4)

![Dry, halfway and alive](../../assets/blender/world-life.jpg)

![The same street at 10:00 and at 20:30](../../assets/blender/world-street.jpg)

## Common mistakes

| What happens | Why | What to do |
| --- | --- | --- |
| One house is twice as big as another | A piece has its scale not applied | `Ctrl + A`, **Scale** in its file |
| A house floats at one corner | The ground isn't flat below it | Draw around a little more ground |
| Everything is far from everything | The route wasn't measured | Walk: 1.4 meters per second |
| A tree doesn't grow, it appears all at once | It has no height in alpha | Check that the ray hits the terrain |
| A wall is black in the daytime | The bake took the shadow of the pieces that touch it | Raise the green of that material |
| The scene runs slowly | Too many plants far from the path | Limit the grass to about 20 meters |

## Challenges

1. Change the point where life is born: make it start at the ruins.
2. Add a sixth stop. What do you see from it that you couldn't see before?
3. Make the observatory open its dome at night.
4. Build your own place with these pieces, but with another story: an abandoned village, an island or a station in the snow.

![The ruins, with the observatory behind](../../assets/blender/world-ruins.jpg)

## Files

- [world.blend](/assets/blender/files/world.blend): the whole scene, with one collection per piece.
- [world.glb](/assets/blender/files/world.glb): for the viewer. It is 20 MB.

## Explain it yourself

Show your scene to someone and don't tell them anything. Ask them where they would go and why. If they don't go where you wanted, say what you would change: the shape of the path, what covers the view or where the brightest thing is.

## What you can do now

You have finished the environments. You can plan a place, make pieces that fit, share textures, age stone, raise a terrain, fill it with plants using rules and give it water and sky. And you know which data to store so that a shader can move it.

Next come the inhabitants: people and creatures.
