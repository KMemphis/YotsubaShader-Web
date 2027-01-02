---
title: Wear, breaks and ruins
summary: Wear down a stone, break a column and bring down a wall. Learn to tell what happened, store the corners in the vertices and make moss grow with a shader.
order: 23
part: Environments
---

**The problem:** you want a ruin. You take a building, delete parts at random and drop some stones. The result looks like an unfinished building. What is it missing?

It is missing a story. Each broken thing broke because of something and fell somewhere. Today you wear down a stone, break a column and bring down a wall. At the end, a shader covers everything with moss.

![The same ruin, with the moss growing](../../assets/blender/ruins-moss.jpg)

## Three questions before breaking anything

| Question | In our temple | What you see |
| --- | --- | --- |
| What happened? | An earthquake pushed from the right | The columns all fall to the left |
| How long ago? | Centuries | The old stones have worn edges |
| Who came afterwards? | Nobody | Nobody has picked up the pieces |

With those answers, you no longer decide at random. You have three rules:

- **What is missing above is below.** If the wall is missing ten blocks, there is a pile at its foot.
- **Big things fall close and small things get far.** A heavy block stays where it falls. The chips bounce.
- **What holds weight lasts longer.** The corners and the columns are still standing when the roof is gone.

![A column fallen in a row and a pile at the foot of the wall](../../assets/blender/ruins-falls.jpg)

Look at the column on the ground. Its pieces are in a row, in the order they had when standing, and each break fits the next one. Nobody explains it to you, but you know that it was a column and which way it fell.

## Wearing down and breaking are not the same

| | Wearing down | Breaking |
| --- | --- | --- |
| How long it takes | Centuries | One second |
| Where | On the edges and where people step | Where the stone gives way |
| Shape | Round and soft | With sharp corners |
| Color | Gray, dirty | Light: it is new stone inside |

A believable ruin has both. If everything is rounded, it looks like soap. If everything is broken, it looks as if it happened yesterday.

## A worn stone

1. Add a cube of `1.4`, `0.7`, `0.6` at `0`, `0`, `0.3`. Name it `Stone`. Press `Ctrl + A` and choose **All Transforms**.
2. Go in with `Tab` and press `A`. With `F3`, type `subdivide`. Open the panel below and set **Number of Cuts** to `5`.
3. With `F3`, type `randomize`. In the panel, set **Amount** to `0.03`.
4. Press `A`. With `F3`, type `bisect`, and drag a line that cuts a corner.
5. In its panel, check **Fill** and **Clear Outer**. Go out with `Tab`.

![Subdivide, move the points and cut a corner](../../assets/blender/clips/c23-stone.mp4)

**What does each one do?** `Subdivide` adds points: without them there is nothing to move. `Randomize` moves each one in a different direction. `Bisect` cuts the model with a plane.

**What are Fill and Clear Outer?** The plane leaves two sides. **Clear Outer** deletes the outer one. **Fill** covers the hole.

**Why 0.03?** It is three centimeters on a stone of a meter and a half. With `0.1`, which is what Blender sets, the stone looks like crumpled paper. Wear hardly changes the silhouette.

Make four or five different stones. By turning them, they look like twenty.

## A broken column

Here you don't move the points of the column. You make a **mold of the break** and subtract it.

1. Add a cylinder of `0.84`, `0.84`, `4.6` at `0`, `0`, `2.3`. Name it `Column`.
2. Add a cube of `1.4`, `1.4`, `3` at `0`, `0`, `3.9`, with rotation `0`, `14`, `0`. Name it `Break`. Press `Ctrl + A` and choose **Scale**.
3. Go in with `Tab`. Do `subdivide` with `9` cuts and `randomize` with `0.12`. Go out with `Tab`.
4. Select the column and add a **Boolean**. In **Object**, choose `Break`.
5. Select `Break` and press `H`.

![A crumpled cube breaks the column](../../assets/blender/clips/c23-snap.mp4)

**Why turn the cube 14 degrees?** A column pushed from one side does not split straight. It opens on that side and splinters on the other. The break ends up tilted, and the low side tells where the blow came from.

**Why apply the scale?** `Randomize` measures in the space of the object. Without applying it, it would move more along than across.

**And the other piece?** Duplicate the column, and in its **Boolean** change **Difference** to **Intersect**. You get exactly the part that was missing, and the two breaks fit. Lay it on the ground.

## A wall that falls

A broken wall is not a plane with a zigzag edge. It is made of blocks, and it breaks **along the joints**, because the mortar that holds them is weaker than the stone.

1. Make the wall with blocks of `0.85`, `0.5`, `0.41`, in rows every `0.43`. Move the odd rows by half a block. Join them with `Ctrl + J`.
2. Select the wall and go in with `Tab`. Press `A`, `P` and choose **By Loose Parts**. Go out with `Tab`.
3. Press `A`. With `F3`, type `origin to geometry`.
4. With `F3`, type `randomize transform`. Put `0.02` in the three **Location** and `2` in the three **Rotation**.
5. Select with `Shift` the blocks of a top corner, in the shape of a staircase. Press `X` and choose **Delete**.
6. Select one from the edge. Press `G`, `Y`, `-1.3` and `G`, `Z`, `-2.95`. Turn it with `R`, `X`, `38` and `R`, `Z`, `25`.

![The blocks separate, move a little and fall](../../assets/blender/clips/c23-wall.mp4)

**Why like a staircase?** Each block rests on two. If you remove one, the ones above lose their support. That is why a broken wall always goes down in steps, and a block never stays in the air.

**Why move the origin?** When you separate them, the 56 blocks share the same turning point. If you turned them like that, each one would go around the center of the wall. `Origin to geometry` puts the point of each one at its center.

**Why so little: 2 centimeters and 2 degrees?** It is a wall that is still standing. It only has to stop being perfect.

## Put the ruin together

Now you have the pieces. Place them with the three rules.

1. **The floor.** Slabs of `0.87`, with 3 centimeters between them. Remove one out of ten. Tilt the ones at the edges a little more: the ground gives way there.
2. **What is still standing.** Three columns on one side, with their beam. It is the part that gives height.
3. **What fell.** The column in a row, to the left. A beam with one end on the ground and the other leaning on a column.
4. **The pile.** At the foot of the broken corner. The big blocks inside, the small ones around.
5. **A gap to walk through.** Leave a free path of a meter and a half. The player will see it without you pointing at it.

**Why is the beam leaning?** It is a tilted line in a place full of straight lines. The eye goes to it before anything else. Use it once, close to what you want people to see.

## With shaders: the moss that grows

You could paint the moss on a texture. But then it would always be the same. A shader can decide at each point **whether the moss has already arrived**.

**Where does moss begin?** Think of a real wall. In the corners, because they keep water. Near the ground. On top of things and not under them. And almost never on a recent break.

**What does the shader already know?** The height and which way each point looks. It does not know if a point is in a corner: it only sees that point, not its neighbors. Blender calculates that once and stores it in the color of the vertex.

| Channel | What it stores |
| --- | --- |
| Red | 1 on the breaks |
| Green | 1 in the open air, 0 in a corner |
| Blue | 1 on the earth |

It is called **Ambient Occlusion**. From each point, Blender looks in many directions and counts how many are free.

1. On each object, name its color attribute `Mask`. Paint the stone `00FF00`, the breaks `FFFF00` and the earth `00FFFF`.
2. Add another color attribute, of type **Vertex**. Name it `Color` and leave it selected.
3. Create a material `Mix` and put it on all the objects. In **Shading**, add a **Color Attribute** with `Mask` and a **Separate Color**.
4. Add an **Ambient Occlusion** with **Distance** `1.2`, and a **Combine Color**.
5. Connect red to red and blue to blue. To green, connect **AO**. Take the result to an **Emission**, and that one to the output.
6. In the **Render** tab, choose **Cycles**. In **Bake**, set **Bake Type** to **Emission**. In **Output**, change **Target** to **Active Color Attribute**.
7. Select all the objects with `A` and press **Bake**.

![Blender stores the corners in the vertices](../../assets/blender/clips/c23-bake.mp4)

**Why not in an image?** An image needs a UV that does not repeat, and here there are 275 stones. A corner is something soft: one piece of data per vertex is enough. It is free, because the model already stores that color.

**Why 1.2 meters?** It is how far it looks. With 10 centimeters you only get the joints. With 10 meters, the whole temple is in shadow. One meter is the size of the gaps that matter here.

Connect `Color` to **Base Color** in the final material and export as `ruins.glb`.

Create `Moss.cs`:

```csharp title="Moss.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace BlenderShaders;

public struct MossSettings
{
    public float Grow;      // ui: 0..1 default 0.6
    public float Humidity;  // ui: 0..1 default 0.5
    public float Flowers;   // ui: 0..1 default 0.5
    public float Shine;     // ui: 0..1 default 0.25
    public float Evening;   // ui: 0..1 default 0.5
    public vec4 MossColor;  // ui: color default 0.24,0.42,0.1
}

public class Moss : Scene
{
    [uniform, layout(0, 1)]
    protected MossSettings Settings;

    // One meter in the viewer: 2 / 17.2.
    protected const float Meter = 0.11628f;

    protected static float Random(vec3 p)
    {
        return fract(sin(dot(p, new vec3(127.1f, 311.7f, 74.7f))) * 43758.5453f);
    }

    // Soft patches in space: the eight corners of a cube, mixed.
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

    // From the viewer to the meters of Blender.
    protected static vec3 ToMeters(vec3 p)
    {
        return new vec3(p.X, -p.Z, p.Y) / Meter + new vec3(0f, 0f, 2.844f);
    }

    // When the moss gets to a point: 0 at the beginning, 1 at the end.
    protected static float TurnOf(vec3 q, float upward, float open)
    {
        float shadow = 1f - open;
        float height = Saturate(q.Z / 6f);
        float luck = Patches(q * 0.9f) * 0.6f + Patches(q * 2.6f) * 0.4f;
        return Saturate(0.78f + height * 0.3f - shadow * 0.7f - upward * 0.12f + (luck - 0.5f) * 1.5f);
    }

    [ShaderStage(Stage.Vertex)]
    public Pixel Vertex(VertexIn vertex)
    {
        // 1. The moss has thickness: what has already grown rises a few centimeters.
        vec3 q = ToMeters(vertex.Position);
        float turn = TurnOf(q, 0.5f, vertex.Color.Y);
        float thickness = smoothstep(0f, 0.3f, Settings.Grow * 1.12f - turn) * 0.035f;
        VertexIn copy = vertex;
        copy.Position = vertex.Position + new vec3(0f, thickness * Meter, 0f);
        return Place(copy);
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelIn pixel)
    {
        // 2. What Blender has stored in the vertices.
        vec3 P = pixel.Point;
        vec3 q = ToMeters(P);
        vec3 n = normalize(pixel.Normal);
        float broken = smoothstep(0.3f, 0.7f, pixel.Color.X);
        float open = pixel.Color.Y;
        float earth = smoothstep(0.3f, 0.7f, pixel.Color.Z);

        // 3. The stone: outside, gray and with patches. Inside, light and new.
        float big = Patches(q * 0.7f);
        float medium = Patches(q * 3.1f);
        float fine = Patches(q * 17f);
        float skin = big * 0.45f + medium * 0.35f + fine * 0.2f;
        vec3 oldStone = new vec3(0.42f, 0.4f, 0.36f) * (0.55f + skin * 0.8f);
        vec3 newStone = new vec3(0.72f, 0.64f, 0.5f) * (0.75f + fine * 0.4f);
        vec3 color = mix(oldStone, newStone, broken * 0.85f);
        color = mix(color, new vec3(0.17f, 0.13f, 0.08f) * (0.6f + medium * 0.5f + fine * 0.3f), earth);

        // 4. The lichens: pale patches where the air gets in.
        float lichen = smoothstep(0.66f, 0.72f, Patches(q * 5.3f + new vec3(4f, 7f, 1f))) * open * (1f - earth) * (1f - broken);
        color = mix(color, new vec3(0.62f, 0.6f, 0.42f), lichen * 0.55f);

        // 5. Humidity darkens: the lowest parts and the corners.
        float wet = Settings.Humidity * Saturate(0.35f + (1f - open) * 0.9f - q.Z * 0.08f);
        color = color * (1f - wet * 0.5f);

        // 6. Has the moss arrived? Compare the turn of this point with what has grown.
        float turn = TurnOf(q, max(n.Y, 0f), open) + (fine - 0.5f) * 0.12f + earth * 0.05f;
        float left = Settings.Grow * 1.12f - turn - broken * 0.18f;
        float moss = smoothstep(0f, 0.05f, left);
        float thick = smoothstep(0f, 0.35f, left);

        // 7. The moss inside: small tufts, dark below and light above.
        float tufts = Patches(q * 9f) * 0.5f + Patches(q * 24f) * 0.5f;
        vec3 green = Three(Settings.MossColor);
        vec3 deep = green * 0.16f;
        vec3 bright = green * 0.95f + new vec3(0.04f, 0.04f, 0f);
        vec3 mossTone = mix(deep, bright, tufts * (0.4f + thick * 0.6f));
        mossTone = mix(mossTone, mossTone * new vec3(1.7f, 1.15f, 0.5f), smoothstep(0.4f, 0.8f, medium) * 0.8f);
        color = mix(color, mossTone, moss);
        float stepX = Patches((q + new vec3(0.02f, 0f, 0f)) * 24f) - Patches((q - new vec3(0.02f, 0f, 0f)) * 24f);
        float stepY = Patches((q + new vec3(0f, 0.02f, 0f)) * 24f) - Patches((q - new vec3(0f, 0.02f, 0f)) * 24f);
        n = normalize(n - new vec3(stepX, 0f, -stepY) * (moss * 0.9f));

        // 8. The flowers: one point in each cell, only on thick moss that looks at the sky.
        vec3 cell = floor(q * 9f);
        vec3 center = cell + new vec3(0.3f + 0.4f * Random(cell), 0.3f + 0.4f * Random(cell + new vec3(5f, 1f, 2f)), 0.5f);
        vec2 offset = new vec2(q.X * 9f - center.X, q.Y * 9f - center.Y);
        float blooms = step(1f - Settings.Flowers * 0.45f * smoothstep(0.45f, 0.75f, big), Random(cell + new vec3(2f, 8f, 3f))) * smoothstep(0.25f, 0.5f, left) * step(0.6f, pixel.Normal.Y);
        float petals = smoothstep(0.24f, 0.18f, length(offset) * (1f + 0.35f * cos(atan(offset.Y, offset.X) * 5f))) * blooms;
        float heart = smoothstep(0.09f, 0.06f, length(offset)) * blooms;
        vec3 flowerTone = mix(new vec3(0.85f, 0.82f, 0.95f), new vec3(1f, 0.7f, 0.12f), heart);
        color = mix(color, flowerTone, max(petals, heart));

        // 9. The light: a low sun, the sky, and a little light that goes through the moss.
        vec3 light = ToLightSource();
        vec3 camera = ToCamera(P);
        vec3 sunTone = mix(new vec3(1.15f, 1.12f, 1.05f), new vec3(1.5f, 0.92f, 0.5f), Settings.Evening);
        vec3 skyTone = mix(new vec3(0.42f, 0.5f, 0.6f), new vec3(0.32f, 0.33f, 0.48f), Settings.Evening);
        float direct = max(dot(n, light), 0f);
        float soft = mix(direct, Saturate(dot(n, light) * 0.6f + 0.4f), moss);
        float gap = open * open;
        vec3 result = color * (sunTone * soft * (0.35f + 0.65f * gap) + skyTone * (0.35f + 0.35f * n.Y) * gap);
        float shine = pow(max(dot(n, normalize(light + camera)), 0f), 30f) * wet * (1f - moss);
        result = result + sunTone * (shine * 0.5f);

        // 10. The edge that moves forward shines a little.
        float front = moss * (1f - smoothstep(0f, 0.1f, left));
        result = result + (green * 1.6f + new vec3(0.02f, 0.16f, 0.06f)) * (front * Settings.Shine);
        return new vec4(pow(result, new vec3(0.62f, 0.62f, 0.62f)), 1f);
    }
}
```

Read it in parts:

| Part | What it does |
| --- | --- |
| `TurnOf` | It gives each point a number: when its turn comes. A corner, early. A high beam, late |
| 1 | It raises by 3 centimeters what already has moss |
| 3 | Two stones: the old one outside and the new one on the breaks |
| 5 | Water darkens. Also where there are corners |
| 6 | It compares `Grow` with the turn. What is left over is how thick it is |
| 7 | Light and dark tufts, and a normal that moves with them |
| 8 | Flowers only where the moss is thick and looks at the sky |
| 10 | A lighter line on the edge that moves forward |

**Why a turn and not a yes or a no?** With a yes or a no, you would have a single picture. With a turn you have them all: you move one number, and the moss always moves forward along the same path. This idea works for much more: snow that settles, rust, fire that burns a paper.

**What is the randomness for?** Without it, the edge would follow the exact shape of the corners, and you would see the calculation. The patches make it irregular.

**Why does light go through the moss?** They are very thin leaves. That is why, where there is moss, the part in shadow is never black.

### Look at it

1. Choose **Moss** and drag `ruins.glb`.
2. Take `Grow` to 0 and raise it slowly. Look at where it begins.
3. Move `Humidity`. The stone gets darker from below.
4. Move `Flowers`.
5. Raise `Shine`. The edge of the moss lights up.
6. Change `MossColor` to a dark red. Now it is another plant, and another world.

![The moss moves over the ruin](../../assets/blender/en/see-ruins.mp4)

## Common mistakes

| What happens | Why | What to do |
| --- | --- | --- |
| The ruin looks like an unfinished building | Parts are missing above and there is nothing below | Put on the ground what you removed |
| There is a block that floats | You removed the ones under it | Remove it too |
| The stone looks like crumpled paper | **Amount** is very high | Lower it to 0.03 |
| When you turn the blocks, the wall explodes | They all turn around the same point | `Origin to geometry` before turning |
| The **Bake** says an image is missing | **Target** is still set to **Image Textures** | Choose **Active Color Attribute** |
| The moss comes out the same everywhere | Green is 1 on the whole model | Look at the color in the view: the corners must be dark |

## Challenges

1. Tell another story: a fire. What goes missing first? What color are the walls?
2. Turn the moss into snow. Hint: you only care about which way the point looks.
3. Make the moss grow from a point, for example a fountain. Add the distance to it to the turn.
4. Make `Grow` rise by itself with `Time`, and go back to 0 every twenty seconds.

## Files

- [ruins.blend](/assets/blender/files/ruins.blend): the ruin, with the `Mix` material ready for the **Bake**.
- [ruins.glb](/assets/blender/files/ruins.glb): for the viewer.

## Explain it yourself

A friend has filled their castle with cracks, stones and moss, all spread out evenly. They say that even so it does not look old. What three questions would you ask them?
