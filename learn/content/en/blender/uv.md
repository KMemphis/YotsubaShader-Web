---
title: UVs
summary: Open a model flat without stretching it, arrange its pieces in the image and use those coordinates to make a book that writes itself.
order: 11
part: Fundamentals
---

**The problem:** you want to put a drawing on the cover of a book. The drawing is flat and the book has three dimensions. How does the program know which point of the drawing goes on each point of the book?

It knows because of the **UVs**. In this chapter you make two books: a closed one, to learn how to open a model flat, and an open one, where a shader is going to write.

![A book that writes itself](../../assets/blender/open-book-shader.jpg)

## What a UV is

Each vertex has a position in space, with X, Y and Z. It can also have a position in the image, with two more numbers: **U** goes from left to right and **V** goes from bottom to top. Both go from 0 to 1.

| U, V | Place in the image |
| --- | --- |
| 0, 0 | Bottom left |
| 1, 0 | Bottom right |
| 0.5, 0.5 | The center |
| 1, 1 | Top right |

**Why from 0 to 1 and not in pixels?** Because this way the image can change size. If you go from 512 to 2048 pixels, the UVs are still good.

**Does a vertex have only one UV?** Not always. Several faces meet at a corner, and each face can be in a different place of the image. That is why Blender stores one UV in each corner of each face.

## The closed book

Open a new file and delete what it has.

1. Add `mesh cube`. With `N`, set **Dimensions** to `0.15`, `0.22` and `0.04`, and **Location Z** to `0.02`. Press `Ctrl + A` and choose **Scale**.
2. Go into **Edit Mode** with `Tab` and press `3`. Select three faces: the one on the right and the two at the ends. Leave the spine unselected.
3. Press `I`, type `0.003`, press `Tab` and type `-0.004`. Press `Enter`. The pages are now sunk 4 millimeters inside the cover.
4. Press `2` and select the two long edges of the spine. Press `Ctrl + B`, type `0.012`, press `S`, type `4` and press `Enter`.
5. Leave with `Tab`, apply `shade auto smooth` and name it `Book`.

![A closed book made from a cube](../../assets/blender/clips/c11-closed.mp4)

**What does the second number of Inset do?** The first one says how far the border goes toward the center. The second one moves the faces outward or, if it is negative, inward.

## The test grid

Before you fix the UVs you have to be able to see them. For that you use an image with squares and letters.

1. Press **Material Preview** and create a new material.
2. Click the yellow dot next to **Base Color** and choose **Image Texture**.
3. Press **New**. Name it `Grid`, choose **Color Grid** in **Generated Type** and press **New Image**.

![A grid in the base color](../../assets/blender/clips/c11-grid.mp4)

Look at the book and ask yourself three questions:

- **Are the squares square?** Not here: they are rectangles. The image is stretched.
- **Are they all the same size?** No, they are not. A big face and a small one use the same piece of image.
- **Can you read the letters?** If they come out backward, a text would come out backward too.

The cube already had UVs, but they were those of a perfect cube. When you change the shape, the UVs do not change by themselves.

## Seams: where to cut

To lay something flat you have to cut it. A cardboard box is a good example: if you cut some edges, you can open it on the table. In Blender, the edges you cut along are called **seams**. Each loose piece you get is called an **island**.

| Where I put the seam | Why |
| --- | --- |
| On edges with a big angle | There is already a change there, and the cut is not noticed |
| Where nobody looks | Below, behind or inside |
| Never in the middle of a drawing | The drawing would be split |
| Only the ones needed | With few, it stretches. With many, it is hard to paint |

On the book, the top cover, the spine and the bottom cover must stay together, because they carry a single drawing. The pages can go apart.

1. Open the **UV Editing** tab, at the top. On the left is the image with the UVs, and on the right the model.
2. With the mouse over the model, press `2` and `Alt + A`. Search for `select sharp edges` with `F3`. It selects the edges with more than 30 degrees.
3. Search for `mark seam`. The seams are shown in red.
4. Press `A` to select everything, press `U` and choose **Unwrap Angle Based**.
5. Press `Z` and then `2` to see the material.

![Marking the seams and unwrapping](../../assets/blender/clips/c11-seams.mp4)

**Why was the spine not cut?** Because you made it with four pieces, and between one and the next there are less than 30 degrees. The whole cover is a single island.

Now the squares are square and they are all the same size. That is what you want almost always.

## Arranging the islands

Two things are left to fix: the letters of the cover lie on their side, and the islands almost touch.

1. Put the mouse over the image. Press `A`, `R`, type `-90` and press `Enter`.
2. Search for `pack islands` with `F3`. Blender places the islands to make good use of the image.
3. Set **Margin** to `0.01` and uncheck **Rotate**. Press `Enter`.

![Turning and placing the islands](../../assets/blender/clips/c11-pack.mp4)

**What is the margin for?** From far away, the game uses a small copy of the image, and neighboring colors mix. If two islands touch, the color of one appears on the border of the other. Here about 4 pixels are left in an image of 1024.

**Why do you uncheck Rotate?** Because it would turn the cover again. With the letters upright it is easier to paint.

### How many pixels each centimeter gets

The cover is 22 centimeters tall and takes 0.665 of the image. In an image of 1024 that is 681 pixels: 31 per centimeter. That number is called **texel density**.

**How much do I need?** It depends on how close it is seen. What matters is that two objects that are together have a similar number. If not, one looks sharp and the other blurry.

## The open book

Save the closed book and open a new file. You make half of it, and **Mirror** makes the other half.

1. Add `mesh cube`. Set **Dimensions** to `0.2`, `0.28` and `0.03`, and **Location** to `0.1`, `0` and `0.021`. Name it `Pages` and apply **All Transforms**, so that its origin is at the center of the book.
2. Go into **Edit Mode**. Put the mouse on the long bottom edge, the one in front, and press `Ctrl + R`. Turn the wheel until you have four cuts, click and press `Esc`.
3. Press `2`. Select the top edge at the center of the book and move it with `G`, `Z`, `-0.022`. Move the second to last one `-0.005` and the last one `-0.012`.
4. Press `Alt + A`, search for `select sharp edges` and press `Shift + E`, `1`, `Enter`. Those edges will stay hard.
5. Delete the face that is at the center of the book.

![The shape of the pages](../../assets/blender/clips/c11-open.mp4)

6. Add **Mirror** and **Subdivision Surface**, and apply `shade auto smooth`.
7. For the cover, add another cube of `0.425`, `0.3` and `0.006`, with **Location Z** at `0.003`. Name it `Cover`, apply the scale and give it a **Bevel** of `0.002` with 2 segments.

![The other page and the cover](../../assets/blender/clips/c11-cover.mp4)

## The UVs of the pages

The shader is going to write on both pages. What makes its work easier? That U goes from 0 to 1 from left to right across the whole book, and V from 0 to 1 from bottom to top. This way, half the image is the left page and the other half is the right one.

No seams are needed. It is enough to look at the book from above and copy what you see. That is called **projecting**.

1. Give `Pages` a material with the grid, as before, and open **UV Editing**.
2. Press `7` on the number pad to look from above. Press `3` and select the five faces of the page with `Shift`.
3. Search for `project from view bounds`. **Bounds** means that the selection takes up the whole image.
4. Press `Z` and `2`. Get closer and look at the letters of the left page.

They are backward. **Mirror** copies the page with its UVs, and a mirrored text cannot be read.

5. Leave with `Tab`. In the modifiers tab, put the mouse over **Mirror** and press `Ctrl + A` to apply it.
6. Go back in, select the ten faces and project again from above.

![The mirror mistake and how to fix it](../../assets/blender/clips/c11-pages.mp4)

**When is it fine to mirror the UVs?** When there is no text and no drawing with a side. On a face, boots or a chair you save half the image.

**Does anything stretch?** A little. Near the center the page goes down, and from above that part looks shorter. There is no text there, so it does not matter. If it did, you would use **Unwrap**.

**And the edges of the pages?** You have not touched them, and they have the UVs of the cube. There, U goes from 0.375 at the bottom to 0.625 at the top, also where the page curves. The shader will use it to draw the sheets.

## Painting only some faces

The pages and their edges are one object. To give them different colors you use the paint mask.

1. Go back to the **Layout** tab. Remove the grid material with the **−** button, so that the image does not go into the file.
2. Go into **Vertex Paint** and paint everything `FF0000` with `Ctrl + X`.
3. Press `1`. Now only the faces that were selected in **Edit Mode** get painted. Paint with `00FF00` and press `1` again.
4. Paint `Cover` with `000000`.
5. Select everything, use `visual geometry`, join with `Ctrl + J` and name it `OpenBook`. Export it as `open-book.glb`.

![The paint mask and the book in one piece](../../assets/blender/clips/c11-paint.mp4)

## With shaders: a book that writes itself

**What do I want to see?** Pages that fill up with signs, line by line. What was just written glows and then stays as ink.

- **Where does each sign go?** I split the page into rows and columns. Each cell is a sign.
- **How do I draw a sign without an image?** With three strokes. A random number for each cell decides where they go.
- **What does "line by line" mean?** That each point has a turn. The bottom right is the last one. If the progress has already passed its turn, the point is written.
- **What counts as just written?** What has a turn very close to the progress.

One detail before you start: in the `.glb` file, V runs the other way from Blender. In the shader, 0 is the top and 1 is the bottom, which is the order you read in.

Create `Book.cs`:

```csharp title="Book.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace BlenderShaders;

public struct BookSettings
{
    public float Written;    // ui: 0..1 default 0.7
    public float Automatic;  // ui: 0..1 default 1
    public float Lines;      // ui: 6..24 default 14
    public float Strength;   // ui: 0..4 default 2
    public vec4 MagicColor;  // ui: color default 0.15,0.65,1
}

public class Book : Scene
{
    [uniform, layout(0, 1)]
    protected BookSettings Settings;

    // A number between 0 and 1 that looks random and is always the same for the same point.
    protected static float Random(vec2 p)
    {
        return fract(sin(p.X * 127.1f + p.Y * 311.7f) * 4375.5f);
    }

    // A stroke between two points: 1 inside and 0 outside.
    protected static float Stroke(vec2 p, vec2 a, vec2 b)
    {
        vec2 pa = p - a;
        vec2 ba = b - a;
        float h = clamp(dot(pa, ba) / dot(ba, ba), 0f, 1f);
        vec2 rest = pa - ba * h;
        return smoothstep(0.13f, 0.07f, length(rest));
    }

    [ShaderStage(Stage.Vertex)]
    public Pixel Vertex(VertexIn vertex)
    {
        return Place(vertex);
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelIn pixel)
    {
        vec3 n = normalize(pixel.Normal);
        float light = 0.22f + max(dot(n, ToLightSource()), 0f) * 0.7f;
        vec4 c = pixel.Color;
        float page = c.Y;
        float edge = c.X;

        // 1. Each page takes half of the width. On both, u goes from 0 to 1.
        float right = step(0.5f, pixel.Uv.X);
        vec2 uv = new vec2(fract(pixel.Uv.X * 2f), pixel.Uv.Y);

        // 2. A margin all around. Inside it, u and v go from 0 to 1 again.
        vec2 area = new vec2((uv.X - 0.14f) / 0.72f, (uv.Y - 0.1f) / 0.8f);
        float inside = step(0f, area.X) * step(area.X, 1f) * step(0f, area.Y) * step(area.Y, 1f);

        // 3. Rows and columns: the number of the cell and the place inside it.
        float columns = floor(Settings.Lines * 1.7f);
        vec2 cell = new vec2(floor(area.X * columns), floor(area.Y * Settings.Lines));
        vec2 place = new vec2(fract(area.X * columns), fract(area.Y * Settings.Lines));

        // 4. One sign in each cell: a vertical line and two strokes that change.
        vec2 seed = cell + new vec2(right * 40f, 0f);
        float a1 = Random(seed);
        float a2 = Random(seed + new vec2(7f, 3f));
        float a3 = Random(seed + new vec2(2f, 9f));
        vec2 p = new vec2(place.X, place.Y * 1.5f);
        float x = 0.25f + 0.5f * floor(a1 * 3f) * 0.5f;
        float sign = Stroke(p, new vec2(x, 0.25f), new vec2(x, 1.1f));
        sign = max(sign, Stroke(p, new vec2(0.22f, 0.3f + a2 * 0.5f), new vec2(0.78f, 0.3f + a3 * 0.5f)));
        sign = max(sign, Stroke(p, new vec2(0.25f + a3 * 0.5f, 0.65f), new vec2(0.25f + a2 * 0.5f, 1.1f)) * step(0.35f, a1));
        float space = step(0.16f, Random(seed + new vec2(5f, 1f)));
        float end = step(cell.X, columns * (0.75f + 0.25f * Random(new vec2(cell.Y + right * 40f, 4f))));
        sign = sign * space * end * inside;

        // 5. The order of the writing: first the left page, from top to bottom.
        float order = (right + (cell.Y + area.X) / Settings.Lines) * 0.5f;
        float cycle = Saturate(fract(Data.Time * 0.05f) * 1.35f);
        float progress = mix(Settings.Written, cycle, step(0.5f, Settings.Automatic)) * 1.12f;
        float written = step(order, progress);

        // 6. What was just written glows and then stays as ink.
        float recent = written * smoothstep(0.11f, 0f, progress - order);
        vec3 paper = new vec3(0.76f, 0.66f, 0.47f) * (0.93f + 0.07f * Random(floor(pixel.Uv * 300f)));
        paper = paper * (0.55f + 0.45f * smoothstep(0f, 0.12f, abs(pixel.Uv.X - 0.5f)));
        vec3 ink = new vec3(0.09f, 0.05f, 0.03f);
        vec3 pageColor = mix(paper, ink, sign * written * 0.9f) * light;
        pageColor = pageColor + Three(Settings.MagicColor) * (sign * recent * Settings.Strength);

        // 7. The other pieces: the edge with its sheets and the leather cover.
        // On the edge, u goes from 0.375 at the bottom to 0.625 at the top and follows the curve of the pages.
        float height = (pixel.Uv.X - 0.375f) * 4f;
        float thin = 0.5f + 0.5f * sin(height * 110f);
        float group = Random(new vec2(floor(height * 9f), 2f));
        vec3 edgeColor = new vec3(0.6f, 0.5f, 0.34f) * ((0.68f + 0.2f * thin + 0.16f * group) * light);
        vec3 cover = new vec3(0.2f, 0.045f, 0.035f) * light;
        vec3 rest = mix(cover, edgeColor, edge);
        vec3 color = mix(rest, pageColor, page);
        return new vec4(pow(color, new vec3(0.75f, 0.75f, 0.75f)), 1f);
    }
}
```

Read it in parts:

| Part | What it does |
| --- | --- |
| 1 | `fract` removes the whole part. When you multiply U by 2, each page goes from 0 to 1 |
| 2 | Subtracting the margin and dividing makes 0 and 1 fall on the borders of the text |
| 3 | `floor` gives the number of the cell and `fract` gives the place inside it |
| 4 | `Random` always gives the same value for the same cell, so the signs do not change |
| 5 | The order: the page, the row and the place in the row. Divided so that it stays between 0 and 1 |
| 6 | `recent` is 1 at the point being written and goes down to 0 behind it |
| 7 | The stripes follow the curve because they use U, which moves with the vertices |

**Why not use an image with letters?** You can do that too, and it is the best choice if the text has to be read. You change part 4 for a read of the image and leave the rest as it is.

### Look at it

1. Choose **Book** and drag in `open-book.glb`. The book starts writing itself.
2. Open **UV** at the top. Red is U and grows to the right. Green is V and grows downward. Go back to **Shader**.
3. Lower `Automatic` to 0 and move `Written` from 0 to 1.
4. Raise `Lines` to 24 and lower it to 8.
5. Change `MagicColor` and raise `Strength`.

![The book in the Shader Viewer](../../assets/blender/en/see-book.mp4)

## Common mistakes

| What happens | Why | What to do |
| --- | --- | --- |
| The squares stretch when you unwrap | The scale is not applied | `Ctrl + A`, **Scale**, and unwrap again |
| The text comes out backward | A **Mirror** copied the UVs | Apply **Mirror** and project both halves |
| Lines of another color appear on the borders | The islands are too close together | Raise **Margin** |
| The shader paints everything one color | The model has no UVs, or they all have the same value | Check it in the **UV** tab of the viewer |
| The text starts at the bottom | V runs the other way in the `.glb` file | Use `1 - v` or `v`, whichever you need |
| You cannot see the image in **UV Editing** | The view is in **Solid** | `Z` and then `2` |

## Challenges

1. Make the text disappear in the same order in which it was written.
2. Put a bigger title line at the top of the left page.
3. Open the lantern of chapter 3 flat with the seams you choose. How many islands do you get?
4. Make a circle of light grow from the center of the right page.

## Files

- [book-start.blend](/assets/blender/files/book-start.blend): the closed book, not opened flat.
- [book.blend](/assets/blender/files/book.blend): the closed book with its UVs.
- [open-book-start.blend](/assets/blender/files/open-book-start.blend): the open book, without new UVs.
- [open-book.blend](/assets/blender/files/open-book.blend): the open book with its UVs.
- [open-book-final.blend](/assets/blender/files/open-book-final.blend): in one piece and painted.
- [open-book.glb](/assets/blender/files/open-book.glb): the exported model.

## Explain it yourself

A friend puts the photo of a sign on a box, and the sign comes out stretched on one side and backward on another. Explain both causes and how you fix each one.
