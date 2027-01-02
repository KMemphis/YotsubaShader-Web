---
title: Grass, flowers and bushes
summary: Make a meadow with a blade, a flower, a fern and a bush. The shader moves it with the wind, makes it grow out of the ground and moves the grass aside when someone steps on it.
order: 28
part: Environments
---

**The problem:** you paint the ground green and it looks like a carpet. You put grass evenly over the whole ground and it looks like a brush. Why don't you get tired of a real meadow?

Because it is not the same anywhere. There is tall and short grass, areas with nothing, flowers that come up together and a path where people step. Today you make four plants and learn to spread them.

![A meadow with daisies and poppies](../../assets/blender/meadow-flowers.jpg)

## How much detail does each plant need?

You see a blade for a second, but there are ten thousand. You look at a flower longer, but there are a hundred.

| Plant | How many | Triangles in each one |
| --- | --- | --- |
| Blade | 10,000 | 3 |
| Daisy | 56 | about 80 |
| Fern | 4 | 160 |
| Bush | 1 | about 600 |

**How do you decide?** Multiply. One more triangle in the blade is ten thousand more triangles. One more in the bush is only one.

## A blade

1. Add a `mesh grid` of `1` by `3` and **Size** `0.3`. Name it `Blade`.
2. Stand it up with `R`, `X`, `90` and raise it with `G`, `Z`, `0.15`. Make it narrow with `S`, `X`, `0.1`. Apply everything with `Ctrl + A`.
3. Go in with `Tab`, select the two points at the top and join them with `M`, **At Center**.
4. Take the tip to one side with `G`, `Y`, `0.11`, and the part below with `0.035`.
5. Go out and apply `shade smooth`.

![A rectangle becomes a blade](../../assets/blender/clips/c28-blade.mp4)

**Why is the origin at the root?** Because the blade turns and grows from there. If it were in the center, when you turned it the root would come out of the ground.

**Why curved?** The tip has weight and grass is soft. A straight blade looks like a nail.

## From a blade to a tuft and to a piece of meadow

The **Array** modifier repeats. And in each copy it can turn, shrink and change at random.

1. Add **Array** with **Count** `7`. In **Offset Method**, choose **Offset** and set `0.012`.
2. In **Rotation Z**, set `137`. In **Scale**, `0.94`. Now it is a tuft.
3. Add another **Array** with **Count** `8` and a distance of `0.13` in X. It is a row.
4. Open **Randomize**. Set `0.06` in **Offset** X and Y, `8`, `8` and `180` in **Rotation**, and `0.35` in **Scale**.
5. Add a third one just the same, but with the distance in Y.

![Three Arrays: the tuft, the row and the meadow](../../assets/blender/clips/c28-tuft.mp4)

**Why 137 degrees?** Many plants grow each leaf turned about 137 degrees from the one before. With that turn, no leaf ends up right on top of another, and light reaches all of them.

**Why 180 at random?** The random value goes from −180 to 180. This way each tuft looks to a different side.

This piece of one meter is for trying things out. To fill the whole valley you will use Geometry Nodes, in the next chapter.

## A flower

1. Add a `mesh grid` of `2` by `2` and **Size** `0.06`. Name it `Petal`. Move it with `G`, `X`, `0.045`, make it narrow with `S`, `Y`, `0.45` and apply everything.
2. Go in with `Tab`. Bring the two inner points together with `S`, `Y`, `0.3`, and the outer ones with `0.5`.
3. Raise the tip with `G`, `Z`, `0.012`.
4. Go out and add **Array**. In **Shape**, choose **Circle** and set **Count** to `11`.
5. The center is a flattened sphere. The stem, a cylinder with `6` sides and a radius of `0.005`.

![A petal repeated in a circle](../../assets/blender/clips/c28-flower.mp4)

With that method you can make almost any flower. Only four numbers change:

| Flower | Petals | Width of the petal | How much it goes up |
| --- | --- | --- | --- |
| Daisy | 11 | Narrow | Almost nothing |
| Poppy | 5 | Wider than it is long | A lot |
| Blue spike | 4, in nine small flowers | Medium | A lot |

**Why does the poppy look more fragile?** Its petals are big and cover each other. Those of the daisy don't touch.

## A fern

1. Make a leaf with two points: a `mesh grid` of `1` by `2`, narrow, with the two points on each side joined.
2. Add **Array** and in **Shape** choose **Transform**. Set **Count** to `16` and **Translation X** to `0.07`.
3. Set **Rotation Y** to `7`. The row curves.
4. Set **Scale** to `0.94`. Each leaf is smaller than the one before.
5. Lift it with `R`, `Y`, `-65`.

![Each copy turns and shrinks a little more](../../assets/blender/clips/c28-fern.mp4)

**How is Transform different from Line?** In **Line**, the copies follow a straight line. In **Transform**, each copy comes from the one before: if one turns 7 degrees, the next one already starts turned. That is why the curve appears.

For the meadow, draw the fern on a folded card, like the leaves of the trees. Up close use this one; from far away, the card.

You already know how to make the **bush**: it is six groups of leaves from the last chapter, resting on the ground.

## Spreading them

| Rule | Why |
| --- | --- |
| Each flower grows near others like it | The seeds fall next to the plant |
| The grass is shorter next to the path | People step there |
| The ferns go next to stones and bushes | They look for shade |
| Leave areas almost empty | The eye needs to rest |

**How many flowers?** Fewer than you think. With flowers everywhere, none stands out. In our meadow they take up seven places and the rest is grass.

## With shaders: a meadow that is alive

You want four things: that it moves with the wind, that it grows, that the flowers open and that the grass moves aside. Each one needs to know something:

| Effect | What it needs | Where it is |
| --- | --- | --- |
| Wind | How much each point bends | Red of `Color`: 0 at the root, 1 at the tip |
| Growing | The height and the turn of the plant | The position, and the blue |
| Opening | Where each petal looks | The normal |
| Moving aside | Where the foot is | A point that the shader calculates |

The whole number of `U` says what each thing is: 0 bush, 1 grass, 2 petal, 3 center, 4 ground, 5 cut, 6 stone and 7 fern. The green holds how much sky each point sees: little at the root and all of it at the tip.

**And the normals of the grass?** Make them look up, like those of the ground. With their real normals, some blades are black and others white, and the meadow looks dirty. Use **Data Transfer** from the ground.

Join the plants, the ground and the stones, and export as `meadow.glb`. Create `Meadow.cs`:

```csharp title="Meadow.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Math;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;

namespace BlenderShaders;

public struct MeadowSettings
{
    public float Wind;        // ui: 0..1 default 0.5
    public float Grow;        // ui: 0..1 default 1
    public float Open;        // ui: 0..1 default 1
    public float Step;        // ui: 0..1 default 0
    public vec4 GrassColor;   // ui: color default 0.2,0.36,0.06
    public vec4 FlowerColor;  // ui: color default 0.72,0.05,0.03
}

public class Meadow : Scene
{
    [uniform, layout(0, 1)]
    protected MeadowSettings Settings;

    // One meter in the viewer: 2 / 9.3062.
    protected const float Meter = 0.21491f;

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
            float leaf = (a > 0f && a < 1f) ? 0.18f * sin(3.1416f * pow(a, 0.75f)) - b : -1f;
            best = max(best, leaf);
        }
        return best;
    }

    // A fern leaf: teeth on both sides of a rib.
    protected static float Fern(vec2 uv)
    {
        float y = abs(uv.Y * 2f - 1f);
        float a = uv.X;
        float width = 0.95f * sin(3.1416f * pow(a, 0.55f)) + 0.03f;
        float tooth = abs(fract(a * 17f - y * 1.1f) - 0.5f) * 2f;
        return max(min(width - y, 0.86f - tooth * (0.35f + 0.65f * y / max(width, 0.05f))), 0.06f * (1f - a) - y);
    }

    [ShaderStage(Stage.Vertex)]
    public Pixel Vertex(VertexIn vertex)
    {
        // 1. The point in meters, what each vertex stores and what it is.
        vec3 q = Axes(vertex.Position) / Meter + new vec3(0.0284f, 0.0089f, 0.1858f);
        vec3 n = Axes(vertex.Normal);
        float flexible = vertex.Color.X;
        float plant = vertex.Color.Z;
        float kind = floor(vertex.Uv.X);
        float grows = (kind < 3.5f || kind > 6.5f) ? 1f : 0f;
        float petal = (kind > 1.5f && kind < 2.5f) ? 1f : 0f;
        float species = floor(fract(vertex.Uv.X) * 4f);
        float t = Data.Time;

        // 2. The flowers open: each petal goes from being raised to lying flat.
        float span = (species < 0.5f) ? 0.062f : ((species < 1.5f) ? 0.085f : 0.03f);
        vec3 outward = normalize(new vec3(n.X, n.Y, 0.001f));
        float opened = smoothstep(plant * 0.5f, plant * 0.5f + 0.5f, Settings.Open);
        vec3 closing = new vec3(-outward.X * 0.85f, -outward.Y * 0.85f, 0.9f) * (span * vertex.Uv.Y * (1f - opened));
        q = q + closing * petal;

        // 3. The wind: a wave that crosses the meadow. The root does not move.
        float wave = Patches(new vec3(q.X * 0.55f - t * 1.1f, q.Y * 0.55f - t * 0.3f, t * 0.1f));
        float bend = flexible * flexible * Settings.Wind * (0.05f + 0.34f * wave * wave + 0.03f * sin(t * 5f + plant * 30f));
        float height = max(q.Z, 0f);
        vec3 move = new vec3(bend, bend * 0.3f, -bend * bend * 1.2f) * min(height * 3f, 1.3f);

        // 4. Someone walks in a circle: the grass moves aside, goes down and gets less light.
        vec3 foot = new vec3(2f * cos(t * 0.6f), 2f * sin(t * 0.6f), 0f);
        vec3 away = new vec3(q.X - foot.X, q.Y - foot.Y, 0f);
        float near = smoothstep(0.95f, 0.15f, length(away)) * Settings.Step * flexible;
        move = move + normalize(away + new vec3(0.001f, 0f, 0f)) * (near * 0.35f) - new vec3(0f, 0f, near * height * 0.75f);

        // 5. The meadow grows from the center: each plant comes out of the ground when its turn comes.
        float turn = length(new vec3(q.X, q.Y, 0f)) * 0.14f + plant * 0.2f;
        float rises = smoothstep(turn, turn + 0.16f, Settings.Grow);
        move = move * rises - new vec3(0f, 0f, (1f - rises) * (height + 0.08f));
        vec3 r = q + move * grows;

        VertexIn copy = vertex;
        copy.Color = new vec4(flexible, vertex.Color.Y * (1f - 0.65f * near), plant, 1f);
        copy.Position = new vec3(r.X - 0.0284f, r.Z - 0.1858f, 0.0089f - r.Y) * Meter;
        return Place(copy);
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelIn pixel)
    {
        float kind = floor(pixel.Uv.X);
        vec2 uv = new vec2(fract(pixel.Uv.X), pixel.Uv.Y);
        float species = floor(uv.X * 4f);
        vec3 P = pixel.Point;
        vec3 q = Axes(P) / Meter + new vec3(0.0284f, 0.0089f, 0.1858f);
        vec3 n = normalize(Axes(pixel.Normal));
        vec3 eye = Axes(ToCamera(P));
        vec3 light = Axes(ToLightSource());
        float tip = pixel.Color.X;
        float plant = pixel.Color.Z;
        float through = 0f;
        float patch = Patches(new vec3(q.X * 0.9f, q.Y * 0.9f, 3f)) * 0.65f + Patches(new vec3(q.X * 3f, q.Y * 3f, 7f)) * 0.35f;

        // 6. The grass and the ground share a color: this way you can't see where one ends and the other begins.
        vec3 young = Three(Settings.GrassColor);
        vec3 old = young * new vec3(0.5f, 0.62f, 0.55f);
        vec3 meadow = mix(old, young, smoothstep(0.3f, 0.7f, patch));
        vec3 color = meadow;

        if (kind < 0.5f)
        {
            // 7. The bush and the fern are cards: what is left over is removed.
            float leaf = Twig(uv);
            if (leaf < 0f) { discard(); }
            color = young * (new vec3(0.45f, 0.62f, 0.7f) * (0.7f + 0.6f * plant)) * (0.75f + 0.5f * smoothstep(0f, 0.1f, leaf));
            through = 0.35f;
        }
        else if (kind < 1.5f)
        {
            // 8. A blade: dark at the root, lighter and more yellow at the tip.
            color = meadow * (0.45f + 0.75f * tip) + new vec3(0.1f, 0.08f, 0.01f) * (tip * tip * (0.4f + plant));
            through = 0.5f * tip;
        }
        else if (kind < 2.5f)
        {
            // 9. The petals: three species, with the center in another tone.
            float body = smoothstep(0f, 0.5f, uv.Y);
            vec3 white = mix(new vec3(0.75f, 0.68f, 0.4f), new vec3(0.82f, 0.82f, 0.85f), body);
            vec3 red = Three(Settings.FlowerColor) * (0.25f + 0.85f * body + 0.2f * plant);
            vec3 blue = mix(new vec3(0.5f, 0.35f, 0.7f), new vec3(0.2f, 0.16f, 0.62f), body);
            color = (species < 0.5f) ? white : ((species < 1.5f) ? red : blue);
            through = 0.5f;
        }
        else if (kind < 3.5f)
        {
            color = (species < 0.5f) ? new vec3(0.75f, 0.42f, 0.03f) : new vec3(0.05f, 0.05f, 0.04f);
        }
        else if (kind < 4.5f)
        {
            // 10. The ground: the earth path and, next to it, the same green as the grass.
            float grain = Patches(q * 14f);
            vec3 earth = mix(new vec3(0.2f, 0.14f, 0.08f), new vec3(0.42f, 0.32f, 0.2f), patch * 0.6f + grain * 0.4f);
            vec3 green = meadow * (0.45f + 0.3f * grain);
            color = mix(green, earth, smoothstep(0.4f, 0.6f, uv.X + (grain - 0.5f) * 0.5f));
            float grown = smoothstep(0.02f, 0.2f, Settings.Grow - length(new vec3(q.X, q.Y, 0f)) * 0.14f - 0.1f);
            color = mix(earth * 0.8f, color, grown);
        }
        else if (kind < 6.5f)
        {
            float layer = Patches(new vec3(q.X * 3f, q.Y * 3f, q.Z * 9f)) * 0.6f + Patches(q * 17f) * 0.4f;
            vec3 cut = mix(new vec3(0.13f, 0.08f, 0.05f), new vec3(0.28f, 0.19f, 0.12f), layer);
            vec3 stone = mix(new vec3(0.2f, 0.2f, 0.19f), new vec3(0.5f, 0.48f, 0.44f), layer);
            color = (kind < 5.5f) ? cut : stone;
        }
        else
        {
            float frond = Fern(uv);
            if (frond < 0f) { discard(); }
            color = young * new vec3(0.6f, 0.85f, 0.7f) * (0.5f + 0.7f * tip);
            through = 0.5f;
        }

        // 11. The light. What is thin lets through part of the light that comes from behind.
        vec3 sun = new vec3(1.6f, 1.42f, 1.08f);
        vec3 sky = new vec3(0.42f, 0.55f, 0.72f);
        float open = pixel.Color.Y;
        float direct = Saturate(dot(n, light) * 0.8f + 0.2f);
        float behind = pow(max(dot(-light, eye), 0f), 2f);
        vec3 result = color * (sun * (direct * open) + sky * (0.2f + 0.5f * open)) + color * new vec3(1.5f, 1.3f, 0.6f) * (behind * through * open);

        return new vec4(pow(result, new vec3(0.62f, 0.62f, 0.62f)), 1f);
    }
}
```

| Part | What it does |
| --- | --- |
| 2 | Takes the tip of each petal inwards and upwards |
| 3 | A wave of wind. `flexible * flexible` leaves the root still |
| 4 | Pushes the grass away from the foot and lowers it |
| 5 | Lowers each plant under the ground until its turn comes |
| 6 | The same color for the ground and the grass |
| 8 | Dark at the bottom and light at the top |
| 11 | The light that goes through what is thin |

**Why is growing the same as lowering?** The easy thing would be to scale each plant from its root, but the shader doesn't know where the root is. It does know the height of each point. If you subtract all of it, the plant is hidden under the ground. When you take the subtraction away little by little, the plant goes up.

**Why is the wave multiplied by itself?** `wave` goes from 0 to 1. When you multiply it by itself, the middle values go down a lot and the high ones almost nothing. You get strips of wind separated by calm, which is what you see in a field.

**Why does the ground have the color of the grass?** Between the blades you always see the ground. If it is brown, the meadow looks empty and you need twice as much grass. If it is dark green, it looks as if there were more grass below.

![The meadow grows from the center](../../assets/blender/meadow-grow.jpg)

### Look at it

1. Choose **Meadow** and drag `meadow.glb`.
2. Lower `Grow` to 0 and raise it slowly. The meadow comes out from the center outwards.
3. Lower `Open` to 0. The flowers close, as at night.
4. Raise `Step` to 1. Someone invisible walks in a circle.
5. Raise `Wind` to 1 and watch the waves go by.
6. Change `GrassColor` to a dry yellow and `FlowerColor` to white.

![The meadow grows, opens and moves aside](../../assets/blender/en/see-meadow.mp4)

![The grass moves aside around the foot](../../assets/blender/meadow-step.jpg)

## Common mistakes

| What happens | Why | What to do |
| --- | --- | --- |
| The grass looks like a brush | They all have the same size and direction | **Randomize** in turn and size |
| The blades float | The origin is not at the root | Apply the position before repeating |
| The meadow flickers from far away | The blades are thinner than a pixel | Make them wider far away, or put fewer |
| The flowers close wrong | The normal of the petal looks up | It must look away from the flower |
| Blender is slow | The third **Array** multiplies everything | Turn off the eye of the modifier while you work |

## Challenges

1. Make a sunflower with the petal method. How many petals and which center?
2. Make a dry meadow: less grass, more ground and another color.
3. Make the meadow grow from the path and not from the center. Hint: change `turn`.
4. Make the foot follow a straight line and the grass take a little time to stand up.

## Files

- [meadow.blend](/assets/blender/files/meadow.blend): all the plants, the ground and the stones.
- [meadow.glb](/assets/blender/files/meadow.glb): for the viewer.

## Explain it yourself

You are going to make a wheat field. How many triangles do you give each plant, how do you spread them, what moves with the wind and what color do you put on the ground?
