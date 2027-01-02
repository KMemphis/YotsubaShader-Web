---
title: "Geometry Nodes II: generators"
summary: Draw a line and turn it into a fence, a path of slabs or a vine. The shader uses the order along the line to make everything appear little by little.
order: 30
part: Environments
---

**The problem:** you make a fence with twenty posts and it looks good. Then the path moves. You have to move all twenty posts, turn them and make the rails again. How do you make a fence that adapts by itself?

You keep two things apart: a line, which says **where** it goes, and a group of nodes, which says **how** it is built. If you change the line, the fence is made again.

![A garden made with lines](../../assets/blender/generate-garden.jpg)

That is a **generator**: a simple shape and a few numbers go in, and a finished object comes out.

## What comes out of a line?

Look at long things around you and find what repeats:

| Thing | The line | What repeats | What is continuous |
| --- | --- | --- | --- |
| Fence | Where it goes | Posts | Rails |
| Path | The center | Slabs | Nothing |
| Vine | The stem | Leaves and flowers | The stem |
| Necklace | The string | Beads | The string |

Almost all of them are the sum of two recipes: **something repeated** and **something continuous**. Today you learn both.

## What repeats: the posts

Open `garden.blend`. The separate pieces are in the **Parts** collection: the post, the leaf and the flower.

1. Draw a curve on the ground with `Shift + A`, `bezier`. Name it `Fence`.
2. Open **Geometry Nodes** and press **New**.
3. Drop `curve to points` on the wire. Change **Count** to **Length** and set `1.4`.
4. Drop `instance on points` after it. Add `object info`, choose **Post** and take **Geometry** to **Instance**.
5. Add `align rotation to vector` and press `X`. Take **Tangent** to **Vector**, and its output to **Rotation**.

![A post every meter and a half, turned with the curve](../../assets/blender/clips/c30-posts.mp4)

**What is Tangent?** The direction of the curve at each point: where it is heading. If you align the X of the post with it, the post turns with the path and stays upright.

## What is continuous: the rails

1. Make room on the right and add `join geometry`.
2. Add `set position` and put `0.8` in the Z of **Offset**. It raises the curve to the height of the rail.
3. Add `quadrilateral`, `0.05` by `0.1`. It is the shape of the cut.
4. Add `curve to mesh`. The raised curve and the cut go in, and the rail comes out.
5. Connect everything to **Join Geometry**.

![The cut travels along the curve](../../assets/blender/clips/c30-rails.mp4)

**Curve to Mesh** takes a cut along a curve. With a square you get a plank. With a circle you get a tube. If you draw the cut yourself, you get a molding, a curb or a river.

## The numbers, outside

A good generator doesn't make you open the nodes. The numbers that you are going to change go out to the modifier.

1. Take a wire from **Length** to the empty circle of **Group Input**.
2. Now **Length** is in the modifier. Try `0.7` and `2`.
3. Go into the curve with `Tab` and move the point in the middle. The fence follows it.

![Change the distance and move the curve](../../assets/blender/clips/c30-params.mp4)

**Which numbers do I take out?** Only the ones that change from one fence to another: the distance between posts and the height. The thickness of the wood is the same in all of them, so it stays inside.

In the garden there are four pieces of fence and a single group of nodes. If one day you want thinner posts, you change them once.

**What if the last post doesn't reach the end?** With **Length**, there is a post every 1.4 meters and the last one can fall short. In `garden.blend` the nodes count how many fit, round the number and use **Count**. That way there is always a post at each end.

## The vine: the stem and its order

A plant grows from the root. For the shader to know it, each point of the curve stores which part of the stem it is in.

1. On the curve of the vine, create a new group. Drop `store named attribute` and name it `Order`.
2. Add `spline parameter` and take **Factor** to **Value**.
3. Drop `curve to mesh` after it. Add `curve circle`, with **Resolution** `6` and **Radius** `0.035`.
4. Add `map range`. **Factor** goes in, with **To Min** `1` and **To Max** `0.2`. Take the result to **Scale**.

![The stem is thick at the root and thin at the tip](../../assets/blender/clips/c30-vine.mp4)

| Part of the stem | `Factor` | Thickness |
| --- | --- | --- |
| Root | 0 | Full |
| Middle | 0.5 | 0.6 |
| Tip | 1 | 0.2 |

**Why do I store the order first?** Because everything that comes out of the curve inherits it. The stem, the leaves and the flowers get `Order` without doing anything else.

## The leaves

1. Add `curve to points` with **Length** `0.05`, and `instance on points` with the **Leaf** piece.
2. Join the result with the stem. All the leaves look the same way: they still need to turn.
3. Add `rotate rotation` and choose **Local**. **Rotation** goes in, and it comes from the points.
4. Add a `random value` of type **Vector**. In **Min** put `-0.5`, `-0.9` and `-pi`. In **Max**, `0.5`, `-0.25` and `pi`.
5. Take it to **Rotate By**, and the result, to the **Rotation** of the copies.

![The leaves come out around the stem](../../assets/blender/clips/c30-leaves.mp4)

**What does each number do?** The third one, from −π to π, goes all the way around the stem: the leaves come out on every side. The second one tilts them towards the tip, which is where the plant is growing. The first one only leans them a little.

**Why Local?** In **Global**, they would all turn relative to the world. In **Local**, each leaf turns relative to its piece of stem, even if the stem goes up, goes down or twists.

The flowers are the same, with the **Bloom** piece and one every half a meter.

To finish, add **Realize Instances** and put `Order` in the blue of `Color`, as you did with `Number` in the previous chapter.

## With shaders: the garden that makes itself

Everything that comes from a line has an order. With that number, the shader can build the garden in front of the player: the slabs rise, the fence stands up and the plant climbs.

| You want | What the shader uses |
| --- | --- |
| Slabs and posts, one after another | The order and the height |
| The stem moves forward | The order: it doesn't draw what hasn't come out yet |
| Each leaf opens | The order and `V`, which goes from the stem to the tip |
| The new leaves are lighter | How long ago they came out |

The whole part of `U` says what each thing is: 0 leaf, 1 stem, 2 flower, 3 wood, 4 slab, 5 stone, 6 ground, 7 cut and 8 grass.

Export it as `garden.glb` and create `Garden.cs`:

```csharp title="Garden.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Math;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;

namespace BlenderShaders;

public struct GardenSettings
{
    public float Path;        // ui: 0..1 default 1
    public float Grow;        // ui: 0..1 default 1
    public float Bloom;       // ui: 0..1 default 1
    public float Wind;        // ui: 0..1 default 0.4
    public float Glow;        // ui: 0..1 default 0.3
    public vec4 FlowerColor;  // ui: color default 0.62,0.3,0.95
}

public class Garden : Scene
{
    [uniform, layout(0, 1)]
    protected GardenSettings Settings;

    // One meter in the viewer: 2 / 12.012.
    protected const float Meter = 0.16650f;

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

    // 1. The turn: 0 if it is not its turn yet, 1 if it has already finished.
    // Everything starts in order and each point takes the same time.
    protected static float Turn(float order, float progress, float takes)
    {
        return Saturate((progress * (1f + takes) - order) / takes);
    }

    [ShaderStage(Stage.Vertex)]
    public Pixel Vertex(VertexIn vertex)
    {
        float kind = floor(vertex.Uv.X);
        float flexible = vertex.Color.X;
        float order = vertex.Color.Z;
        vec3 center = new vec3(-0.006f, -0.032f, 1.305f);
        vec3 q = Axes(vertex.Position) / Meter + center;
        vec3 n = Axes(vertex.Normal);
        float t = Data.Time;

        // 2. The slabs rise from the earth and the fence grows upwards, by turns.
        float rises = Turn(order, Settings.Path, 0.25f);
        float jump = rises + 0.25f * sin(rises * 3.1416f) * rises;
        if (kind > 3.5f && kind < 4.5f) { q = q - new vec3(0f, 0f, (1f - jump) * 0.25f); }
        if (kind > 2.5f && vertex.Uv.X < 3.7f) { q = new vec3(q.X, q.Y, q.Z * jump - (1f - rises) * 0.05f); }

        // 3. The stem: the part that has just come out is thinner.
        float thickness = Turn(order, Settings.Grow, 0.18f);
        if (kind > 0.5f && kind < 1.5f) { q = q - n * (0.03f * (1f - order * 0.8f) * (1f - thickness)); }

        // 4. The wind moves what hangs and the grass.
        float gust = Patches(new vec3(q.X * 0.4f - t * 0.9f, q.Y * 0.4f, t * 0.15f));
        float strength = Settings.Wind * (0.3f + gust * 1.2f);
        float phase = q.X * 3f + q.Y * 2f + q.Z * 4f;
        float bend = flexible * strength * 0.05f;
        q = q + new vec3(bend * (1f + sin(t * 3f + phase)), bend * sin(t * 2.3f + phase * 1.3f), bend * 0.6f * sin(t * 4.1f + phase));

        vec3 r = (q - center) * Meter;
        VertexIn copy = vertex;
        copy.Position = new vec3(r.X, r.Z, -r.Y);
        return Place(copy);
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelIn pixel)
    {
        float kind = floor(pixel.Uv.X);
        vec2 uv = new vec2(fract(pixel.Uv.X), pixel.Uv.Y);
        float order = pixel.Color.Z;
        vec3 P = pixel.Point;
        vec3 q = Axes(P) / Meter + new vec3(-0.006f, -0.032f, 1.305f);
        vec3 n = normalize(Axes(pixel.Normal));
        vec3 eye = Axes(ToCamera(P));
        vec3 light = Axes(ToLightSource());
        float grain = Patches(q * 9f);
        float layer = Layers(q * 2.2f);

        vec3 color = new vec3(0f, 0f, 0f);
        vec3 own = new vec3(0f, 0f, 0f);
        float through = 0f;

        if (kind < 0.5f)
        {
            // 5. The leaf opens from its stem: along goes from 0 at the stem to 1 at the tip.
            // The .glb file stores V upside down, which is why it is subtracted from 1.
            float along = 1f - uv.Y;
            float opens = Turn(order, Settings.Grow, 0.12f);
            if (along > opens * 1.02f - 0.01f) { discard(); }
            float rib = smoothstep(0.05f, 0.01f, abs(uv.X - 0.5f)) * (1f - along);
            vec3 fresh = new vec3(0.36f, 0.5f, 0.1f);
            vec3 grown = new vec3(0.09f, 0.24f, 0.07f);
            float age = smoothstep(0f, 0.35f, Settings.Grow * 1.3f - order);
            color = mix(fresh, grown, age * (0.6f + 0.4f * grain));
            color = color * (1f + 0.6f * rib);
            through = 0.5f;
        }
        else if (kind < 1.5f)
        {
            // 6. The stem does not exist beyond the point that it has reached.
            if (Turn(order, Settings.Grow, 0.18f) < 0.02f) { discard(); }
            color = mix(new vec3(0.28f, 0.34f, 0.12f), new vec3(0.24f, 0.16f, 0.1f), smoothstep(0.5f, 0.1f, order));
        }
        else if (kind < 2.5f)
        {
            // 7. The flower opens when the plant has already passed by.
            float opens = Turn(order, min(Settings.Bloom, Settings.Grow), 0.08f);
            if (uv.X > opens || opens < 0.02f) { discard(); }
            vec3 petal = Three(Settings.FlowerColor);
            vec3 center = new vec3(1f, 0.85f, 0.35f);
            color = mix(center, petal, smoothstep(0.1f, 0.35f, uv.X));
            own = color * (Settings.Glow * (1.2f + 0.5f * sin(Data.Time * 1.6f + order * 30f)));
            through = 0.5f;
        }
        else if (kind < 3.5f)
        {
            float streak = Layers(new vec3(q.X * 3f, q.Y * 3f, q.Z * 14f));
            color = mix(new vec3(0.2f, 0.13f, 0.08f), new vec3(0.5f, 0.37f, 0.25f), streak);
        }
        else if (kind < 5.5f)
        {
            vec3 stone = mix(new vec3(0.33f, 0.31f, 0.29f), new vec3(0.68f, 0.64f, 0.57f), layer);
            vec3 moss = new vec3(0.16f, 0.24f, 0.06f);
            float green = smoothstep(0.62f, 0.85f, layer + 0.35f * n.Z * smoothstep(0.5f, 0f, q.Z));
            color = mix(stone, moss, green * 0.8f) * (0.85f + 0.3f * grain);
        }
        else if (kind < 6.5f)
        {
            vec3 earth = mix(new vec3(0.2f, 0.14f, 0.09f), new vec3(0.38f, 0.29f, 0.19f), grain);
            vec3 grass = mix(new vec3(0.1f, 0.19f, 0.05f), new vec3(0.22f, 0.33f, 0.07f), layer);
            color = mix(grass, earth, smoothstep(0.35f, 0.65f, uv.X + (grain - 0.5f) * 0.5f));
        }
        else if (kind < 7.5f)
        {
            color = mix(new vec3(0.13f, 0.08f, 0.05f), new vec3(0.28f, 0.19f, 0.12f), Layers(new vec3(q.X * 2f, q.Y * 2f, q.Z * 7f)));
        }
        else
        {
            vec3 grass = mix(new vec3(0.1f, 0.19f, 0.05f), new vec3(0.22f, 0.33f, 0.07f), layer);
            color = grass * (0.6f + 1.1f * pixel.Color.X);
            through = 0.4f;
        }

        // 8. The light. What is thin lets through part of the light that comes from behind.
        vec3 sun = new vec3(1.6f, 1.4f, 1.05f);
        vec3 sky = new vec3(0.42f, 0.55f, 0.72f);
        float open = pixel.Color.Y;
        float direct = Saturate(dot(n, light) * (1f - through * 0.4f) + through * 0.4f);
        float behind = pow(max(dot(-light, eye), 0f), 2f);
        vec3 result = color * (sun * (direct * open) + sky * (0.2f + 0.45f * open)) + color * new vec3(1.5f, 1.3f, 0.6f) * (behind * through) + own;
        return new vec4(pow(result, new vec3(0.62f, 0.62f, 0.62f)), 1f);
    }
}
```

| Part | What it does |
| --- | --- |
| 1 | Turns the progress into the turn of each point |
| 2 | Raises the slabs and stretches the fence, with a small bounce |
| 3 | Makes the growing tip thinner |
| 5 | Opens the leaf from the stem and darkens the older ones |
| 6 | Removes the stem that hasn't come out yet |
| 7 | Opens the flower and gives it its own light |

**How does `Turn` work?** It is the piece that moves the whole garden. You give it the order of a point, how far the effect has come and how long each piece takes:

| Progress | Order 0 | Order 0.5 | Order 1 |
| --- | --- | --- | --- |
| 0 | 0 | 0 | 0 |
| 0.25 | 1 | 0 | 0 |
| 0.5 | 1 | 0.5 | 0 |
| 1 | 1 | 1 | 1 |

The table is made with `takes` at 0.25. The first piece has already finished when the one in the middle hasn't started yet.

**Why `progress * (1 + takes)`?** Without that addition, with the progress at 1 the last piece would start right then and would never finish. This way it has time.

**Why stretch the fence and not raise it?** The ground is thin and the posts would stick out below. When you multiply the height by `jump`, the post goes from zero to its size without leaving the ground.

![Three moments of the garden](../../assets/blender/generate-grow.jpg)

### Look at it

1. Choose **Garden** and drag in `garden.glb`.
2. Lower `Path` and `Grow` to 0. Only the columns and the earth are left.
3. Raise `Path` slowly. The slabs and the fence come out, one piece after another.
4. Raise `Grow`. The vine climbs, and the new leaves are lighter.
5. Lower `Bloom` to 0 and raise it. The flowers open from the root to the tip.
6. Raise `Glow` to 1 and change `FlowerColor`.

![The path is built and the plant climbs](../../assets/blender/en/see-generate.mp4)

**Where would you use it?** A bridge that appears when you solve a puzzle, roots that close a door or a path that draws itself to the next goal.

## Common mistakes

| What happens | Why | What to do |
| --- | --- | --- |
| The posts are lying down | They use **Rotation**, with Z along the curve | **Align Rotation to Vector** with `X` and **Tangent** |
| The rail is black or inside out | The cut goes the other way round | **Flip Faces** after **Curve to Mesh** |
| Nothing comes out | The curve is empty or **Length** is longer than it | Lower **Length** |
| The plant grows from the tip | The curve was drawn backwards | In edit mode, **Switch Direction** |
| The leaves appear before the stem | `Order` was stored after they split | Store it right after **Group Input** |

## Challenges

1. Make a chain: the piece is a link, and each one turns 90 degrees from the one before.
2. Make a railway with sleepers and two rails.
3. Make the fence disappear in the opposite order. Hint: `1f - order`.
4. Make the plant grow from both ends towards the center.

## Files

- [garden.blend](/assets/blender/files/garden.blend): the curves, the pieces and the three groups of nodes.
- [garden.glb](/assets/blender/files/garden.glb): for the viewer.

## Explain it yourself

You have to make a hanging bridge. Say what the line is, what repeats, what is continuous, which numbers you take out to the modifier and what you store for the shader.
