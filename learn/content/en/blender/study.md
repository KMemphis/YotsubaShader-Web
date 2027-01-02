---
title: "Project: a furnished study"
summary: Gather everything you have made into one room, give it a single color image and another one for shadows, and make the sun reveal the dust and a book write itself.
order: 16
part: Foundations
---

**The problem:** you have a lantern, a telescope, an armchair, a clock, a globe, a chest and several books. Each one is in its own file, with its own materials. On their own they tell nothing. And if you take them to a game like that, it's more than a hundred objects and more than ten materials for a single room.

In this project you make the room, bring in the pieces and turn them into one model with one material. Then you give it light, dust and writing with a shader.

![The finished study](../../assets/blender/study-final.jpg)

You need the pieces from the earlier chapters. If one is missing, it's at the end, under **Files**. Keep them all in the same folder.

## Before you start: who lives here?

A room with furniture placed at random looks like a shop. Before modeling, answer three questions.

| Question | Answer here | What it changes |
| --- | --- | --- |
| Who uses it? | Someone who studies the stars | Telescope, star chart, globe |
| What were they doing? | They were writing at night and stepped out | Open book, lantern on the desk |
| Where does a visitor look? | At the desk, which gets the sun | The window points that way |

**Why only two walls?** Because it's a set that you look at from outside. In a game where you walk into the room you would make all four and the ceiling. That comes in chapter 19.

Everything is in real meters. A door is 2 meters tall, a desk 0.75 and a seat 0.45. If you respect that, the pieces you made ten chapters ago fit without touching them.

## The floor and the walls

1. Start with a new file and delete what comes in it.
2. Add a `mesh cube` and give it the size of a plank: `4`, `0.336`, `0.08`. Put it at `0`, `-1.53`, `-0.04`. Apply the scale and call it `Floor`.
3. Give it a **Bevel** of `0.006` with `2` segments.
4. Add an **Array** with **Count** at `10` and **Offset** at `0`, `0.34`, `0`.
5. Add two more cubes for the walls. Look at their sizes in the table.

![The planks and the two walls](../../assets/blender/clips/c16-floor.mp4)

| Name | Size | Position |
| --- | --- | --- |
| `WallLeft` | `0.15`, `3.4`, `2.8` | `-2.075`, `0`, `1.4` |
| `WallBack` | `4.15`, `0.15`, `2.8` | `-0.075`, `1.775`, `1.4` |

**Why is the plank 0.336 and repeated every 0.34?** Because the 4 missing millimeters are the gap between two planks. One very thin dark line is enough for it to read as wood.

**Why is the floor at -0.04?** Because it is 0.08 tall and its center is in the middle. That way, the top sits at 0. Anything you place at height 0 will be resting on it.

## The window

1. Add a cube of `0.5`, `1.2`, `1.4` at `-2.075`, `-0.1`, `1.6`. Call it `Cut`. It goes through the wall.
2. Select `WallLeft` and give it a **Boolean**. With the eyedropper, click `Cut`.
3. Select `Cut` and press `H` to hide it. The opening appears.
4. Search for `mesh plane`. Two results come up: go down to the second one and press `Enter`.
5. Make it `1.4` by `1.2`, put it at `-2.05`, `-0.1`, `1.6` and rotate it `0`, `90`, `0`. Apply the scale and call it `Window`.
6. Go in with `Tab`. With `Ctrl + R`, add one vertical cut and two horizontal ones.
7. Come out and give it a **Wireframe**, with **Thickness** at `0.06`. Tick **Boundary**.

![The opening and the window frame](../../assets/blender/clips/c16-window.mp4)

**Why Wireframe?** It turns every edge into a bar. The frame comes out of six drawn faces, and if tomorrow you want three panes per row, you add a cut and that's it.

The trims are missing. A wall that touches the floor with nothing in between looks like paper. Add these five cubes, with a **Bevel** of `0.008`:

| Name | Size | Position |
| --- | --- | --- |
| `Sill` | `0.26`, `1.36`, `0.05` | `-2.03`, `-0.1`, `0.875` |
| `SkirtBack`, skirting | `4`, `0.03`, `0.16` | `0`, `1.685`, `0.08` |
| `SkirtLeft`, skirting | `0.03`, `3.4`, `0.16` | `-1.985`, `0`, `0.08` |
| `BeamBack` | `4.15`, `0.1`, `0.14` | `-0.075`, `1.65`, `2.73` |
| `BeamLeft` | `0.1`, `3.4`, `0.14` | `-1.95`, `0`, `2.73` |

## One single color image

**Why one image for the whole room?** Every time the game changes material, it has to stop and get the next one ready. With ten materials, it stops ten times. With just one, and everything joined, it draws the whole room in one go.

An image shared by many pieces is called an **atlas**. Download [study-atlas.png](/assets/blender/files/study-atlas.png).

![The atlas: four rows of colors, the chest and the map](../../assets/blender/study-atlas-map.jpg)

The top half is squares of one plain color. Below are the two images you already painted: the chest and the map of the globe.

| Row | What it holds |
| --- | --- |
| First | Woods |
| Second | Metals |
| Third | Fabrics, wall and paper |
| Fourth | Things that give light |

The order matters. Later on, the shader will know what each thing is made of just by looking at the row.

1. Select the floor. Create a material called `Study`.
2. On the dot of **Base Color**, choose **Image Texture**. Press **Open** and find the atlas.
3. Go to **UV Editing**. With everything selected, `Shift + right click` on the light wood square, the third one in the first row. The cursor goes there.
4. Press `Shift + S` and then `8`, **Selected to Cursor**. Every face falls on that point.
5. Select the walls and, last, the floor. Press `Ctrl + L` and **Link Materials**. Now they share the material.
6. With both walls in edit mode, take them to the wall color, the fifth one in the third row.

![The color of the floor and the walls](../../assets/blender/clips/c16-atlas.mp4)

**Can you put the whole UV on one point?** Yes, if you want a plain color. The point falls in the middle of the square, so it never mixes with the one beside it. What it can't have is a drawing. The shader will add the wood grain.

Do the same with the trims: `Ctrl + L` for the material, and the dark color, the second one in the first row. Make `Cut` visible for a moment with the eye in the list, and give it the material and the wall color too. The inside of the opening comes from it.

## The bookcase

1. Add a cube of `0.04`, `0.32`, `2.1` at `0.57`, `1.53`, `1.05`. It's the side, `Side`.
2. Give it an **Array** of `2` with **Offset** `1.26`, `0`, `0`.
3. Add the shelf: `1.24`, `0.3`, `0.03` at `1.2`, `1.53`, `0.1`. Call it `Shelf`.
4. Give it an **Array** of `6` with **Offset** `0`, `0`, `0.38`.

![The sides and the shelves](../../assets/blender/clips/c16-case.mp4)

Add the back, the cornice and the base. Put the sides, the cornice and the base in dark wood. Put the shelves and the back in the first wood.

| Name | Size | Position |
| --- | --- | --- |
| `CaseBack` | `1.26`, `0.02`, `2.1` | `1.2`, `1.68`, `1.05` |
| `Cornice` | `1.4`, `0.37`, `0.07` | `1.2`, `1.52`, `2.13` |
| `Foot` | `1.34`, `0.3`, `0.085` | `1.2`, `1.53`, `0.0425` |

## Bring a piece from another file

**Append** copies something from another `.blend` into yours. The copy is yours: if you change it, the original never knows.

1. Press `F3` and search for `append`.
2. Go into `book.blend` with a double click. A `.blend` opens like a folder.
3. Go into `Object`, choose `Book` and press **Append**.
4. Click the book. It arrives selected, but it isn't the active object yet, and the numbers you type would go to another one.
5. Stand it up, with rotation `90`, `0`, `90`, at `0.61`, `1.5`, `0.225`.
6. Duplicate it with `Shift + D`, put it beside the first and change its scale: `1`, `1.1`, `1.3`.

![A book that comes from another file](../../assets/blender/clips/c16-book.mp4)

Make a row of 14 books. Vary the height between 0.85 and 1.25 and the thickness between 0.7 and 1.3. Make six with different colors, link the `Study` material and take each one to its square. The other eight are copies of those six with `Alt + D`.

Now fill the shelves:

1. In the list of objects, search for `book`. Put the mouse over it and press `A`. They are all selected.
2. With the mouse over the view, press `Alt + D`, `X`, `0.607` and `Enter`. Now there are two rows.
3. Repeat with `Z` and a multiple of `0.38`, which is the distance between shelves.

![The shelves fill up](../../assets/blender/clips/c16-rows.mp4)

**Why Alt + D and not Shift + D?** Because `Alt + D` doesn't copy the mesh: it shares it. There are 98 books and only 6 meshes. The file weighs less, and if you fix one, every copy is fixed.

**Doesn't the repetition show?** If you leave gaps, no. Leave one shelf half empty for the clock. A bookcase that is completely full looks like a picture stuck on.

## Bring a whole piece of furniture

The armchair is three objects. If you bring them one by one, you have to move all three. Bring its collection.

1. Search for `append` and go into `armchair.blend`.
2. Go into `Collection` and choose `Collection`.
3. On the right, tick **Instance Collections**.
4. Press **Append**. Click the armchair and call it `Armchair`.
5. Put it at `1`, `-0.3`, `0.02` and rotate it `-42` in Z.

![The armchair comes in as one piece](../../assets/blender/clips/c16-chair.mp4)

Bring the other pieces the same way:

| File | Position | Rotation in Z |
| --- | --- | --- |
| `desk-wood` | `-0.35`, `1.3`, `0` | `0` |
| `globe` | `-0.83`, `1.36`, `0.75` | `-30` |
| `open-book-final` | `-0.3`, `1.14`, `0.75` | `6` |
| `writing-set-final` | `-0.02`, `1.42`, `0.75` | `-8` |
| `lantern-colors` | `0.24`, `1.18`, `0.75` | `20` |
| `clock-final` | `1.52`, `1.5`, `0.878` | `0` |
| `telescope-final` | `-1.2`, `-0.5`, `0` | `190` |
| `hanging-lantern-final` | `-1.63`, `1`, `1.5` | `0` |

The chest is different. Its file also keeps the pieces you baked it with, and you don't want them. Bring only the `Chest` object, like the book. Put it at `-1.55`, `1.36`, `0.315` with rotation `8`. It's at 0.315 because its origin point isn't at the bottom.

Three details are left that you can do without help:

- **The rug:** four very low cylinders at `0.45`, `-0.45`. Radii of `1.1`, `1`, `0.95` and `0.35`. Each one is two millimeters taller than the one before, so the four colors can be seen.
- **The star chart:** two boxes on the wall, above the desk. The frame is `1.1`, `0.04`, `0.78`, at `-0.35`, `1.685`, `1.78`. The cloth is `1.02`, `0.05`, `0.7`, at `-0.35`, `1.682`, `1.78`, and it's blue.
- **Three books on the floor**, next to the armchair, each with a different rotation. They are what says that someone lives here.

## From pieces to objects

Turn the view and look at everything before going on. Moving a piece of furniture now is easy. When it's all one object, it isn't.

1. Press `A` to select everything.
2. Search for `make instances real`. Each piece opens into its objects.

![The pieces become objects](../../assets/blender/clips/c16-real.mp4)

Now each object has to go to the atlas. Start with the globe, which has three materials:

1. Select it, go in with `Tab` and press `A`.
2. Press `P` and choose **By Material**. It splits into three objects.
3. Call the two that have no map `GlobeBrass` and `GlobeWood`.
4. Link the `Study` material to the ball with the map.
5. In **UV Editing**, press `Shift + S`, `1`, to take the cursor to the bottom corner. Press `.` and `6`, to scale from the cursor.
6. Press `S`, `0.5`, `Enter`. Then `G`, `X`, `0.5`, `Enter`.

![The map of the globe goes to its quarter of the image](../../assets/blender/clips/c16-globe.mp4)

**Why half the size and a move of one half?** Because the map filled the whole image, from 0 to 1. In the atlas it goes from 0.5 to 1 across. The chest only needs the half size: it's already in the corner.

The rest are plain colors. Do them in groups, not one by one:

1. In the list, search for `brass`. Press `A` with the mouse over it: the four brass pieces are selected.
2. In the view, `Shift + click` the floor and link the material.
3. Select only the brass again from the list, and open **UV Editing**.
4. Press `A`, then `U` and **Reset**. Take everything to the first square of the second row.

![All the brass at once](../../assets/blender/clips/c16-brass.mp4)

**What is Reset for?** One of the pieces had no UV. With **Reset** they all have one, and so `Shift + S` works on all of them.

Repeat with each group:

| Search for | Color | Row and square |
| --- | --- | --- |
| `metal`, `iron`, `wick`, `hour`, `minute`, `marks` | Iron | 2, 2 |
| `legs`, `pen`, `GlobeWood` and the wood of the clock | Dark wood | 1, 2 |
| `desk` and the wood of the telescope | Wood | 1, 1 |
| `fabric` | Green | 3, 1 |
| `cushion` | Red | 3, 2 |
| `bottle` | Blue | 3, 3 |
| `candle`, `dial`, `rope` | Cream | 3, 4 |
| `marble` | Wall | 3, 5 |
| `openbook` | Paper | 3, 6 |
| `flame` and the glass of the lanterns | Flame | 4, 1 |
| The glass of the telescope | Light blue | 4, 2 |

## One single object

1. Press `A`. `Shift + click` the floor, so it's the active one.
2. Search for `convert mesh`. Everyone's modifiers are applied at once.
3. Press `Ctrl + J` to join them. Call it `Study`.
4. The empty crosses that moved the furniture are left. Click the study, press `Ctrl + I` to invert the selection and delete them. Delete `Cut` from the list too.
5. In the mesh tab, open **UV Maps**. Press **+** and, with `Ctrl + click`, call the new one `Shadows`.
6. Go in with `Tab`, press `A` and search for `smart uv project`. Set **Island Margin** to `0.0015` and accept.

![Everything in one object, with two UVs](../../assets/blender/clips/c16-join.mp4)

**Why two UVs?** Because they do opposite jobs. The first one puts a thousand faces together on the same color square, and that's fine. The second one stores shadows, and each bit of the room has its own. There, two faces can't share a place.

Save the file under another name before joining. If one day you want to move the armchair, you need it separate.

## The shadows of the room

It's the same bake as in chapter 14, with two changes: the image is for all the furniture and it uses the second UV.

1. In **Shading**, add an **Image Texture** and create `study-shadows`, `2048` by `2048`. Set it to **Non-Color**.
2. Add a `uv map` node. Untick **From Instancer** if it's ticked and choose `Shadows`. Connect it to **Vector**.
3. Click the image node. Blender bakes into the one that is selected.
4. In the render tab, choose **Cycles**, with **Max Samples** at `64`.
5. In **Bake**, choose **Ambient Occlusion** and press **Bake**. It takes about half a minute.

![Baking the shadows](../../assets/blender/clips/c16-bake.mp4)

Pack the image with `pack resources`. If you close without doing it, you lose it.

Last, add the `gltf material output` node and connect the color of the shadows to **Occlusion**.

![The shadows come out in the file](../../assets/blender/clips/c16-gltf.mp4)

Export `study.glb`, as always.

![Without baked shadows and with them](../../assets/blender/study-shadows-compare.jpg)

Look under the desk, between the books and behind the chest. Without those shadows, the furniture seems to float.

## With shaders: dust in the light and a book that writes itself

**What do I want to see?** A band of sunlight crossing the room, with dust in it. And blue ink that appears in the book and on the chart.

- **What is a ray of light in the air?** You can't see air. You see the dust that gets sun. If there is a lot of sunlit air between your eye and the wall, you see the band.
- **How do I count it?** From the point being drawn, I walk towards the camera in 32 steps. At each step I ask: does the sun come in here? If it does, I add a little.
- **Who answers that question?** The `ThroughWindow` function from the previous chapter. It works the same for the wall and for the air.
- **And the specks?** I divide the air into boxes of 6 hundredths. In each box I put a speck in a random place. If my line of sight passes close to it, it shines.
- **How do I write without an image of letters?** I divide the page into cells. Each cell picks two strokes at random. From far away they look like letters.
- **How does it appear little by little?** Each cell has a turn, from 0 to 1, in the order you read. It shows if its turn has already passed.

Create `Study.cs`:

```csharp title="Study.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace BlenderShaders;

public struct StudySettings
{
    public float Hour;     // ui: 0..1 default 0.35
    public float Sun;      // ui: 0..2 default 1
    public float Dust;     // ui: 0..2 default 1
    public float Lantern;  // ui: 0..2 default 1
    public float Sky;      // ui: 0..2 default 1
    public float Shadows;  // ui: 0..1 default 1
    public float Writing;  // ui: 0..1 default 1
}

// The same as Vertex, plus the second UV.
public struct RoomVertex
{
    [location(0)] public vec3 Position;
    [location(1)] public vec3 Normal;
    [location(2)] public vec2 Uv;
    [location(3)] public vec2 Uv1;
}

public struct RoomPixel
{
    [gl_Position] public vec4 Screen;
    [location(0)] public vec3 Point;
    [location(1)] public vec3 Normal;
    [location(2)] public vec2 Uv;
    [location(3)] public vec2 ShadowUv;
}

public struct RoomPixelIn
{
    [location(0)] public vec3 Point;
    [location(1)] public vec3 Normal;
    [location(2)] public vec2 Uv;
    [location(3)] public vec2 ShadowUv;
}

public class Study : Scene
{
    [uniform, layout(0, 1)]
    protected StudySettings Settings;

    [layout(0, 2)]
    protected sampler2D ColorMap;

    [layout(0, 3)]
    protected sampler2D MapAO;

    protected static float Random(vec3 p)
    {
        vec3 q = fract(p * 0.1031f);
        q = q + new vec3(1f, 1f, 1f) * dot(q, new vec3(q.Y + 33.33f, q.Z + 33.33f, q.X + 33.33f));
        return fract((q.X + q.Y) * q.Z);
    }

    // From Blender meters to viewer units: center of the room and scale 0.4808.
    protected static vec3 FromBlender(float x, float y, float z)
    {
        return new vec3(x + 0.08f, z - 1.36f, 0.075f - y) * 0.4808f;
    }

    // 1 where the sun comes in through the window and 0 where there is wall or a bar.
    protected static float ThroughWindow(vec3 point, vec3 toSun, float edge)
    {
        vec3 center = FromBlender(-2.05f, -0.1f, 1.6f);
        vec3 hit = point + toSun * ((center.X - point.X) / toSun.X);
        float across = (hit.Z - center.Z) / 0.288f;
        float tall = (hit.Y - center.Y) / 0.337f;
        float vertical = smoothstep(0.035f - edge, 0.035f + edge, abs(across));
        float horizontal = smoothstep(0.05f - edge, 0.05f + edge, abs(fract(tall * 1.5f) - 0.5f));
        float inside = 1f - smoothstep(0.94f - edge, 0.94f + edge, max(abs(across), abs(tall)));
        return vertical * horizontal * inside;
    }

    // The light of a lantern at this point: weaker the farther away.
    protected static float Reach(vec3 point, vec3 n, vec3 lantern)
    {
        vec3 away = lantern - point;
        float distance = length(away);
        float facing = dot(n, away / distance) * 0.7f + 0.3f;
        return max(facing, 0f) * 0.02f / (distance * distance + 0.02f);
    }

    // Lines of letters: 1 on the stroke. Each cell picks its letter at random.
    protected static float Letters(vec2 page, float written)
    {
        vec2 cell = new vec2(floor(page.X), floor(page.Y));
        vec2 inside = page - cell;
        float a = Random(new vec3(cell.X, cell.Y, 3f));
        float b = Random(new vec3(cell.X, cell.Y, 8f));
        float stick = step(abs(inside.X - 0.25f - a * 0.3f), 0.13f) * step(abs(inside.Y - 0.5f), 0.3f);
        float dash = step(abs(inside.Y - 0.3f - b * 0.4f), 0.1f) * step(abs(inside.X - 0.45f), 0.35f);
        float gap = step(0.16f, Random(new vec3(cell.X, cell.Y, 5f)));
        float onRight = step(0f, cell.X);
        float turn = (onRight * 8f + cell.Y + (cell.X + 9f - onRight * 9f) / 9f) / 17f;
        return max(stick, dash) * gap * step(turn, written);
    }

    [ShaderStage(Stage.Vertex)]
    public RoomPixel Vertex(RoomVertex vertex)
    {
        vec4 world = Data.World * new vec4(vertex.Position, 1f);

        RoomPixel pixel;
        pixel.Screen = Data.ViewProjection * world;
        pixel.Point = Three(world);
        pixel.Normal = Three(Data.World * new vec4(vertex.Normal, 0f));
        pixel.Uv = vertex.Uv;
        pixel.ShadowUv = vertex.Uv1;
        return pixel;
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(RoomPixelIn pixel)
    {
        // 1. The paint comes from the shared image. The square also says which material it is.
        vec3 paint = Three(texture(ColorMap, pixel.Uv));
        paint = paint * paint;
        float palette = step(pixel.Uv.Y, 0.5f);
        float row = floor(pixel.Uv.Y * 8f);
        float column = floor(pixel.Uv.X * 8f);
        float wood = palette * step(row, 0.5f);
        float metal = palette * step(abs(row - 1f), 0.5f);
        float light = palette * step(abs(row - 3f), 0.5f);
        float paper = palette * step(abs(row - 2f), 0.5f) * step(abs(column - 5f), 0.5f);

        vec3 point = pixel.Point;
        vec3 n = normalize(pixel.Normal);
        vec3 camera = ToCamera(point);
        float open = mix(1f, texture(MapAO, pixel.ShadowUv).X, Settings.Shadows);

        // 2. The wood grain, drawn with stretched noise.
        float grain = sin(point.Y * 190f + point.Z * 160f + sin(point.X * 21f) * 2.5f + sin(point.X * 57f + point.Z * 40f));
        paint = paint * (1f + grain * 0.1f * wood);

        // 3. The sun through the window.
        vec3 toSun = normalize(new vec3(-0.67f, mix(0.32f, 0.78f, Settings.Hour), 0.42f));
        vec3 sunTint = mix(new vec3(1f, 0.38f, 0.12f), new vec3(1f, 0.85f, 0.64f), Settings.Hour) * Settings.Sun;
        float fromSun = max(dot(n, toSun), 0f) * ThroughWindow(point, toSun, 0.04f) * (open * 0.4f + 0.6f);
        vec3 received = sunTint * (fromSun * 3.4f);

        // 4. The sky arrives from everywhere, except in the gaps.
        float upward = n.Y * 0.3f + 0.7f;
        received = received + new vec3(0.24f, 0.33f, 0.58f) * (upward * open * Settings.Sky * 0.75f);

        // 5. The two lanterns.
        float flame = Settings.Lantern * (1f + 0.05f * sin(Data.Time * 9f) + 0.04f * sin(Data.Time * 23f));
        vec3 desk = FromBlender(0.24f, 1.0f, 0.95f);
        vec3 wall = FromBlender(-1.5f, 0.85f, 1.62f);
        float near = Reach(point, n, desk) + Reach(point, n, wall);
        received = received + new vec3(1f, 0.46f, 0.15f) * (near * flame * 2.6f * (open * 0.6f + 0.4f));

        // 6. Metal reflects the sun and the lanterns with its color.
        vec3 middle = normalize(toSun + camera);
        float reflection = pow(max(dot(n, middle), 0f), 40f) + near * 1.5f + pow(1f - Saturate(dot(n, camera)), 3f) * 0.3f;
        vec3 color = paint * received * (1f - metal * 0.35f) + paint * (reflection * metal * (open * 0.7f + 0.3f));

        // 7. What gives light does not receive it: it shines on its own.
        float pane = step(0.5f, column);
        color = mix(color, paint * mix(2.6f * flame, 0.5f, pane), light);

        // 8. The dust. The line between the point and the camera is walked in 32 steps.
        float haze = 0f;
        float specks = 0f;
        for (int i = 0; i < 32; i++)
        {
            vec3 air = point + camera * (((float)i + 0.5f) * 0.06f);
            float room = step(air.X, 1f) * step(air.Z, 0.86f) * step(air.Y, 0.69f) * step(-0.95f, air.X);
            float sun = ThroughWindow(air, toSun, 0.1f) * room;
            haze = haze + sun;

            vec3 drift = air + new vec3(Data.Time * 0.006f, Data.Time * -0.004f, sin(Data.Time * 0.3f) * 0.01f);
            vec3 box = floor(drift / 0.06f);
            vec3 speck = new vec3(Random(box), Random(box + new vec3(7f, 1f, 3f)), Random(box + new vec3(2f, 9f, 5f)));
            vec3 toSpeck = (box + speck * 0.6f + new vec3(0.2f, 0.2f, 0.2f)) * 0.06f - drift;
            float aside = length(toSpeck - camera * dot(toSpeck, camera));
            specks = specks + sun * (1f - smoothstep(0.0006f, 0.0022f, aside)) * step(0.55f, speck.X);
        }
        color = color + sunTint * (Settings.Dust * (haze * 0.016f + specks * 0.5f));

        // 9. The writing: in the open book and on the star chart.
        vec3 ink = new vec3(0.25f, 0.75f, 1f);
        vec3 book = (point - FromBlender(-0.3f, 1.14f, 0.77f)) / 0.4808f;
        vec2 page = new vec2(book.X * 0.9945f - book.Z * 0.1045f, book.X * 0.1045f + book.Z * 0.9945f);
        float sheet = step(0.02f, abs(page.X)) * step(abs(page.X), 0.185f) * step(abs(page.Y), 0.125f) * step(abs(book.Y), 0.06f);
        vec2 line = new vec2(page.X / 0.0222f, (page.Y + 0.125f) / 0.0312f);
        float written = Letters(line, Settings.Writing * 1.05f) * sheet * paper * step(0.3f, n.Y);
        color = color * (1f - written * 0.8f) + ink * (written * 1.6f);

        vec3 map = (point - FromBlender(-0.35f, 1.65f, 1.78f)) / 0.4808f;
        float cloth = step(abs(map.X), 0.5f) * step(abs(map.Y), 0.34f) * step(abs(map.Z), 0.02f);
        float radius = length(new vec2(map.X, map.Y));
        float angle = atan(map.Y, map.X) / 6.2832f + 0.5f;
        float rings = step(abs(fract(radius / 0.085f) - 0.5f), 0.025f) * step(radius, 0.32f) * step(0.05f, radius);
        vec2 place = new vec2(floor(map.X / 0.05f), floor(map.Y / 0.05f));
        vec2 star = new vec2(Random(new vec3(place.X, place.Y, 1f)), Random(new vec3(place.X, place.Y, 2f))) * 0.6f + new vec2(0.2f, 0.2f);
        float toStar = length(new vec2(map.X, map.Y) / 0.05f - place - star);
        float stars = (1f - smoothstep(0.08f, 0.16f, toStar)) * step(0.68f, Random(new vec3(place.X, place.Y, 4f)));
        float drawing = max(rings * 0.6f * step(angle, Settings.Writing), stars * step(radius, Settings.Writing * 0.65f));
        color = color + ink * (drawing * cloth * 1.4f);

        // 10. Lower whatever goes over 1, without cutting it.
        color = color / (color + new vec3(0.7f, 0.7f, 0.7f)) * 1.4f;
        return new vec4(pow(color, new vec3(0.5f, 0.5f, 0.5f)), 1f);
    }
}
```

Read it in parts:

| Part | What it does |
| --- | --- |
| `RoomVertex` | Asks for one more piece of data, `Uv1`. The viewer puts the second UV there |
| `FromBlender` | Goes from Blender meters to viewer units. That way you can copy the numbers from Blender |
| 1 | `row` and `column` say which square you're in. Wood, metal, light and paper come from there |
| 2 | The grain: a stretched wave that bends another wave |

| Part | What it does |
| --- | --- |
| 3 to 5 | The lights of chapter 15, with two lanterns. `open` comes from the second UV |
| 7 | The flame doesn't receive light: it gives it |
| 8 | The walk of 32 steps. `room` avoids counting the air outside |
| 9 | The page and the chart. `rings` and `stars` are drawn from the center outwards |

**Where does 0.4808 come from?** The viewer shrinks the model so that its longest side is 2. The room is 4.16 meters wide, and `2 / 4.16` is 0.4808. The center of the room is at `-0.08`, `0.075`, `1.36`. With that, `FromBlender(-2.05f, -0.1f, 1.6f)` is the window, with the same numbers you typed when you made it.

**What doesn't this shader do?** The sun comes through the window, but the furniture doesn't block it. The desk casts no sun shadow on the floor. For that you need to store what the sun sees in another image. The soft shadows you baked hide almost all of it.

### See it

1. Choose **Study** and drag in `study.glb`.
2. Turn until you see the band of sun from the side. Raise `Dust` to 2 and then to 0.
3. Move `Hour` from 0 to 1. The sun goes down the wall and changes color.
4. Lower `Writing` to 0 and raise it slowly. Look at the book and the chart.
5. Set `Sun` and `Dust` to 0. It's night, and only the lanterns are left.
6. Lower `Shadows` to 0 and raise it again.

![Dust, hour and writing in the Shader Viewer](../../assets/blender/en/see-study.mp4)

## Common mistakes

| What happens | Why | What to do |
| --- | --- | --- |
| I type the position and something else moves | The new piece isn't the active object | Click it first |
| An object comes out with colored stripes | Its UV covers several squares | `A`, `Shift + S`, `8` on a single square |
| The bevels disappear when joining | Only those of the active object are kept | `convert mesh` before `Ctrl + J` |
| The shadows come out in odd places | The bake used the first UV | Choose `Shadows` in the list and in the node |
| There is a black shadow in the window | `Cut` is still there and blocks the light | Delete it before baking |
| The shader puts the window somewhere else | You changed the width of the room | Work out the center and the scale again |

## Challenges

1. Change who lives here: a doctor, a musician or a little girl. Move only five things.
2. The clock has 16,000 triangles, more than a quarter of the room. Open its file, take detail away and see when it starts to show.
3. In the shader, make `Writing` rise on its own and start again every ten seconds.
4. Change the color of the ink when it's night.

## Files

- [study-atlas.png](/assets/blender/files/study-atlas.png): the color image.
- [study-room.blend](/assets/blender/files/study-room.blend): the room with the bookcase full, before bringing in the furniture.
- [study-placed.blend](/assets/blender/files/study-placed.blend): all the furniture in place, still separate.
- [study.blend](/assets/blender/files/study.blend): one single object, with the shadows baked.
- [study.glb](/assets/blender/files/study.glb): the model for the viewer.

The pieces: [armchair](/assets/blender/files/armchair.blend), [book](/assets/blender/files/book.blend), [chest](/assets/blender/files/chest.blend), [clock-final](/assets/blender/files/clock-final.blend), [desk-wood](/assets/blender/files/desk-wood.blend), [globe](/assets/blender/files/globe.blend), [hanging-lantern-final](/assets/blender/files/hanging-lantern-final.blend), [lantern-colors](/assets/blender/files/lantern-colors.blend), [open-book-final](/assets/blender/files/open-book-final.blend), [telescope-final](/assets/blender/files/telescope-final.blend), [writing-set-final](/assets/blender/files/writing-set-final.blend).

## Explain it yourself

You have finished the first level. A friend has a kitchen with forty objects and forty materials, and their game runs slowly. Explain in order what they would do to leave it with one material, and why it needs two UVs.
