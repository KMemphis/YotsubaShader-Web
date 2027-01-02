---
title: "Geometry Nodes I: scattering"
summary: Make a group of nodes that plants trees, rocks and grass on a hillside, following your rules. The shader removes plants, changes the color of each one and fills the low parts with mist.
order: 29
part: Environments
---

**The problem:** the valley needs hundreds of trees and thousands of tufts of grass. If you place them by hand, it takes you days. And if you change a hill later, you have to move them all. How do you plant a forest that you can change?

You don't place plants: you write rules. For example, "trees on flat ground, far from the path". Blender applies them and, if you change the ground, it applies them again.

![A hillside planted with rules](../../assets/blender/scatter-hillside.jpg)

## What rules does a forest follow?

Before you touch a node, think about where each thing grows:

| What | Where | Where not |
| --- | --- | --- |
| Trees | On flat ground, in groups | On the rock wall, on the path, in the water |
| Bushes and ferns | Near the trees | On the path |
| Rocks | On steep ground | On flat ground |
| Grass | Almost everywhere | On the rock and on the path |

Look at what happens without rules, on the left, and with them, on the right:

![Without rules and with rules](../../assets/blender/scatter-rules.jpg)

**What is wrong on the left?** There are trees on the water, in the middle of the path and on the rock. Your eye notices it even if you can't say why.

## What a node is

A node is a box that does just one thing. Data comes in on the left and goes out on the right. The wires take the result of one node to the next one.

Open `hillside.blend`, which is at the end of the page. It has a hillside and five groups of plants and rocks. Remove the **Scatter** modifier with its `X`, because you are going to make your own.

1. Select the hillside and open the **Geometry Nodes** tab, at the top.
2. Press **New**. Two nodes appear: what comes in, **Group Input**, and what goes out, **Group Output**.
3. Add a node with `Shift + A` and `distribute points on faces`. Drop it on the wire and it connects by itself.
4. Set **Density** to `0.1`. That is one point for every ten square meters.
5. Change **Random** to **Poisson Disk** and set **Distance Min** to `3`.
6. Add `join geometry` on the wire on the right. Take another wire to it from **Group Input**.

![Points come out of the hillside](../../assets/blender/clips/c29-points.mp4)

**What is Poisson Disk?** A way to spread points with a minimum distance. With **Random**, two trees can land in the same place. With **Poisson Disk**, none of them is less than three meters from another.

**What is Join Geometry for?** When you added the points, the hillside disappeared, because only the points were going out. This node puts the two things together: the hillside and what grows on it.

## From a point to a tree

1. Drop `instance on points` on the wire that comes out of the points.
2. Add `collection info` and choose the **Trees** collection.
3. Check **Separate Children** and **Reset Children**.
4. Take its output to **Instance**.
5. In **Instance on Points**, check **Pick Instance**.

![A tree on each point](../../assets/blender/clips/c29-instance.mp4)

Without **Pick Instance**, all three trees appear at once on each point. With it, each point chooses one.

**What is an instance?** A copy that doesn't store its own mesh: it only says "the oak goes here, turned this much and this big". That is why Blender can show you thousands without getting slow.

## No two alike

1. Add `random value` and change **Float** to **Vector**.
2. In **Max**, type `0.1`, `0.1` and `tau`. Take it to **Rotation**.
3. Add another `random value`, with **Min** `0.7` and **Max** `1.2`. Take it to **Scale**.

![Each tree has its own turn and size](../../assets/blender/clips/c29-random.mp4)

**What is tau?** One full turn, about 6.283. Nodes measure turns in radians, and Blender understands the word `tau` in any field.

**Why 0.1 in X and Y?** It is a tilt of about six degrees at most. Trees grow upwards, but none of them is completely straight.

## The first rule: only on flat ground

How does a node know if the ground is flat? From the normal, the arrow that comes out of each face. If the ground is flat, the arrow points up and its Z is 1. On a wall, its Z is 0.

1. Add `normal`, `separate xyz` and `map range`, on the left.
2. Connect **Normal** to **Vector**, and **Z** to **Value**.
3. In **Map Range**, set **From Min** to `0.85` and **From Max** to `0.95`.
4. Take **Result** to **Density Factor**.

![The trees leave the rock wall](../../assets/blender/clips/c29-slope.mp4)

| In: Z of the normal | How steep | Out: how many trees |
| --- | --- | --- |
| 1 | Flat | 1, all of them |
| 0.95 | 18 degrees | 1, all of them |
| 0.9 | 26 degrees | 0.5, half of them |
| 0.85 | 32 degrees | 0, none |
| 0.5 | 60 degrees | 0, none |

**Why not a hard cut?** With a single number, the forest would end in an exact line. With two, there are fewer and fewer trees, as on a real mountain.

## More rules: multiply

Each rule gives a number between 0 and 1. If you multiply two rules, the tree needs both: a zero in either of them removes it.

| Rule | Which node gives it |
| --- | --- |
| Flat | **Normal** and **Map Range** |
| Far from the path and the water | The `Path` attribute of the ground, subtracted from 1 |
| In groups, with clearings | **Noise Texture** and **Map Range** |

`Path` already comes with the hillside: it is 1 on the path and in the water, and 0 on the grass. It is the same mask that you painted in the chapter on terrain.

In `hillside.blend` you have all three rules, and they repeat for five groups: trees, bushes, rocks, grass and flowers. The rocks use the slope rule the other way round.

**Why don't I plant everything with the same group?** Because each plant has its own distance. Trees need more than two meters between them, and grass, twenty centimeters.

## A number for each plant

The shader receives a single mesh. It doesn't know where one tree ends and another one starts. That is why you give each tree a random number and store it in all its vertices.

1. Make room: take **Join Geometry** and **Group Output** to the right.
2. Drop `store named attribute` after **Instance on Points**. Change **Point** to **Instance** and name it `Number`.
3. Add a `random value`, set **Seed** to `7` and take it to **Value**.
4. Then drop `realize instances`. The copies become a real mesh.

![Each tree gets a number](../../assets/blender/clips/c29-number.mp4)

**Why do I change Seed?** With the same seed, you get the same random numbers again. The number of the tree would match its size: the big trees would all have the same color.

**Why Instance?** In **Point**, the number would go to the points of the mesh. In **Instance**, each whole copy gets one.

The `.glb` carries the color `Color`, but it doesn't carry `Number`. You have to put the number in the blue of the color:

1. Drop another `store named attribute` after **Realize Instances**. Choose **Color** and name it `Color`.
2. Add two `read named attribute`: one reads `Color` and the other one `Number`.
3. Add `separate color` and `combine color`. Connect red to red and green to green.
4. Take the number to blue and the result to **Value**.

![The number goes to the blue of the color](../../assets/blender/clips/c29-color.mp4)

Red still says how much each point bends, and green, how much sky it sees. Blue is now the number of the plant.

## With shaders: the hillside in the mist

With one number per plant you can do three things that you couldn't do before:

| You want | How the shader knows |
| --- | --- |
| More or fewer plants, without going back to Blender | It removes the ones with a number greater than `Density` |
| Each tree with its own tone | The number changes the color |
| Mist in the low parts | The height of each point |

The whole number of `U` says what each thing is: 0 leaves, 1 grass, 2 petals, 3 pine needles, 4 and 5 bark, 6 rock, 7 fern, 8 ground, 9 cut and 10 water.

Export the hillside as `hillside.glb` and create `Hillside.cs`:

```csharp title="Hillside.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Math;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;

namespace BlenderShaders;

public struct HillsideSettings
{
    public float Density;     // ui: 0..1 default 1
    public float Variety;     // ui: 0..1 default 0.6
    public float Wind;        // ui: 0..1 default 0.4
    public float Mist;        // ui: 0..1 default 0.5
    public float MistHeight;  // ui: 0..20 default 5
    public vec4 MistColor;    // ui: color default 0.62,0.72,0.82
}

public class Hillside : Scene
{
    [uniform, layout(0, 1)]
    protected HillsideSettings Settings;

    // One meter in the viewer: 2 / 47.067.
    protected const float Meter = 0.04249f;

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

    [ShaderStage(Stage.Vertex)]
    public Pixel Vertex(VertexIn vertex)
    {
        // 1. The wind of the previous chapters: gusts that cross the hillside.
        vec3 q = Axes(vertex.Position) / Meter;
        float flexible = vertex.Color.X;
        float t = Data.Time;
        float gust = Patches(new vec3(q.X * 0.16f - t * 0.7f, q.Y * 0.16f, t * 0.1f));
        float strength = Settings.Wind * (0.2f + gust * gust * 1.6f);
        float phase = q.X * 0.8f + q.Y * 0.6f;
        float bend = flexible * strength * (0.22f + 0.16f * sin(t * 2.4f + phase));
        vec3 r = q + new vec3(bend, bend * 0.3f, flexible * strength * 0.1f * sin(t * 3.1f + phase * 1.7f));

        VertexIn copy = vertex;
        copy.Position = new vec3(r.X, r.Z, -r.Y) * Meter;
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

        // 2. The density: each plant has its number. If it is greater than the setting, it is not drawn.
        if (kind < 7.5f && number > Settings.Density * 1.001f) { discard(); }

        vec3 P = pixel.Point;
        vec3 q = Axes(P) / Meter + new vec3(-0.449f, -0.526f, 7.594f);
        vec3 n = normalize(Axes(pixel.Normal));
        vec3 eye = Axes(ToCamera(P));
        vec3 light = Axes(ToLightSource());
        float patch = Layers(new vec3(q.X * 0.3f, q.Y * 0.3f, 2f));
        float grain = Patches(q * 3.5f);
        vec3 young = new vec3(0.24f, 0.36f, 0.07f);
        vec3 old = new vec3(0.1f, 0.2f, 0.05f);
        vec3 meadow = mix(old, young, smoothstep(0.3f, 0.7f, patch));

        // 3. The variety: the same number changes the tone and the brightness of each plant.
        float tone = fract(number * 7.3f) - 0.5f;
        float bright = fract(number * 13.7f) - 0.5f;
        vec3 varied = new vec3(1f + tone * 1.1f, 1f + tone * 0.25f, 1f - tone * 0.5f) * (1f + bright * 0.7f);
        varied = mix(new vec3(1f, 1f, 1f), varied, Settings.Variety);

        vec3 color = new vec3(0f, 0f, 0f);
        float through = 0f;
        float open = pixel.Color.Y;
        float shine = 0f;

        // 4. The cards: leaves, needles and ferns. What is left over is removed.
        if (kind < 0.5f)
        {
            float leaf = Twig(new vec2(fract(uv.X * 2f), fract(uv.Y * 2f)));
            if (leaf < 0f) { discard(); }
            color = new vec3(0.15f, 0.3f, 0.055f) * varied;
            through = 0.5f;
        }
        else if (kind < 1.5f)
        {
            color = meadow * (0.45f + 0.8f * tip) * mix(new vec3(1f, 1f, 1f), varied, 0.5f);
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
            vec3 white = mix(new vec3(0.6f, 0.58f, 0.53f), new vec3(0.1f, 0.09f, 0.08f), smoothstep(0.62f, 0.7f, Patches(new vec3(uv.X * 4f, uv.Y * 11f, 2f))));
            color = (kind < 4.5f) ? bark : white;
        }
        else if (kind < 6.5f)
        {
            float layer = Layers(new vec3(q.X * 0.8f, q.Y * 0.8f, q.Z * 2.6f));
            vec3 stone = mix(new vec3(0.2f, 0.19f, 0.18f), new vec3(0.5f, 0.47f, 0.43f), layer);
            vec3 moss = new vec3(0.14f, 0.22f, 0.05f);
            color = mix(stone, moss, smoothstep(0.6f, 0.95f, n.Z + layer * 0.4f - 0.2f) * 0.8f);
        }
        else if (kind < 7.5f)
        {
            float frond = Teeth(uv, 11f);
            if (frond < 0f) { discard(); }
            color = new vec3(0.13f, 0.32f, 0.07f) * varied;
            through = 0.5f;
        }
        else if (kind < 8.5f)
        {
            // 5. The ground: the same rules that the nodes used to scatter.
            float steep = 1f - n.Z + (patch - 0.5f) * 0.1f;
            vec3 rock = mix(new vec3(0.2f, 0.19f, 0.18f), new vec3(0.48f, 0.45f, 0.41f), Layers(new vec3(q.X * 0.5f, q.Y * 0.5f, q.Z * 1.9f)));
            vec3 earth = mix(new vec3(0.25f, 0.18f, 0.11f), new vec3(0.42f, 0.33f, 0.21f), grain);
            vec3 grass = meadow * (0.6f + 0.3f * grain);
            vec3 mountain = mix(grass, rock, smoothstep(0.14f, 0.24f, steep));
            color = mix(mountain, earth, smoothstep(0.35f, 0.65f, uv.X + (grain - 0.5f) * 0.4f));
        }
        else if (kind < 9.5f)
        {
            color = mix(new vec3(0.13f, 0.08f, 0.05f), new vec3(0.28f, 0.19f, 0.12f), Layers(new vec3(q.X, q.Y, q.Z * 3f)));
        }
        else
        {
            color = new vec3(0.03f, 0.1f, 0.11f);
            shine = 0.15f + 0.6f * pow(1f - Saturate(eye.Z), 4f);
        }

        // 6. The light.
        vec3 sun = new vec3(1.6f, 1.4f, 1.05f);
        vec3 sky = new vec3(0.42f, 0.55f, 0.72f);
        float direct = Saturate(dot(n, light) * (1f - through * 0.4f) + through * 0.4f);
        float behind = pow(max(dot(-light, eye), 0f), 2f);
        vec3 result = color * (sun * (direct * open) + sky * (0.22f + 0.45f * open)) + color * new vec3(1.5f, 1.3f, 0.6f) * (behind * through * open);
        vec3 reflection = new vec3(0.55f, 0.68f, 0.82f);
        result = mix(result, reflection, shine);

        // 7. The mist: it fills the low parts up to a height, with an edge that moves.
        float wave = Layers(new vec3(q.X * 0.09f - Data.Time * 0.05f, q.Y * 0.09f, q.Z * 0.12f + Data.Time * 0.03f));
        float level = Settings.MistHeight * (0.35f + 1.3f * wave);
        float inside = smoothstep(level + 1.5f, level - 3.5f, q.Z);
        vec3 haze = Three(Settings.MistColor) * (0.85f + 0.25f * wave);
        result = mix(result, haze, inside * Settings.Mist * 0.92f);

        return new vec4(pow(result, new vec3(0.62f, 0.62f, 0.62f)), 1f);
    }
}
```

| Part | What it does |
| --- | --- |
| 1 | The wind, the same as in the two previous chapters |
| 2 | Removes whole plants according to their number |
| 3 | From one number it makes two: the tone and the brightness |
| 4 | Cuts out leaves, needles and ferns |
| 5 | Paints rock where the nodes didn't plant |
| 7 | The mist, with an edge that moves |

**How do you get two numbers from one?** `number * 7.3` gives a value greater than 1, and `fract` keeps the decimals. With `13.7` you get other decimals. This way, the tone and the brightness don't always go together.

| `number` | `fract(number * 7.3)` | `fract(number * 13.7)` |
| --- | --- | --- |
| 0.10 | 0.73 | 0.37 |
| 0.20 | 0.46 | 0.74 |
| 0.50 | 0.65 | 0.85 |

**Why does the ground repeat the rule?** If the nodes leave the slope empty and the ground is still green, it looks like something is missing. If the shader paints rock with the same rule, everything fits.

**Why isn't the mist flat?** If the height were the same everywhere, you would see a straight line across the trees. The noise raises and lowers the level, and when you add time to it, the mist moves between the trunks.

![Few plants and a lot of mist](../../assets/blender/scatter-mist.jpg)

### Look at it

1. Choose **Hillside** and drag in `hillside.glb`.
2. Lower `Density` to 0. Only the ground is left. Raise it slowly and the forest comes back.
3. Lower `Variety` to 0. All the oaks are the same, and you can tell. Raise it to 1.
4. Raise `Mist` to 1 and move `MistHeight`. The mist climbs the hillside.
5. Change `MistColor` to a light orange: it looks like the first hour of the day.

![The forest appears and the mist rises](../../assets/blender/en/see-scatter.mp4)

## Common mistakes

| What happens | Why | What to do |
| --- | --- | --- |
| The hillside disappears | Only the plants go out | **Join Geometry** with a wire from **Group Input** |
| The whole collection appears on each point | Nothing chooses one | **Separate Children** and **Pick Instance** |
| The trees appear far from their point | They keep the place they had in the scene | **Reset Children** |
| The `.glb` doesn't have the plants | They are still instances | **Realize Instances** before the output |
| All the plants have the same number | The attribute is on **Point** | Change it to **Instance** |
| Blender is slow | Too much grass while you work | Lower **Density** in the modifier |

## Challenges

1. Add a height rule: no trees above 10 meters. Hint: `position` and **Separate XYZ**.
2. Make the trees smaller near the rock.
3. Plant mushrooms only under the trees. Where do those points come from?
4. Make the forest appear from one side to the other, and not at random.

## Files

- [hillside.blend](/assets/blender/files/hillside.blend): the hillside, the plants and the finished group of nodes.
- [hillside.glb](/assets/blender/files/hillside.glb): for the viewer.

## Explain it yourself

You have to fill a beach with shells. Say which rules you give them, which node gives each rule and which number you store for the shader.
