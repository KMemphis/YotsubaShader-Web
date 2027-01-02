---
title: Baking the detail
summary: Carve a chest with 30,000 triangles, move its relief, its gaps and its color to three images and put them on a chest of 60. Then a light travels through the carving with a shader.
order: 14
part: Fundamentals
---

**The problem:** you want a chest with boards, brass bands, rivets and a carved sun. If you model all of that, it is almost 30,000 triangles. In a room with twenty objects like that, the game draws 600,000 triangles for things the player barely looks at.

There is another way: you make the chest with all its detail, and next to it another very simple one. Then Blender looks at the first one and saves what it sees in images. The simple one uses those images and looks carved. That is called **Bake**.

![The 60 triangle chest with the light on](../../assets/blender/chest-shader.jpg)

## Two chests in the same place

| | Detailed chest | Simple chest |
| --- | --- | --- |
| Triangles | almost 30,000 | 60 |
| What it is for | Baking | The game |
| UV | Not needed | Yes, with no faces on top of each other |
| Is it exported? | Never | Yes |

**What shape does the simple one need?** The outline. An image changes the light inside a face, but it does not change the edge of the object. The lid is round and you can see that from far away, so you model it. The rivets stick out a few millimeters and nobody sees them on the edge: they go in the image.

## The simple chest

Start with the lid. It works for both chests.

1. Add `mesh cube`. In the `N` panel, type `0.6`, `0.36` and `0.13` in the sizes and `0.315` in the height. Apply the scale with `Ctrl + A`, **Scale**. Name it `Lid`.
2. Go in with `Tab`, press `2` and select the two long edges at the top. Press `Ctrl + B` and type `0.12`. Press `S`, type `6` and confirm with `Enter`.
3. Go out with `Tab`. Make a copy with `Shift + D` and `Enter`. Name it `Chest`.
4. In the copy, select the bottom face and move it down: `G`, `Z`, `-0.25`. Now it is a whole chest. Go out and search for `shade auto smooth`.
5. Go in again, press `A` and search for `smart uv project`. Set **Island Margin** to `0.02` and press **Unwrap**.

![The lid and the simple chest](../../assets/blender/clips/c14-low.mp4)

**Why leave space between the pieces of the UV?** Because the bake paints a little beyond each piece. If they touch, the color of one gets into the other.

## The detailed chest

The pieces of the detailed one can be loose. It is not exported, so you do not have to join them or save faces.

1. Copy `Chest` and give it sizes `0.045`, `0.378` and `0.38`, at X `-0.215` and height `0.324`. It is a band, `Band`. Apply the scale and add a **Bevel** of `0.002` with 2 segments. Copy the band `0.43` meters along X.
2. Select `Chest` and hide it with `H`.
3. On the lid, search for `shade auto smooth` and add a **Bevel** of `0.004` with 3 segments.
4. Add a cube of `0.6`, `0.36` and `0.078`, at a height of `0.04`. It is a board, `Board`. Apply the scale, search for `shade auto smooth` and add a **Bevel** of `0.005` with 3 segments.
5. Add an **Array** of 3 to the board, in **Offset** mode, with `0.083` in Z. The board measures `0.078`, and that is why a groove of five millimeters is left.
6. On the band, the lid and the board, add **Weighted Normal** at the end.
7. Add a cube `Core` of `0.57`, `0.33` and `0.3`, at a height of `0.16`.

![Bands, lid and boards](../../assets/blender/clips/c14-high.mp4)

**What is Weighted Normal for?** With a bevel and smooth shading, the big face looks a little swollen. This modifier makes the biggest face decide, and it stays flat. Without it, the swelling is baked too.

**What is the cube inside for?** To close the grooves. Without it, when you look through a groove you would see the other side of the chest, and that would appear in the image.

Now the sun, on the front face:

1. Add `mesh uv sphere` with sizes `0.06`, `0.03` and `0.06`, at Y `-0.18` and height `0.125`. Search for `shade smooth`. Name it `Sun`.
2. Press `Shift + S` and `2`, **Cursor to Selected**. The cursor stays in the center of the sun.
3. Add `curve circle` in the same place, with an X rotation of `90`. In **Edit Mode**, `S` and `0.1`. In the curve tab, set **Depth** to `0.006`. Copy it with `Shift + D` and make it smaller with `S` and `0.45`.
4. Add a sphere of `0.012`, `0.016` and `0.042`, at a height of `0.197`. It is a ray, `Rays`. Apply the scale and search for `origin to 3d`: the origin moves to the center of the sun.
5. Add an **Array** with the shape of a circle and `16` copies.

![The carved sun](../../assets/blender/clips/c14-sun.mp4)

A rivet is a sphere of `0.018`, `0.014` and `0.018`. With an **Array** of 5, `0.05` apart in Z, you fill one band. A copy at `0.43` meters fills the other one.

![The rivets](../../assets/blender/clips/c14-rivet.mp4)

Only the colors are missing. Put a material `Wood`, with color `6B3D1E`, on a board. Select everything with `A` and copy it with `Ctrl + L`, **Link Materials**. Then put `Brass`, with color `C08A3E`, on a band, and copy it the same way to the other band, the sun and the rivets.

![Wood and brass](../../assets/blender/clips/c14-colors.mp4)

## An image that waits

Blender needs to know where to save what it sees. It saves it in the image of the active object, in the node that is **selected**.

1. Show everything with `Alt + H`. The two chests are in the same place, so type `Chest` in the search box of the object list and click its row.
2. Open **Shading** and press **New** in the nodes.
3. Add `image texture` with `Shift + A`. Press **New** on that node. Name it `chest-normal`, `2048` by `2048`, without **Alpha**.

![The image of the relief, empty](../../assets/blender/clips/c14-image.mp4)

**Why 2048?** The chest measures 0.6 meters, and the front face takes up half of the image. That gives about 1.7 pixels per millimeter. A groove of 5 millimeters has eight pixels, which are enough to see its border.

## Baking the relief

For each pixel of the image, Blender looks for its point on the simple chest. From there it throws a line inward and looks at what it touches on the detailed one. It saves which way that surface faces.

1. In the image node, change **Color Space** to **Non-Color**. This image stores directions, not colors.
2. Go back to **Layout**. In the render tab, change **Render Engine** to **Cycles**. It is the only one that bakes. Set **Max Samples** to `32`.
3. Open **Bake** and choose **Normal** in **Bake Type**.
4. Tick **Selected to Active**. Open it and type `0.03` in **Extrusion**.
5. With `Chest` active, press `A` over the view. Everything is selected and `Chest` is still the active one.
6. Press **Bake** and wait a few seconds.

![The relief moves to the image](../../assets/blender/clips/c14-normal.mp4)

**What is Extrusion?** It is the distance the lines start from. The rivets stick out of the simple chest about 16 millimeters. If the lines start on the face, they begin inside the rivet and do not see it. With 30 millimeters they start outside and touch everything.

![On the left, with no distance. On the right, with 0.03](../../assets/blender/chest-extrusion.jpg)

The purple color means "straight". Each different color is a tilt to one side.

## Baking the gaps

The second image says how much free space each point has around it. White is an open face. Dark is a corner. It is called **Ambient Occlusion**.

1. In **Shading**, add a **Normal Map** node. Connect the **Color** of the image to its **Color**, and its **Normal** to the **Normal** of the material.
2. Add another `image texture` with a new image, `chest-ao`, also `2048` and **Non-Color**. It stays selected, so it will receive the bake.
3. Go back to **Layout**, change **Bake Type** to **Ambient Occlusion** and press **Bake**.

![The gaps move to the second image](../../assets/blender/clips/c14-ao.mp4)

## Baking the color

The third image stores which material each point is made of. So the simple chest needs only one material.

First, turn on an option that the exporter has off. Open **Edit**, **Preferences**, **Add-ons**. Open **glTF 2.0 format** and tick **Shader Editor Add-ons**. You do it only once.

![The option of the exporter](../../assets/blender/clips/c14-pref.mp4)

1. Add a third image, `chest-color`, `2048`. This one is a color: leave **Color Space** at **sRGB**.
2. In **Bake Type**, choose **Diffuse**. Turn off **Direct** and **Indirect**, and leave only **Color**. Press **Bake**.
3. Click the row of `Chest` and press `Shift + H`. Everything else disappears.
4. In **Shading**, connect the **Color** of `chest-color` to **Base Color**.
5. Add the node `gltf material output`. Connect the **Color** of `chest-ao` to **Occlusion**.

![The color and the finished chest](../../assets/blender/clips/c14-color.mp4)

**Why remove the light?** Because if you bake it, the shadows stay painted. When you move the lamp, the shadow would not move.

**Why a separate node for the gaps?** Because the Blender material has no input for them, but the `.glb` file does. That node changes nothing in Blender. It only tells the exporter where the image goes.

![The three images: relief, gaps and color](../../assets/blender/chest-maps.jpg)

Search for `pack resources` with `F3`: the three images stay inside the `.blend`. Export it as `chest.glb`, just like in chapter 5, and this time also tick **Visible Objects** in **Include**. So the detailed one, which is hidden, does not go out. The file weighs a megabyte and a half.

## With shaders: the chest that wakes up

**What do I want to see?** The carved sun lights up. Its light enters the grooves, goes around the chest and reaches the lid.

- **How does the shader know where there is a groove, if the mesh is flat?** From the image of the gaps. Where it is dark, there is a gap.
- **How does the light move forward?** You measure the distance from each point to the sun. A number keeps growing. The points that are closer than that number are already lit.
- **How does it know what is brass?** From the color image. Brass has a lot of green and wood has little.
- **And if I want to see the trick?** A control turns off the relief. Then you see the chest of 60 triangles.

Create `Chest.cs`:

```csharp title="Chest.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace BlenderShaders;

public struct ChestSettings
{
    public float Awaken;     // ui: 0..1 default 0.6
    public float Automatic;  // ui: 0..1 default 0
    public float Relief;     // ui: 0..1 default 1
    public float Dirt;       // ui: 0..1 default 0.7
    public vec4 GlowColor;   // ui: color default 0.25,0.8,1
}

public class Chest : Scene
{
    [uniform, layout(0, 1)]
    protected ChestSettings Settings;

    [layout(0, 2)]
    protected sampler2D ColorMap;

    [layout(0, 3)]
    protected sampler2D NormalMap;

    [layout(0, 4)]
    protected sampler2D MapAO;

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

    // The direction you baked, turned to the face that is being drawn.
    protected vec3 ReadNormal(vec3 n, vec3 point, vec2 uv)
    {
        vec3 map = Three(texture(NormalMap, uv)) * 2f - new vec3(1f, 1f, 1f);
        vec3 pointX = dFdx(point);
        vec3 pointY = dFdy(point);
        vec2 uvX = dFdx(uv);
        vec2 uvY = dFdy(uv);
        vec3 sideY = cross(pointY, n);
        vec3 sideX = cross(n, pointX);
        vec3 t = sideY * uvX.X + sideX * uvY.X;
        vec3 b = sideY * uvX.Y + sideX * uvY.Y;
        float size = sqrt(max(max(dot(t, t), dot(b, b)), 1e-20f));
        float side = sign(dot(pointX, sideY));
        vec3 leaned = (t * map.X - b * map.Y) * (side * Settings.Relief / size);
        return normalize(leaned + n * map.Z);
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
        // 1. The three baked images.
        vec3 paint = Three(texture(ColorMap, pixel.Uv));
        vec3 n = ReadNormal(normalize(pixel.Normal), pixel.Point, pixel.Uv);
        float open = texture(MapAO, pixel.Uv).X;
        float gap = smoothstep(0.1f, 0.75f, 1f - open);

        // 2. The color separates the materials: brass has more green than wood.
        float brass = smoothstep(0.32f, 0.44f, paint.Y);

        // 3. The grain of the wood: very long patches that follow the boards.
        vec3 stretched = new vec3(pixel.Point.X * 1.5f, pixel.Point.Y * 26f, pixel.Point.Z * 1.5f);
        float grain = Patches(stretched) * 0.6f + Patches(stretched * 2.7f) * 0.4f;
        vec3 wood = paint * paint * (0.75f + grain * 1.5f);

        // 4. Dirt stays in the gaps.
        float clean = 1f - (1f - open) * Settings.Dirt;

        // 5. The normal light: matte for the wood and a strong reflection for the brass.
        vec3 light = ToLightSource();
        vec3 camera = ToCamera(pixel.Point);
        vec3 middle = normalize(light + camera);
        float soft = 0.3f + max(dot(n, light), 0f) * 0.9f;
        float shine = pow(max(dot(n, middle), 0f), 36f);
        float edge = pow(1f - max(dot(n, camera), 0f), 3f);
        vec3 ofWood = wood * soft + new vec3(1f, 0.9f, 0.8f) * (shine * 0.12f);
        vec3 ofBrass = new vec3(0.6f, 0.37f, 0.12f) * (soft * 0.75f) + new vec3(1f, 0.8f, 0.45f) * (shine * 0.9f + edge * 0.25f);
        vec3 color = mix(ofWood, ofBrass, brass) * clean;

        // 6. The magic light comes out of the carved sun and moves forward. Each point lights up by its distance.
        vec3 sun = new vec3(0f, -0.217f, 0.63f);
        float distance = length(pixel.Point - sun);
        float cycle = Saturate(sin(Data.Time * 0.6f) * 0.75f + 0.5f);
        float progress = mix(Settings.Awaken, cycle, step(0.5f, Settings.Automatic)) * 2.3f;
        float arrival = smoothstep(0f, 0.25f, progress - distance);
        float front = arrival * smoothstep(0.5f, 0f, progress - distance);

        // 7. It is only seen in the gaps, and it beats slowly.
        float beat = 0.8f + 0.2f * sin(Data.Time * 2f - distance * 6f);
        float magic = gap * (arrival * beat + front * 1.5f);

        // 8. Near a lit gap, the wood also receives a little light.
        float near = (1f - open) * arrival * 0.35f;
        vec3 tone = Three(Settings.GlowColor);
        color = color + tone * (magic * 1.4f + near) + new vec3(1f, 1f, 1f) * (magic * magic * 0.3f);
        return new vec4(pow(color, new vec3(0.75f, 0.75f, 0.75f)), 1f);
    }
}
```

Read it in parts:

| Part | What it does |
| --- | --- |
| 1 | `gap` is the opposite of `open`. `smoothstep` removes the light grays and leaves only the deep part |
| 2 | Wood has 0.24 of green and brass has 0.54. The cut is between the two |
| 3 | Multiplies the height by 26 and the length by 1.5. The patches come out very stretched, like the grain |
| 4 | Darkens the corners, where nobody cleans |
| 5 | Brass reflects much more than wood |
| 6 | `progress - distance` is positive where the light has already arrived. `front` is a strip just behind the border |
| 7 | Multiplying by `gap` leaves the light only inside the carving |
| 8 | Uses the whole gray, without cutting it, so the light stains the wood a little |

**Where does `0f, -0.217f, 0.63f` come from?** It is the center of the sun inside the viewer. The viewer centers the model and makes its longest side measure 2. The chest measures 0.6, so everything grows 3.33 times. The sun is 0.065 meters below the center, and `0.065 × 3.33` is 0.217. Toward the front it is at 0.189 meters, which are 0.63.

**How does each image arrive?** By its name. `NormalMap` contains `norm`. `MapAO` ends in `AO`, and the viewer gives it the image of the gaps. `ColorMap` receives the color one.

### Look at it

1. Choose **Chest** and drag `chest.glb`.
2. Look under **Model**: it says 60 triangles. Open **Mesh** to see them and go back to **Shader**.
3. Lower `Relief` and `Dirt` to 0. The boards disappear and a painted box is left. Raise them again.
4. Take `Awaken` to 0 and raise it slowly. Watch how the light turns the corner and goes on along the side.
5. Set `Automatic` to 1 and turn the chest.
6. Change `GlowColor` to orange. It looks like there is fire inside.

![The chest lights up in the Shader Viewer](../../assets/blender/en/see-chest.mp4)

## Common mistakes

| What happens | Why | What to do |
| --- | --- | --- |
| **No active image found** | The image node is not selected, or the active one is another object | Select the node and click `Chest` before you press `A` |
| The rivets are missing | The lines start inside them | Raise **Extrusion** |
| The image is all purple | **Selected to Active** is missing | Tick the box and repeat |
| It does not let you bake | The detailed one is hidden and cannot be selected | Press `Alt + H` and then `A` |
| The relief looks strange, with wrong lights | The image is in **sRGB** | Change it to **Non-Color** |
| The bake landed in the wrong image | Another node was selected | `Ctrl + Z`, select the node and repeat |
| The `.glb` has thousands of triangles | The detailed one went out too | Tick **Visible Objects** |

## Challenges

1. Change the sun for a moon or a letter. You only have to model the piece and repeat the three bakes.
2. Bake at 512 and compare. Look at the grooves up close and decide if it would be enough for you.
3. Make the light start at the lid and go down. Change only the calculation of `distance`.
4. Make the brass cool down: when `front` passes, it shines for a moment.

## Files

- [chest-start.blend](/assets/blender/files/chest-start.blend): the two chests, without baking.
- [chest.blend](/assets/blender/files/chest.blend): the finished chest, with the three images inside.
- [chest-normal.png](/assets/blender/files/chest-normal.png), [chest-ao.png](/assets/blender/files/chest-ao.png) and [chest-color.png](/assets/blender/files/chest-color.png): the three images.
- [chest.glb](/assets/blender/files/chest.glb): the model for the viewer.

## Explain it yourself

A friend bakes a door with a knocker that sticks out ten centimeters. From the front it looks perfect. From the side, the knocker disappears. Explain why it happens and which part of the door they would really have to model.
