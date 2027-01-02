---
title: Trees
summary: Make the skeleton of a tree with points, give it thickness and cover it with leaves drawn on cards. The shader moves the wind and makes each leaf change color and fall.
order: 27
part: Environments
---

**The problem:** an oak has about two hundred thousand leaves. If you model each one, a single tree weighs more than the whole city. If you make a green ball, it does not look like a tree. What is there between the two?

**Cards:** flat squares with a drawing of several leaves. The eye sees thousands of leaves and your model only has a few hundred squares. Today you make an oak, a pine and a birch.

![An oak, a birch and a pine](../../assets/blender/trees-three.jpg)

## What makes trees different?

Half close your eyes and look only at the silhouette:

| Tree | Silhouette | Branches | Trunk |
| --- | --- | --- | --- |
| Oak | Wide and round | Few and thick, to the sides | Short, it splits early |
| Birch | Tall and narrow | Many and thin, they droop at the tip | Straight and white |
| Pine | A triangle | In levels, around the trunk | Straight to the top |

**Why is the oak wide and the pine tall?** Both look for light. The oak looks for it to the sides and the pine upwards. Before you make a tree, decide where it grows.

**And the leaves?** They are never spread evenly. They come out at the end of the branches, in groups. Between the groups there are gaps where you see the sky.

## The skeleton

1. Press `1` on the numeric keypad to look from the front. Add a `mesh cube` and name it `Tree`.
2. Go in with `Tab`, press `M` and choose **At Center**. A single point is left.
3. Press `E` and move the mouse up. Click. Repeat it: you already have the trunk.
4. From the last point, pull out three branches. From each one, pull out another thinner one.
5. Turn the view. It is flat: move the tips with `G`, `Y`, some forward and others back.

![A point grows until it is a skeleton](../../assets/blender/clips/c27-trunk.mp4)

**Why do the branches come out in a Y shape?** A branch that comes out straight to the side breaks under its own weight. Almost all of them go up a little.

**Do they all start at the same height?** Almost never. In your tree, raise or lower a little the point where each one starts.

## The thickness

1. Add the **Skin** modifier. It surrounds the lines with a mesh.
2. Press `Ctrl + 2` to round it.
3. Go in with `Tab` and select the bottom point. Press `Ctrl + A` and type `1.6`.
4. Select the tips. Press `Ctrl + A` and type `0.15`.
5. Select the points in the middle and give them `0.5`.

![Each point has its thickness](../../assets/blender/clips/c27-skin.mp4)

**How thick is each branch?** An easy rule: when a branch splits, the children together have more or less the same wood as the mother. If it splits into two equal ones, each one is about 0.7 times as wide as the mother.

**And the roots?** A trunk that goes straight into the ground looks like a post. Pull out four or five points to the sides, at ground level.

## A group of leaves

1. Add a `mesh cube` and name it `Leaves`. Make it smaller with `S`, `0.6`.
2. Go in with `Tab` and use `subdivide` with `2` cuts.
3. Press `Shift + Alt + S` and type `1`. The cube becomes a ball.
4. With `F3`, use `edge split`. Now each square is loose.
5. Press the period key and choose **Individual Origins**. This way each square turns on its own center.
6. Press `S`, `1.5`. Then `R`, `X`, `35` and `R`, `Y`, `25`.
7. Press `U` and choose **Reset**. Each square takes up the whole image.

![A ball comes apart into 54 cards](../../assets/blender/clips/c27-leaves.mp4)

**Why start from a ball?** Because the cards end up spread on their own and look outwards. By hand it would take you much longer.

**Why tilt them?** If they all follow the ball, you see a ball. Tilted, the edge is broken, as in a tree.

## Normals of a sphere

Look at the ball with light: each card has its own brightness and it looks like crumpled paper. A real crown is lit **as a whole**: light on the side of the sun and dark on the other.

Light depends on the normal. So give each card the normal of a sphere:

1. Add a `mesh uv sphere` named `Volume`, apply `shade smooth` and hide it with `H`.
2. In `Leaves`, add **Data Transfer** and choose `Volume` in **Source**.
3. Check **Face Corner Data**, open it and press **Custom Normals**.
4. With the mouse over the modifier, press `Ctrl + A` to apply it.

![The cards share the light of a sphere](../../assets/blender/clips/c27-normals.mp4)

**Why apply it before copying?** The modifier looks for the sphere in its place. If you move the leaves, it would take the wrong normals.

## The crown

1. Put the first group on the tip of a branch.
2. Press `Alt + D` and `Esc`, and take the copy to another branch. Turn it and change its size.
3. Go on until you cover the tips. The group at the top is the biggest.

![Five groups make a crown](../../assets/blender/clips/c27-crown.mp4)

**How many groups?** Our oak has 31, with 5,400 triangles in total. To see it from far away, eight are enough.

**And the pine?** It doesn't use balls. Each branch carries four long cards, folded like a roof. There are about 18 levels, and each one is shorter than the one below.

## With shaders: wind and autumn

**What moves when there is wind?** Look at a tree for a minute. There are three movements at once:

| What | How it moves | What it depends on |
| --- | --- | --- |
| The trunk | Leans a little and slowly | The height |
| The branches | Go back and forth | How thin they are |
| The leaves | Tremble fast | Only on being a leaf |

The shader needs to know what each thing is. Store it like this:

| Data | Where |
| --- | --- |
| How much it bends: 0 on the trunk, 1 at the tip | Red of `Color` |
| How much sky it sees | Green |
| A random number for each card | Blue |
| What it is: leaf, needle, bark, white bark or ground | The whole number of `U`: 0, 1, 2, 3 or 4 |

**How do you paint a different blue on each card?** In **Vertex Paint**, turn on the face mask, select loose cards with `L` and use `Shift + K` with five or six blues. They don't all need to be different.

Join everything with `Ctrl + J` and export as `trees.glb`. Create `Trees.cs`:

```csharp title="Trees.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Math;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;

namespace BlenderShaders;

public struct TreeSettings
{
    public float Wind;       // ui: 0..1 default 0.45
    public float Gusts;      // ui: 0..1 default 0.6
    public float Flutter;    // ui: 0..1 default 0.5
    public float Autumn;     // ui: 0..1 default 0
    public float Backlight;  // ui: 0..1 default 0.6
    public vec4 LeafColor;   // ui: color default 0.15,0.34,0.05
}

public class Trees : Scene
{
    [uniform, layout(0, 1)]
    protected TreeSettings Settings;

    // One meter in the viewer: 2 / 15.314.
    protected const float Meter = 0.1306f;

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

    // A twig with eight leaves. X: inside (more than 0) or outside. Y: distance to the rib.
    protected static vec2 Twig(vec2 uv)
    {
        float x = uv.X * 2f - 1f;
        float y = uv.Y * 2f - 1f;
        float best = 0.018f - abs(y) - max(x - 0.5f, 0f);
        float rib = 1f;
        for (int i = 0; i < 8; i++)
        {
            float side = (i % 2 == 0) ? 1f : -1f;
            float turnAngle = (i == 7) ? 0f : side * (1.05f - i * 0.06f);
            float fromX = x + 0.86f - i * 0.2f;
            float span = 0.66f - abs(i - 3f) * 0.05f;
            float a = (fromX * cos(turnAngle) + y * sin(turnAngle)) / span;
            float b = abs(y * cos(turnAngle) - fromX * sin(turnAngle));
            float leaf = (a > 0f && a < 1f) ? 0.2f * sin(3.1416f * pow(a, 0.75f)) - b : -1f;
            if (leaf > best)
            {
                best = leaf;
                rib = b;
            }
        }
        return new vec2(best, rib);
    }

    // A pine branch: slanted needles and an edge with teeth.
    protected static vec2 Needles(vec2 uv)
    {
        float y = abs(uv.Y * 2f - 1f);
        float stripe = abs(fract(uv.X * 13f - y * 3.2f) - 0.5f) * 2f;
        float edge = (0.95f - 0.75f * uv.X) * (0.55f + 0.45f * stripe);
        float tip = 1f - uv.X - 0.1f * stripe;
        return new vec2(min(edge - y, tip), 1f - stripe);
    }

    [ShaderStage(Stage.Vertex)]
    public Pixel Vertex(VertexIn vertex)
    {
        // 1. The point in meters, with the axes of Blender, and what each vertex stores.
        vec3 q = Axes(vertex.Position) / Meter + new vec3(0.17f, 0.106f, 4.2f);
        float flexible = vertex.Color.X;
        float turn = vertex.Color.Z;
        float isLeaf = step(vertex.Uv.X, 1f);
        float onTree = step(vertex.Uv.X, 4f);
        float t = Data.Time;

        // 2. The gusts: big patches that move forward with the wind.
        float gust = Patches(new vec3(q.X * 0.3f - t * 0.9f, q.Y * 0.3f, t * 0.15f));
        float strength = Settings.Wind * mix(0.6f, gust * 1.5f, Settings.Gusts);

        // 3. Three movements: the tree leans, the branches sway and the leaves tremble.
        float high = max(q.Z, 0f) / 9f;
        float lean = high * high * strength * (1f + 0.35f * sin(t * 1.3f + q.X * 0.2f)) * 1.1f;
        float phase = q.X * 0.9f + q.Y * 0.7f + q.Z * 0.5f;
        float sway = flexible * strength * 0.34f * sin(t * 2.3f + phase);
        float lift = flexible * strength * 0.2f * sin(t * 1.9f + phase * 1.3f);
        float tremble = isLeaf * Settings.Flutter * (0.25f + strength) * 0.12f * sin(t * 8f + turn * 40f) * vertex.Uv.X;
        vec3 move = new vec3(lean + sway, (lean + sway) * 0.35f, lift + tremble) * onTree;

        // 4. Autumn: each leaf falls when its turn comes and stays on the ground.
        float fallen = isLeaf * smoothstep(0.42f + turn * 0.45f, 0.58f + turn * 0.45f, Settings.Autumn * 1.05f);
        float flying = fallen * (1f - fallen) * 4f;
        vec3 r = q + move * (1f - fallen);
        float ground = 0.06f + 0.1f * turn + 0.08f * vertex.Uv.Y;
        float fallX = r.X * (1f - 0.06f * fallen) + flying * 0.5f * sin(fallen * 9f + turn * 40f);
        float fallY = r.Y * (1f - 0.06f * fallen) + flying * 0.4f * cos(fallen * 7f + turn * 30f);
        float fallZ = mix(r.Z, ground, fallen);

        VertexIn copy = vertex;
        copy.Position = new vec3(fallX - 0.17f, fallZ - 4.2f, 0.106f - fallY) * Meter;
        return Place(copy);
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelIn pixel)
    {
        // 5. What it is: the whole number of the U says it.
        float kind = floor(pixel.Uv.X);
        vec2 uv = new vec2(fract(pixel.Uv.X), pixel.Uv.Y);
        vec3 P = pixel.Point;
        vec3 q = Axes(P) / Meter + new vec3(0.17f, 0.106f, 4.2f);
        vec3 n = normalize(Axes(pixel.Normal));
        vec3 eye = Axes(ToCamera(P));
        vec3 light = Axes(ToLightSource());
        float open = pixel.Color.Y;
        float turn = pixel.Color.Z;
        vec3 sun = new vec3(1.55f, 1.4f, 1.1f);
        vec3 sky = new vec3(0.42f, 0.55f, 0.72f);
        vec3 result = new vec3(0f, 0f, 0f);

        if (kind < 1.5f)
        {
            // 6. The drawing of the card. What is outside the leaves is removed.
            vec2 drawing = (kind < 0.5f) ? Twig(uv) : Needles(uv);
            if (drawing.X < 0f) { discard(); }

            // 7. The color: a different green on each card, and autumn by turns.
            vec3 green = Three(Settings.LeafColor) * (0.75f + 0.5f * turn);
            vec3 pine = new vec3(0.035f, 0.12f, 0.06f) * (0.7f + 0.6f * turn);
            vec3 dry = mix(new vec3(0.5f, 0.07f, 0.015f), new vec3(0.62f, 0.34f, 0.03f), fract(turn * 7f));
            float changed = smoothstep(turn * 0.4f, turn * 0.4f + 0.14f, Settings.Autumn);
            vec3 leaf = (kind < 0.5f) ? mix(green, dry, changed) : pine;
            leaf = leaf * (0.8f + 0.35f * smoothstep(0f, 0.05f, drawing.Y));

            // 8. The light: the direct one, the one from the sky and the one that goes through the leaf.
            float direct = Saturate(dot(n, light) * 0.7f + 0.3f);
            float behind = pow(max(dot(-light, eye), 0f), 2f) * 0.7f + 0.3f * Saturate(-dot(n, light));
            vec3 golden = leaf * new vec3(1.6f, 1.35f, 0.5f);
            float through = behind * Settings.Backlight * ((kind < 0.5f) ? 1f : 0.3f);
            result = leaf * (sun * (direct * open * 1.05f) + sky * (0.2f + 0.6f * open) * (0.7f + 0.3f * n.Z)) + golden * (through * (0.3f + 0.7f * open));
        }
        else
        {
            vec3 color = new vec3(0f, 0f, 0f);
            if (kind < 3.5f)
            {
                // 9. The bark: grooves lengthwise. On the birch, white with marks across.
                float around = abs(uv.X - 0.47f) * 2f;
                float groove = Patches(new vec3(around * 9f, uv.Y * 1.6f, 1f)) * 0.6f + Patches(new vec3(around * 20f, uv.Y * 4f, 5f)) * 0.4f;
                vec3 dark = mix(new vec3(0.06f, 0.04f, 0.03f), new vec3(0.3f, 0.22f, 0.16f), smoothstep(0.25f, 0.75f, groove));
                float mark = smoothstep(0.62f, 0.72f, Patches(new vec3(around * 2.5f, uv.Y * 13f, 2f)));
                vec3 pale = mix(new vec3(0.62f, 0.6f, 0.55f), new vec3(0.07f, 0.06f, 0.06f), mark);
                color = (kind < 2.5f) ? dark : pale;
            }
            else
            {
                // 10. The ground: grass with patches. The cut, earth.
                float patch = Patches(q * 0.8f) * 0.6f + Patches(q * 7f) * 0.4f;
                vec3 grass = mix(new vec3(0.07f, 0.14f, 0.03f), new vec3(0.2f, 0.27f, 0.07f), patch);
                color = (kind < 4.5f) ? grass : new vec3(0.17f, 0.11f, 0.07f) * (0.7f + 0.6f * patch);
            }
            float direct = Saturate(dot(n, light));
            result = color * (sun * (direct * open) + sky * (0.25f + 0.5f * open));
        }

        return new vec4(pow(result, new vec3(0.62f, 0.62f, 0.62f)), 1f);
    }
}
```

Read it in parts:

| Part | What it does |
| --- | --- |
| 2 | A big patch crosses the forest. Where it passes, there is more wind |
| 3 | The three movements, added together |
| 4 | Each leaf goes down to the ground when its turn comes |
| 6 | It draws the twig and removes what is left over with `discard` |
| 7 | Each card changes color on its turn |
| 8 | The light that goes through the leaf: more yellow |
| 9 | Grooves lengthwise, or black marks across |

**Why does the trunk use `high * high`?** A stick stuck in the ground does not bend the same everywhere: almost nothing at the bottom and a lot at the top. When you multiply the height by itself, the curve starts slowly and grows.

**Why does the phase come from the position?** If you used a random number, two neighboring leaves would go in opposite directions and the branch would break. With the position, neighbors move almost the same.

**How do you draw a leaf with maths?** You go along the leaf from 0 to 1. The width is `sin(3.14 * a)`: zero at both ends and greatest in the center. With `pow(a, 0.75)` the widest part gets closer to the stem. You repeat that eight times, turned to one side and the other.

**Why do the leaves shine against the light?** A leaf is thin and lets light through. If the sun is behind it, you see it lighter and more yellow than if it is in front.

![October, November and December](../../assets/blender/trees-autumn.jpg)

### Look at it

1. Choose **Trees** and drag `trees.glb`.
2. Raise `Wind` to 1 and then `Gusts`. Look at how the gust crosses from one tree to another.
3. Set `Wind` to 0.2 and `Flutter` to 1. It is a breeze.
4. Raise `Autumn` very slowly to 1. The pine doesn't change.
5. Turn until the light is behind and move `Backlight`.
6. Change `LeafColor` to pink. Now you have a cherry tree.

![The wind, the autumn and the fall](../../assets/blender/en/see-trees.mp4)

## Common mistakes

| What happens | Why | What to do |
| --- | --- | --- |
| **Skin** shows nothing | The object has no edges | Start with `E` from a point |
| The branch twists | Two points are almost in the same place | `M` and **By Distance** |
| The leaves look like paper | Each card has its own normal | **Data Transfer** |
| There are black leaves in a copy | The modifier was not applied | `Ctrl + A` before copying |
| The trunk moves from the ground | The red is not 0 at the bottom | Paint it black in red |
| All the leaves fall at once | The blue is the same in all of them | Give a blue to each group |

## Challenges

1. Make a willow: branches that go up and then fall to the ground.
2. Make a dead tree without cards. What changes in the silhouette?
3. Draw another leaf in `Twig`: longer, or with five points.
4. Join this chapter with the last one: make the snow cover what looks up.

## Files

- [trees.blend](/assets/blender/files/trees.blend): the three trees and the ground.
- [trees.glb](/assets/blender/files/trees.glb): for the viewer.

## Explain it yourself

You have to make a palm tree. What is its silhouette like, where do the leaves come out, what drawing do you put on the card and which part bends with the wind?
