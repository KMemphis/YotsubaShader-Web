---
title: "Project: six characters and creatures"
summary: Bring the girl, the tiny being, the owl, the faun, the winged horse and the guardian together in a clearing. Learn to choose a cast, to join pieces from different files and to wake them from stone with a single shader.
order: 50
part: Characters and creatures
---

**The problem:** you have six finished beings. Each one is in its own file, with its own shader and its own number of triangles. Now they have to appear together in one scene: the girl walks into a clearing full of statues, touches the air, and the statues wake up.

A group is not a sum of models. You have to tell them apart at a glance, they have to fit in the same budget and the same light must work for all of them.

![The six, awake](../../assets/blender/six-all.jpg)

## First, the cast

Before you join anything, write one line for each character. If you do not know what one of them does in the scene, you do not need it.

| Who | Height | What makes it different | What it does here |
| --- | --- | --- | --- |
| Girl | 1.43 m | Skirt and short hair | Arrives and wakes them |
| Tiny being | 0.37 m | Acorn hat and cape | Wakes up first |
| Owl | 0.5 m | Two tufts and a round body | Watches from the column |
| Faun | 1.66 m | Horns and goat legs | Will talk to her |
| Horse | 2.2 m | Wings | Will take her far away |
| Guardian | 2.42 m | Branches and leaves | Looks after the clearing |

**Why such different sizes?** Because height is the first thing you see. If all six were equally tall, you would have to walk up to each one to know who it is.

**Why is there no other horse, or a deer?** It would do the same as the first one. Two characters that look alike and do the same thing become one in the player's memory.

## Give them names that make sense

The horse has sixteen objects. In its file, the wings are called `Wing arm` or `Wing covers`. When there are six beings in the same scene, whose is `Wing arm`?

1. Open `wings.blend` and select the pieces of the horse.
2. Press `Ctrl + F2`. **Batch Rename** opens.
3. In **Find** type `Wing`. In **Replace** type `Horse wing`.
4. Press **OK**. At the bottom it says how many names have changed.

![Eight names change at once](../../assets/blender/clips/c50-names.mp4)

Do the same with the others: first the name of the being and then the name of the piece. In the list they stay together, and the code of a game can find them.

## Bring the six

Open `six-start.blend`. The girl and the tiny being are already in the clearing. The other four wait in their collections.

1. Press `Shift + A`, type `collection instance horse` and accept with `Enter`.
2. Place it with `G`, the axis and the number in the table.
3. Repeat with `guardian`, `faun` and `owl`.

| Being | X | Y | Z |
| --- | --- | --- | --- |
| Horse | −1.95 | 0.85 | 0.15 |
| Guardian | 0.1 | 1.35 | 0.15 |
| Faun | 1.85 | 0.3 | 0.15 |
| Owl | 0.98 | 0.1 | 1.03 |

![Four collections enter the clearing](../../assets/blender/clips/c50-place.mp4)

**Where do those positions come from?** From three rules. The big ones go behind and the small ones in front, so that nobody covers anybody. Between one and the next you can see the background. And the girl stays in front, near the center, because the scene is hers.

**Why is the tiny one on a stump?** On the ground, the grass would cover him. The stump lifts him thirty-four centimeters and brings him closer to the girl's eyes.

**And the plinths?** They say that these were statues before anyone explains it. The stump and the girl have no plinth: nobody made her out of stone.

## The silhouette test

Take away the color, the light and the details. Do you still know who each one is?

1. In the list, hide the `Place` collection with the eye.
2. Open the arrow to the right of the view modes.
3. In **Lighting** choose **Flat**.
4. In **Object** choose **Custom** (one color for all).
5. Turn around them and look for the side where they are hardest to read.

![The six in a single color](../../assets/blender/clips/c50-silhouette.mp4)

From the front you can tell them all apart. From the side, the faun stands in front of the guardian and both make a single shape. If the camera is going to pass there, move one of the two.

![The same test in the viewer](../../assets/blender/six-line.jpg)

**What fixes a bad silhouette?** The big shape, not the detail. Open an arm, separate the legs, turn the head or move the ears away from the hair. A cloth with more threads changes nothing here.

## How much can it cost?

On its own, each being could spend as much as it wanted. Together, they add up.

1. Open the arrow next to the two circles, at the top right of the view.
2. Check **Statistics**. Select a piece and read **Triangles**.
3. Add the **Decimate** modifier.
4. Type `0.5` in **Ratio** and look at the shape. Try `0.05` too.

![The guardian with thirty thousand, fifteen thousand and one thousand five hundred](../../assets/blender/clips/c50-budget.mp4)

With half the triangles you notice nothing. With `0.05` there are one thousand five hundred left and the bark loses its furrows. Choose the lowest number where you cannot see the change **from the camera of the game**.

| Being | Before | Now | What was removed |
| --- | --- | --- | --- |
| Girl | 37,500 | 37,500 | Nothing: people look at her the most |
| Tiny being | 47,100 | 33,100 | Triangles of the clothes |
| Owl | 37,300 | 26,400 | Triangles of the body and the beak |
| Faun | 338,400 | 182,500 | Layers of fur |
| Horse | 90,700 | 77,900 | Triangles of the body |
| Guardian | 82,300 | 48,300 | Triangles of the bark |
| **The six** | **633,300** | **405,700** | |

The clearing adds 89,200 more. The total is about 495,000.

**Why does the faun spend so much?** His fur is made of layers, and each layer repeats the skin. With fewer layers the fur is a little less thick. From two meters away you cannot see it.

**And the tiny one?** He spent more than the girl and takes up much less of the screen. Whenever you join pieces, look for that: something small that costs as much as something big.

## One material for the six

Each being had its own table of numbers. The `2` was hair in one and mane in another. To use a single shader, the number has to say two things: **who it is** and **which piece it is**.

```text
number = who × 32 + piece
```

| Who | Number | Piece | Number |
| --- | --- | --- | --- |
| Girl | 0 | Skin | 0 |
| Tiny being | 1 | Eye | 1 |
| Faun | 2 | Hair | 2 |
| Horse | 3 | Cloth | 3 |
| Guardian | 4 | Coat | 4 |
| Owl | 5 | Feather | 5 |
| The clearing | 6 | Horn, hoof or beak | 6 |

The list of pieces goes on up to `14`: bark, leaf, stone, mushroom, small feathers, acorn, body under the feathers and grass.

Try it with `100`. Divide by 32: it fits three times, and four are left over. Three is the horse and four is coat. The shader does that same sum with `floor`.

**Why 32 and not 14?** To have room. If tomorrow you invent a new piece, you give it `15` and you do not change any of the numbers that already exist.

## With shaders: from stone to life

| What you want | What Blender saves | What the shader does |
| --- | --- | --- |
| They are made of stone | What is stone and what is not | A single stone material for all |
| They wake up in order | Nothing: it uses the position | A wave that starts at the girl's hand |
| Fur and leaves grow | The length and the direction | It makes them longer when the wave passes |
| Each one moves in its own way | Who it is | Wings, head and breathing, separately |

### The wave

You need a number for each point that says how long ago it woke up. Think in meters. Measure the path from the hand to the point, and subtract it from how far the wave has gone:

```text
wave = advance − path
```

If it is negative, the wave has not arrived and the point is stone. If it is positive, it has already passed. Close to zero is the edge, and the line of light goes there.

With **Life** at `0.4`, the wave has gone 2.2 meters:

| Being | Path | Advance − path | How it is |
| --- | --- | --- | --- |
| Tiny being | 1.14 m | 1.06 | Awake |
| Owl | 1.85 m | 0.35 | Waking up |
| Faun | 2.58 m | −0.38 | Stone |

Nobody has written the order. It comes from the distance: if you move the faun closer, he wakes up earlier.

**Why is the edge not a perfect circle?** A noise of a few centimeters is added to the result. That way life advances unevenly, and it does not look like a cut.

### A whole body does not move in parts

Color can change point by point. Movement cannot. If the chest of the horse already breathes and its back is stone, the mesh stretches between the two.

That is why there are two numbers. `Wave` measures each point and decides the color. `LifeOf` measures the center of the body and gives **a single value for the whole being**. The wings, the head and the breathing are multiplied by that value.

Export it as `six.glb` and create `Gathering.cs`. It is long, but almost everything comes from earlier chapters:

```csharp title="Gathering.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace BlenderShaders;

public struct GatheringSettings
{
    public float Turn;        // ui: 0..1 default 0.06
    public float Life;        // ui: 0..1 default 1
    public float Width;       // ui: 0..1 default 0.5
    public float Move;        // ui: 0..1 default 0.4
    public float Moss;        // ui: 0..1 default 0.5
    public float Silhouette;  // ui: 0..1 default 0
    public vec4 LifeColor;    // ui: color default 1,0.72,0.28
    public vec4 CoatColor;    // ui: color default 0.6,0.38,0.17
}

public class Gathering : Scene
{
    [uniform, layout(0, 1)]
    protected GatheringSettings Settings;

    protected const float Meter = 0.30769f;
    protected const float GroundLevel = -1.49270f;

    protected static float Random(vec3 p)
    {
        return fract(sin(p.X * 127.1f + p.Y * 311.7f + p.Z * 74.7f) * 4375.5f);
    }

    // Soft patches in space: the eight corners of a cube, mixed.
    protected static float Patches(vec3 p)
    {
        vec3 i = floor(p);
        vec3 f = fract(p);
        vec3 s = f * f * (new vec3(3f, 3f, 3f) - f * 2f);
        float a = mix(Random(i), Random(i + new vec3(1f, 0f, 0f)), s.X);
        float b = mix(Random(i + new vec3(0f, 1f, 0f)), Random(i + new vec3(1f, 1f, 0f)), s.X);
        float c = mix(Random(i + new vec3(0f, 0f, 1f)), Random(i + new vec3(1f, 0f, 1f)), s.X);
        float d = mix(Random(i + new vec3(0f, 1f, 1f)), Random(i + new vec3(1f, 1f, 1f)), s.X);
        return mix(mix(a, b, s.Y), mix(c, d, s.Y), s.Z);
    }

    // It is 1 when the piece is of this kind and 0 in the others.
    protected static float Is(float kind, float number)
    {
        return step(abs(kind - number), 0.5f);
    }

    // 1. The table of the character sheet: height of the feet and height of each one, in meters.
    protected static float Feet(float who)
    {
        float onPlinth = Is(who, 2f) + Is(who, 3f) + Is(who, 4f);
        return Is(who, 1f) * 0.34f + onPlinth * 0.15f + Is(who, 5f) * 1.03f;
    }

    protected static float Height(float who)
    {
        float two = Is(who, 0f) * 1.43f + Is(who, 1f) * 0.37f + Is(who, 2f) * 1.66f;
        return two + Is(who, 3f) * 2.2f + Is(who, 4f) * 2.42f + Is(who, 5f) * 0.5f + Is(who, 6f);
    }

    // 2. Where each one is, to know when life reaches the whole body.
    protected static vec3 Place(float who)
    {
        vec3 a = new vec3(0.8500f, -0.9927f, 1.2846f) * Is(who, 1f) + new vec3(1.9000f, -0.4927f, -0.0654f) * Is(who, 2f);
        vec3 b = new vec3(-1.9000f, -0.1927f, -0.6154f) * Is(who, 3f) + new vec3(0.1500f, -0.1927f, -1.1155f) * Is(who, 4f);
        return a + b + new vec3(1.0300f, -0.1927f, 0.1346f) * Is(who, 5f);
    }

    // 3. The wave starts at the girl's hand. It returns meters: negative, still stone. Positive, it has already passed.
    protected float Wave(vec3 meters)
    {
        vec3 hand = new vec3(-0.2800f, -0.8127f, 1.2846f);
        float path_ = length(meters - hand);
        float noise_ = (Patches(meters * 9f) - 0.5f) * 0.3f + (Patches(meters * 31f) - 0.5f) * 0.1f;
        return Settings.Life * 6f - 0.2f - path_ + noise_;
    }

    protected float LifeOf(float who)
    {
        float path_ = length(Place(who) - new vec3(-0.2800f, -0.8127f, 1.2846f));
        float arrives = smoothstep(0.3f, 1.3f, Settings.Life * 6f - 0.2f - path_);
        return max(arrives, Is(who, 0f));
    }

    protected static vec3 Rotate(vec3 v, vec3 axis_, float angle)
    {
        float c = cos(angle);
        return v * c + cross(axis_, v) * sin(angle) + axis_ * (dot(axis_, v) * (1f - c));
    }

    // 4. The fur comes out of the skin: its length also depends on life.
    protected static vec3 Growth(vec3 normal, vec3 strand, float length_, float layer)
    {
        return (normal * 0.5f + strand * (0.85f * layer)) * (length_ * 0.027f * layer * Meter);
    }

    protected static float HasHair(vec3 root, float layer)
    {
        vec3 p = root * 360f;
        vec3 cell = floor(p);
        float random_ = Random(cell);
        vec3 center = new vec3(0.3f + 0.4f * random_, 0.3f + 0.4f * fract(random_ * 7.7f), 0.3f + 0.4f * fract(random_ * 13.3f));
        float measures = 0.45f + 0.55f * fract(random_ * 31.7f);
        float thickness = 0.62f * (1f - 0.75f * layer / measures);
        return step(length(fract(p) - center), thickness) * step(layer, measures);
    }

    protected static vec3 PaintEye(vec3 n, vec3 front, vec3 iris, float wide)
    {
        vec3 right_ = normalize(cross(new vec3(0f, 1f, 0f), front));
        vec3 upward = cross(front, right_);
        float x = dot(n, right_);
        float y = dot(n, upward);
        float r = sqrt(x * x + y * y);
        float pupil = smoothstep(wide, wide + 0.07f, r);
        vec3 color = iris * (1.3f - 0.8f * smoothstep(0.35f, 0.85f, r)) * pupil;
        return mix(color, new vec3(0.012f, 0.009f, 0.008f), smoothstep(0.72f, 0.9f, r));
    }

    [ShaderStage(Stage.Vertex)]
    public MeshPixel Vertex(MeshVertex vertex)
    {
        float number = vertex.Uv1.X + 0.001f;
        float other = 1f - vertex.Uv1.Y;
        float who = floor(number / 32f);
        float kind = floor(number - who * 32f);
        float value = Saturate((number - who * 32f - kind) / 0.9f);
        float alive = LifeOf(who) * (1f - Is(who, 6f));
        vec2 uv = new vec2(vertex.Uv.X, 1f - vertex.Uv.Y);
        vec3 read_ = Three(vertex.Color) * 2f - new vec3(1f, 1f, 1.001f);
        vec3 strand = normalize(read_);
        vec3 place = vertex.Position;
        vec3 normal = vertex.Normal;
        float life = Saturate(Wave(place / Meter) * 2f);

        // 5. The coat and the leaves wait for the wave to pass.
        place = place + Growth(normal, strand, value * life, other) * Is(kind, 4f);
        place = place - strand * (uv.Y * 0.1f * (1f - life) * Meter * Is(kind, 8f));
        float grass = Is(kind, 14f);
        float heightHere = place.Y / Meter - GroundLevel;
        place.Y = place.Y - heightHere * (0.75f - 0.75f * life) * Meter * grass;
        place.X = place.X + sin(Data.Time * 2.2f + place.X * 7f) * 0.3f * heightHere * heightHere * Meter * grass * life;

        // 6. The wing of chapter 48: it turns around the shoulder and the tip arrives late.
        float isWing = Is(who, 3f) * (Is(kind, 5f) + Is(kind, 11f) + Is(kind, 13f));
        vec3 back_ = new vec3(-1.9460f, 0.1273f, -0.6540f) * Meter;
        vec3 front = new vec3(0.7660f, 0.0000f, 0.6428f);
        vec3 sideways = new vec3(0.6428f, 0.0000f, -0.7660f);
        float side = mix(-1f, 1f, step(0f, dot(place - back_, sideways)));
        vec3 shoulder = back_ + sideways * (side * 0.1f * Meter);
        float beat = sin(Data.Time * 2.4f - value * 1.3f) * 0.34f - 0.14f;
        float angle = beat * Settings.Move * alive * (0.45f + 0.75f * value) * side;
        place = mix(place, shoulder + Rotate(place - shoulder, front, angle), isWing);
        normal = mix(normal, Rotate(normal, front, angle), isWing);

        // 7. The owl turns its head, waits and comes back. The body stays still.
        vec3 neck = new vec3(1.0300f, -0.1927f, 0.1346f) * Meter;
        float head = smoothstep(0.27f, 0.34f, heightHere - Feet(5f)) * Is(who, 5f);
        float wait_ = smoothstep(-0.25f, 0.25f, sin(Data.Time * 0.9f)) * 2f - 1f;
        float turn_ = wait_ * 1.1f * head * alive * step(0.01f, Settings.Move);
        vec3 upward = new vec3(0f, 1f, 0f);
        vec3 axis_ = new vec3(neck.X, 0f, neck.Z);
        place = mix(place, axis_ + Rotate(place - axis_, upward, turn_), Is(who, 5f));
        normal = mix(normal, Rotate(normal, upward, turn_), Is(who, 5f));

        // 8. They all breathe and sway. The big ones, slowly, as in chapter 49.
        float height_ = Height(who);
        float rises = (heightHere - Feet(who)) * (1f - Is(who, 6f));
        float rhythm = 3.4f / sqrt(height_);
        float sway = sin(Data.Time * rhythm + who * 1.7f) * 0.05f * rises * rises / height_;
        float breath = sin(Data.Time * rhythm * 2f + who) * 0.006f * rises;
        place = place + new vec3(sway, breath, 0f) * (Settings.Move * alive * Meter);

        vec4 world = Data.World * new vec4(place, 1f);
        MeshPixel pixel;
        pixel.Screen = Data.ViewProjection * world;
        pixel.Point = Three(Data.World * new vec4(vertex.Position, 1f));
        pixel.Normal = Three(Data.World * new vec4(normal, 0f));
        pixel.Uv = uv;
        pixel.Color = vertex.Color;
        pixel.Sides = new vec2(number, other);
        return pixel;
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(MeshPixelIn pixel)
    {
        vec3 P = pixel.Point;
        vec3 eye = ToCamera(P);
        float turnAngle = Settings.Turn * 6.2832f;
        vec3 light = normalize(new vec3(sin(turnAngle), 0.75f, cos(turnAngle)));
        float number = pixel.Sides.X;
        float who = floor(number / 32f);
        float kind = floor(number - who * 32f);
        float value = Saturate((number - who * 32f - kind) / 0.9f);
        float other = pixel.Sides.Y;
        vec2 uv = pixel.Uv;
        vec3 meters = P / Meter;
        float open = pixel.Color.W;
        float isHair = Is(kind, 2f);
        float isCoat = Is(kind, 4f);
        float isFeather = Is(kind, 5f) + Is(kind, 11f);
        float isLeaf = Is(kind, 8f) + Is(kind, 14f);
        float isStone = Is(kind, 9f) * (1f - Is(floor(value * 3f + 0.5f), 2f)) * step(0.1f, value);
        float isGround = Is(kind, 9f) * step(value, 0.1f);
        float isStump = Is(kind, 9f) * step(0.5f, value);
        vec3 n = normalize(pixel.Normal);
        vec3 read_ = Three(pixel.Color) * 2f - new vec3(1f, 1f, 1.001f);
        vec3 strand = normalize(read_);

        // 9. How long ago the wave passed this point. The girl was never made of stone.
        float wave = mix(Wave(meters), 9f, Is(who, 0f));
        float life = smoothstep(0f, 0.08f + 0.6f * Settings.Width, wave);

        float layer = other * isCoat;
        float lock_ = Patches(new vec3(uv.X * 11f, other * 57f, uv.Y * 1.5f));
        float edge_ = abs(uv.X - 0.5f) * 2f;
        float tip = max(smoothstep(0.55f, 1.05f, edge_), smoothstep(0.55f, 1.05f, uv.Y));
        float animal_ = smoothstep(0.12f, 0.42f, uv.X + (Patches(new vec3(meters.X * 46f, meters.Y * 13f, meters.Z * 46f)) - 0.5f) * 0.3f);
        float missing = step(HasHair(meters, layer), 0.5f) + step(animal_, layer * 0.9f + 0.05f) + step(wave, 0.02f);
        float noLeaf = Is(kind, 8f) * step(wave, 0.05f);
        if ((layer > 0.01f && missing > 0.5f) || (isHair > 0.5f && lock_ < tip - 0.02f) || noLeaf > 0.5f)
        {
            discard();
        }

        n = n * mix(1f, mix(-1f, 1f, step(0f, dot(n, eye))), max(max(isHair, isFeather), max(isLeaf, step(who, 1.5f))));
        float large_ = Patches(meters * 5f);
        float fine = Patches(meters * 60f);

        // 10. Skin, cloth, coat, feather, horn and bark: one color for each kind, and sometimes another for each character.
        vec3 skin = new vec3(0.56f, 0.3f, 0.2f) * (Is(who, 0f) + Is(who, 1f));
        vec3 blush = new vec3(skin.X, skin.Y * 0.52f, skin.Z * 0.52f);
        skin = mix(skin, blush, Saturate(pixel.Color.X * 0.6f + pixel.Color.Y * 0.8f) * step(0.9f, pixel.Color.Z));
        float piece = floor(value * 8f + 0.5f);
        vec3 waistcoat = mix(new vec3(0.3f, 0.085f, 0.04f), new vec3(0.06f, 0.13f, 0.1f), Is(who, 2f));
        vec3 cloth = new vec3(0.52f, 0.47f, 0.38f) * Is(piece, 0f) + new vec3(0.055f, 0.15f, 0.2f) * Is(piece, 1f) + new vec3(0.36f, 0.05f, 0.045f) * Is(piece, 2f);
        cloth = cloth + new vec3(0.15f, 0.1f, 0.055f) * Is(piece, 3f) + waistcoat * Is(piece, 4f) + new vec3(0.11f, 0.21f, 0.05f) * Is(piece, 5f);
        cloth = cloth + new vec3(0.14f, 0.13f, 0.125f) * Is(piece, 6f) + new vec3(0.12f, 0.055f, 0.025f) * Is(piece, 7f) + new vec3(0.7f, 0.45f, 0.16f) * Is(piece, 8f);
        cloth = cloth * (0.82f + 0.36f * fine);

        vec3 horse = Three(Settings.CoatColor) * (0.72f + 0.5f * Patches((meters - strand * dot(meters, strand) * 0.85f) * 170f));
        horse = mix(horse, horse * 0.14f, Saturate(uv.X * 2f - 1f));
        vec3 brown = new vec3(0.24f, 0.13f, 0.065f);
        vec3 faunSkin = mix(new vec3(0.5f, 0.285f, 0.19f), brown, smoothstep(0f, 0.3f, uv.X) * 0.45f);
        vec3 faun = mix(faunSkin, brown * ((0.45f + 0.9f * layer) * (0.75f + 0.5f * Random(floor(meters * 360f)))), animal_);
        vec3 coat = mix(faun, horse, Is(who, 3f));

        vec3 mane = new vec3(0.17f, 0.065f, 0.022f) * Is(who, 0f) + new vec3(0.45f, 0.4f, 0.33f) * Is(who, 1f) + brown * 0.8f * Is(who, 2f) + Three(Settings.CoatColor) * 0.9f * Is(who, 3f);
        mane = mane * ((0.45f + 0.65f * uv.Y) * (0.7f + 0.6f * lock_));

        float shaft = smoothstep(0.1f, 0.04f, edge_) * smoothstep(1f, 0.7f, uv.Y);
        float barbs = sin(uv.Y * 60f - edge_ * 11f + other * 6f) * 0.5f + 0.5f;
        float band = smoothstep(0.35f, 0.65f, sin(uv.Y * 11f + other * 2f) * 0.5f + 0.5f);
        vec3 owl = mix(new vec3(0.33f, 0.21f, 0.11f), new vec3(0.09f, 0.05f, 0.028f), band * 0.45f);
        vec3 pale = Three(Settings.CoatColor) * 1.1f;
        float ending = smoothstep(0.55f, 0.9f, value) * smoothstep(0.35f, 0.75f, uv.Y) * Is(kind, 5f);
        vec3 flight = mix(pale, pale * 0.05f, ending);
        vec3 feather = mix(owl, flight, Is(who, 3f));
        feather = feather * ((0.55f + 0.5f * uv.Y) * (0.8f + 0.24f * barbs) * (0.8f + 0.25f * other)) + feather * (shaft * 0.4f);

        vec3 horn = mix(new vec3(0.09f, 0.07f, 0.055f), new vec3(0.28f, 0.22f, 0.15f), value) * (0.7f + 0.5f * fine);
        float grainLine = Patches(new vec3(meters.X * 60f, meters.Y * 8f, meters.Z * 60f));
        vec3 bark = new vec3(0.2f, 0.13f, 0.08f) * ((0.55f + 0.9f * grainLine) * (1f - 0.72f * smoothstep(0.42f, 0.85f, uv.X)));
        float rings = sin(uv.X * 70f + large_ * 3f) * 0.5f + 0.5f;
        vec3 stump = mix(new vec3(0.15f, 0.1f, 0.065f) * (0.5f + grainLine), new vec3(0.4f, 0.28f, 0.16f) * (0.7f + 0.35f * rings), step(0.985f, uv.Y));
        float vein = smoothstep(0.1f, 0.03f, edge_);
        vec3 leaf = mix(new vec3(0.07f, 0.14f, 0.02f), new vec3(0.24f, 0.3f, 0.06f), other) * (0.55f + 0.6f * uv.Y) * (1f + 0.5f * vein);
        float spot = smoothstep(0.62f, 0.68f, Patches(meters * 62f));
        vec3 capTop = mix(new vec3(0.5f, 0.05f, 0.025f), new vec3(0.75f, 0.7f, 0.6f), spot);
        vec3 mushroom = mix(new vec3(0.62f, 0.55f, 0.43f), capTop, step(0.5f, value) * step(0.81f, uv.Y));
        vec3 acorn = new vec3(0.24f, 0.13f, 0.055f) * (0.9f + 0.4f * sin(uv.X * 150f) * sin(uv.Y * 44f));
        vec3 meadow = mix(new vec3(0.085f, 0.13f, 0.03f), new vec3(0.17f, 0.15f, 0.06f), smoothstep(0.35f, 0.7f, large_)) * (0.7f + 0.6f * fine);

        vec3 living = skin * Is(kind, 0f) + cloth * Is(kind, 3f) + coat * isCoat + mane * isHair + feather * isFeather + horn * Is(kind, 6f) + bark * Is(kind, 7f) + leaf * isLeaf;
        vec3 down_ = mix(owl, pale, Is(who, 3f)) * 0.7f;
        living = living + stump * isStump + mushroom * Is(kind, 10f) + acorn * Is(kind, 12f) + down_ * Is(kind, 13f) + meadow * isGround;

        // 11. The eyes look where each body looks.
        float lookTurn = Is(who, 0f) * 0.454f - Is(who, 1f) * 0.244f - Is(who, 2f) * 0.28f - Is(who, 5f) * 0.14f;
        float sign_ = (other * 2f - 1f) * (Is(who, 3f) * 5f + 0.24f);
        vec3 looks = normalize(new vec3(sin(lookTurn) + sign_ * 0.12f * (1f - Is(who, 0f) - Is(who, 1f)), 0.03f, cos(lookTurn)));
        vec3 iris = new vec3(0.1f, 0.05f, 0.02f) * (Is(who, 0f) + Is(who, 3f)) + new vec3(0.05f, 0.16f, 0.24f) * Is(who, 1f) + new vec3(0.55f, 0.28f, 0.04f) * (Is(who, 2f) + Is(who, 5f)) + new vec3(0.9f, 0.5f, 0.1f) * Is(who, 4f);
        living = living + PaintEye(n, looks, iris, 0.45f) * Is(kind, 1f);

        // 12. The stone: the same for all. Veins, rain stains and moss on what looks up.
        float crack = abs(Patches(meters * 3.2f + new vec3(large_, fine * 0.2f, large_)) - 0.5f);
        vec3 stone = new vec3(0.34f, 0.33f, 0.3f) * (0.75f + 0.3f * large_ + 0.2f * fine) * (0.72f + 0.28f * smoothstep(0f, 0.05f, crack));
        vec3 dry = mix(new vec3(0.2f, 0.17f, 0.11f), new vec3(0.13f, 0.115f, 0.085f), large_) * (0.7f + 0.6f * fine);
        vec3 before_ = mix(stone, dry, isGround + Is(kind, 14f));
        before_ = mix(before_, living, isStump + Is(kind, 10f));
        float damp = n.Y * 0.45f + 0.75f * large_ + 0.2f * fine;
        float moss = smoothstep(1.2f - 0.6f * Settings.Moss, 1.32f - 0.6f * Settings.Moss, damp) * step(0.01f, Settings.Moss) * (1f - isGround) * (1f - isLeaf);
        vec3 green = new vec3(0.09f, 0.135f, 0.03f) * (0.6f + 0.8f * fine);
        before_ = mix(before_, green, moss);
        vec3 stays = mix(before_, living, 1f - isStone);
        vec3 color = mix(before_, stays, life);

        // 13. The light, the same for the six. Only what is alive and thin lets it through.
        float straight = dot(n, light);
        float light_ = Saturate((straight + 0.14f) / 1.14f);
        float lets = (0.28f * Is(kind, 0f) + 0.5f * isLeaf + 0.4f * isFeather) * life;
        float through = Saturate(straight * 0.4f + 0.6f) * lets * 0.5f;
        float shade = 0.16f + 0.84f * open;
        vec3 direct = new vec3(1.25f, 1.2f, 1.1f) * (light_ * shade) + new vec3(0.9f, 0.5f, 0.3f) * (through * shade);
        vec3 ambient = new vec3(0.25f, 0.29f, 0.36f) * ((0.6f + 0.4f * n.Y) * open);
        vec3 halfway = normalize(light + eye);
        float cross_ = dot(strand, halfway);
        float hairShine = pow(sqrt(max(1f - cross_ * cross_, 0f)), 40f) * (isHair * 0.8f + isCoat * 0.25f + isFeather * 0.2f) * light_ * life;
        float glint = pow(Saturate(dot(n, halfway)), 300f) * 1.4f * Is(kind, 1f) * life + pow(Saturate(dot(n, halfway)), 24f) * 0.1f * (Is(kind, 6f) + Is(kind, 10f));
        vec3 result = color * (direct + ambient) + (color * 1.4f + new vec3(0.03f, 0.03f, 0.03f)) * hairShine + new vec3(glint, glint, glint) * shade;

        // 14. The front of the wave: a line of light, and a glow on what has just woken up.
        float line_ = smoothstep(-0.03f, 0.02f, wave) * smoothstep(0.07f, 0.02f, wave);
        float heat = smoothstep(-0.02f, 0.05f, wave) * smoothstep(0.7f, 0f, wave);
        float running = step(0.001f, Settings.Life);
        result = result + Three(Settings.LifeColor) * ((line_ * 1.3f + heat * 0.12f) * running * (1f - 0.6f * isStone));
        result = result * 1.35f / (result * 0.55f + new vec3(1f, 1f, 1f));
        vec3 final_ = pow(result, new vec3(0.4545f, 0.4545f, 0.4545f));

        // 15. The silhouette test: a single color for all and no detail.
        float isBeing = step(who, 5.5f);
        vec3 plain_ = mix(new vec3(0.1f, 0.105f, 0.13f), new vec3(0.93f, 0.9f, 0.84f), isBeing);
        return new vec4(mix(final_, plain_, Settings.Silhouette), 1f);
    }
}
```

**Why does the girl not change?** In the fragment, her wave is always `9`. It is a positive and large number: for her, the wave passed long ago.

**How does a leaf turn into stone?** It does not. A statue with thousands of thin leaves does not look like stone. The shader hides them, and they grow when the wave passes.

![Stone, half awake and alive](../../assets/blender/six-wave.jpg)

### Look at it

1. Choose **Gathering** and drag in `six.glb`.
2. Raise **Silhouette** to `1`. Do you recognize them all? Go back to `0`.
3. Lower **Life** to `0` and raise it slowly to `1`. Say out loud the order in which they wake up.
4. Stop at `0.46` and get close to the faun. Look for the fur that starts to come out.
5. Change **Width**. Do you prefer a life that arrives all at once or little by little?
6. With **Life** at `1`, raise **Move**. The guardian sways more slowly than the tiny one.
7. Choose another **LifeColor** and repeat the awakening.

![Silhouette, wave and movement](../../assets/blender/en/see-six.mp4)

![The horse, the guardian halfway and the faun alive](../../assets/blender/six-near.jpg)

## Common mistakes

| What you see | Why | How to fix it |
| --- | --- | --- |
| A being shows up huge or tiny | Its file used another scale | Apply the scale in its file and bring the collection again |
| The collection lands far from where you put it | Its zero point is not at its feet | Change the point in **Object** ▸ **Collection** |
| The hair comes out with the color of cloth | Two pieces share a number | Check the table: who times 32, plus the piece |
| A body breaks when it wakes up | Each point moves at its own time | Use a single value for the whole body |
| The tip of the wing is still stone | The wave does not reach that far | Measure the farthest point and increase the advance |
| Two beings get mixed up | Their silhouettes touch | Separate one or change its pose |

## Challenges

1. Swap the faun for the deer of chapter 48. Does it pass the silhouette test?
2. Make the wave start at the guardian. You only have to change one point.
3. Make them turn back into stone, starting with the farthest one.
4. Leave one being asleep. What story does that tell?
5. Bring the total down to 250,000 triangles without it showing from the first picture.

## Files

- [six-start.blend](/assets/blender/files/six-start.blend): the clearing, the girl, the tiny being and four collections ready to place. It has fewer triangles, so that it runs fast.
- [six.blend](/assets/blender/files/six.blend): the six, placed and with their data.
- [six.glb](/assets/blender/files/six.glb): for the viewer.

## Explain it yourself

Explain why color uses a number for each point and movement uses one for each body. Then say which number comes out for the eye of the owl.

## What you can already do

You have finished the characters. You can measure a body, make a face, hands, hair and clothes, and change proportions to have different people. You can build animals, mix two into one, and make fur, feathers, wings and horns. And you can bring them together with a single scale, a single material and a budget.

They are still missing something: the girl cannot raise an arm and the faun cannot take a step. Movement comes next, and it starts in chapter 51 with the bones.
