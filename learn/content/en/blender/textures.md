---
title: Images and textures that repeat
summary: Put real wood on a desk with three images, make the grain follow each piece, remove the seam of a photo and cover the desk with dust using a shader.
order: 12
part: Fundamentals
---

**The problem:** a desk 1.4 meters long needs wood on all its faces. If you make one image just for it, the image has to be very big. And the chair, the door and the floor are made of wood too. Do you make an image for each thing?

No. You make an image of one meter of wood that can repeat, and you use it on everything. In this chapter you put it on the desk of chapter 2, and a shader fills it with dust and cleans it.

![The desk with dust, half clean](../../assets/blender/desk-wood-shader.jpg)

## What an image stores

An image stores three numbers in each pixel: red, green and blue. They are almost always a color, but they can be anything else. The wood uses three images:

| Image | What it stores | Color Space |
| --- | --- | --- |
| `wood-color.png` | The color of the wood, without light or shadows | sRGB |
| `wood-rough.png` | How shiny each point is: black is shiny, white is matte | Non-Color |
| `wood-normal.png` | Which way each point leans | Non-Color |

**Why is the third one purple?** Because it stores a direction. Red says how much it leans to the sides, green how much up or down, and blue how much it faces outward. A flat point is 0.5, 0.5 and 1, and that color is light purple. It is called a **normal map**. The desk gets no new vertices, but the light changes as if it had grooves.

**What is Color Space?** Color images are stored with a curve, so that they look right on the screen. Blender has to remove that curve before it calculates the light. If the numbers are not a color, there is no curve to remove: you mark them as **Non-Color**. If you get it wrong, the values change and the shine comes out wrong.

**Why does the color have no shadows?** Because the shadow comes from the light of the game. If the image already has a shadow, it will stay there even if you move the light.

## The wood on the desk

You connect the three images with an add-on that already comes with Blender. Turn it on just once: **Edit**, **Preferences**, **Add-ons**, search for `Node Wrangler` and check its box.

1. Download the three images and put them in the same folder. Open the desk of chapter 2.
2. In the material tab, remove any materials with the **−** button. Press **New** and name it `Wood`.
3. Open the **Shading** tab, at the top. At the bottom is the inside of the material: boxes joined by wires. Each box is a **node**.
4. Click the **Principled BSDF** node. With the mouse over the nodes, press `Ctrl + Shift + T`.
5. Click `wood-color.png`. Holding `Ctrl`, click `wood-normal.png` and `wood-rough.png`. Press the blue button at the bottom.
6. Press `Home` with the mouse over the nodes, to see them all.

![The three images connected at once](../../assets/blender/clips/c12-nodes.mp4)

**How did it know where each one goes?** By the name of the file. It looks for words like `color`, `rough` and `normal`. That is why good names matter.

You read the nodes from left to right:

| Node | What it does |
| --- | --- |
| Texture Coordinate | Gives the UV of each point |
| Mapping | Can move, turn or enlarge that UV |
| Image Texture | Reads the image at that UV |
| Normal Map | Turns the purple into a direction |
| Principled BSDF | Puts everything together and calculates the light |

A shader does the same with code. It receives the UV, reads the image and calculates the light.

## The real size

You can see the wood now, but it is wrong. The top is stretched, and on the legs it is not the same size. The image is one meter of wood, so we want **1 in the UV to be 1 meter on the desk**.

A UV can go past 1. When it does, the image starts again. On a desk 1.4 meters long, U will go from 0 to 1.4.

1. Open **UV Editing**. With the mouse over the desk, press `Z`, `2` and then `A`.
2. Search for `cube projection` with `F3`. It looks at each face from the front and copies its shape to the image.
3. At the bottom left there is a closed panel. Open it and type `1` in **Cube Size**.

**What is Cube Size?** The meters that the whole image covers. Blender had put 1.4, the length of the desk.

**Does it matter that the faces overlap in the image?** Not here. They all use the same wood. It only matters when each face needs its own drawing, like the cover of the book.

## The grain follows the piece

The lines of the wood are called the grain. On a real desk, the grain goes along each piece: on the top, from side to side, and on the legs, from top to bottom. Here the grain goes across the legs.

1. Press `Alt + A` and `3`. Put the mouse over a leg and press `L`, which selects everything that is joined. Do the same on the other three.
2. Put the mouse over the image. Press `R`, type `90` and press `Enter`.
3. Press `G`, `Y`, type `0.05` and press `Enter`. This way no leg falls on the line between two boards.
4. Leave with `Tab` and turn around the desk.

![The scale and the direction of the grain](../../assets/blender/clips/c12-uv.mp4)

Almost nobody names this detail, but everybody notices it. When the grain goes across, the desk looks like plastic with a drawing on it.

## Remove the seam of a photo

The images of the desk already repeat well. A normal photo does not. The right border does not match the left one, and when you repeat it you see a line. That line is the **seam**.

How do you fix a border, if you only see the center when you paint? Move the image by half of its width and half of its height. What was the border is now in the center, and the new borders already match, because they were next to each other before.

Open `wood-seam-start.blend`. It is a plane with a photo of wood.

1. Open **UV Editing**. Put the mouse over the image and press `A`, `S`, `2` and `Enter`. With the mouse over the plane, press `Tab`. The photo repeats twice and you see the seams.
2. Go in again with `Tab`. Over the image, press `A`, `S`, `0.5` and `Enter`.
3. Press `G`, type `0.5`, press `Tab`, type `0.5` and press `Enter`. The seams make a cross in the center of the plane.
4. Open **Texture Paint**. Press `Z` and `2` with the mouse over the plane.
5. Choose the **Clone** tool, the one with the stamp. Hold `Ctrl` and click on a clean area: it will copy from there. Then paint over the horizontal seam.
6. Choose **Smear**, the one with the finger. On the vertical seam, make short strokes to the sides, following the grain.
7. Go back to **UV Editing** and repeat step 1 to check it.

![A photo that can repeat now](../../assets/blender/clips/c12-seam.mp4)

**Why two tools?** Cloning copies a piece from another part. It works well along the grain. If you clone from top to bottom, you cut the lines of the wood again. Smearing joins them.

**How do I save it?** In the **Image** menu, choose **Save As**. What you paint is only in memory until you save it. An asterisk next to **Image** warns you.

**Is it enough that there is no seam?** No. If there is a very dark knot, you will see it again and again, and the eye finds the repetition. A good image for repeating has nothing that stands out.

## Export with images

1. Search for `pack resources` with `F3` and save. The images are now inside the `.blend`, and you do not lose them if you change folders.
2. Export the desk as `desk-wood.glb`, just like in chapter 5.

The `.glb` has the images inside. It puts roughness and metal together in a single one: green is the roughness and blue is the metal. That is why the shader will read `.Y`, the second number.

The file is 1.6 MB, and the desk is 60 triangles. Almost all of it is the images. That is why it is good that many objects use the same ones.

## With shaders: the dust and the cloth

**What do I want to see?** A forgotten desk, with dust on top. A cloth goes over it and the wood shines again.

- **Where does the dust settle?** On what faces up. The normal tells you: its Y is 1 on the top and 0 on the legs.
- **Where does it collect first?** In the grooves. They are the dark part of the color image.
- **What does the dust change?** The three things that the images store. It covers the color, removes the shine and fills the relief.
- **How does the cloth move?** Each point has its turn, like in the book. There are four passes: one goes to the right and the next one comes back.

Create `Dust.cs`:

```csharp title="Dust.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace BlenderShaders;

public struct DustSettings
{
    public float Amount;     // ui: 0..1 default 0.75
    public float Clean;      // ui: 0..1 default 0.6
    public float Automatic;  // ui: 0..1 default 1
    public float Relief;     // ui: 0..2 default 1
    public vec4 DustColor;   // ui: color default 0.46,0.42,0.36
}

public class Dust : Scene
{
    [uniform, layout(0, 1)]
    protected DustSettings Settings;

    [layout(0, 2)]
    protected sampler2D ColorMap;

    [layout(0, 3)]
    protected sampler2D MetalRough;

    [layout(0, 4)]
    protected sampler2D NormalMap;

    protected static float Random(vec2 p)
    {
        return fract(sin(p.X * 127.1f + p.Y * 311.7f) * 4375.5f);
    }

    // Soft patches: a random number at each corner and a mix between the four.
    protected static float Patches(vec2 p)
    {
        vec2 i = floor(p);
        vec2 f = fract(p);
        vec2 s = f * f * (new vec2(3f, 3f) - f * 2f);
        float down = mix(Random(i), Random(i + new vec2(1f, 0f)), s.X);
        float up = mix(Random(i + new vec2(0f, 1f)), Random(i + new vec2(1f, 1f)), s.X);
        return mix(down, up, s.Y);
    }

    // The direction of the surface with the relief of the image.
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
        // 1. The three images that come inside the model.
        vec3 face = normalize(pixel.Normal);
        vec3 wood = Three(texture(ColorMap, pixel.Uv));
        float rough = texture(MetalRough, pixel.Uv).Y;
        vec3 grain = ReadNormal(face, pixel.Point, pixel.Uv);

        // 2. Where dust can stay: on what faces up.
        float up = smoothstep(0.5f, 0.9f, face.Y);

        // 3. Where it collects first: on the dark parts, which are the grooves, and in some patches.
        float gray = dot(wood, new vec3(0.33f, 0.34f, 0.33f));
        float groove = smoothstep(0.3f, 0.05f, gray);
        vec2 desk = new vec2(pixel.Point.X, pixel.Point.Z);
        float patch = Patches(desk * 5f) * 0.65f + Patches(desk * 23f) * 0.35f;
        float early = groove * 0.55f + patch * 0.45f;

        // 4. The cloth: four passes, one to the right and the next one to the left.
        float sweep = Saturate(desk.Y + 0.5f) * 3.999f;
        float row = floor(sweep);
        float back = step(0.5f, fract(row * 0.5f));
        float across = Saturate(desk.X * 0.5f + 0.5f);
        float path = mix(across, 1f - across, back);
        float turn = (row + path) * 0.25f;
        float cycle = Saturate(fract(Data.Time * 0.06f) * 1.5f - 0.15f);
        float progress = mix(Settings.Clean, cycle, step(0.5f, Settings.Automatic)) * 1.02f;
        float clean = smoothstep(0f, 0.012f, progress - turn);
        float edge = smoothstep(0.1f, 0.02f, min(fract(sweep), 1f - fract(sweep)));
        float removed = clean * (1f - edge * 0.35f * patch);

        // 5. How much dust there is at this point, from 0 to 1.
        float layer = smoothstep(0f, 0.6f, Settings.Amount * 1.45f - (1f - early));
        float dust = layer * up * (1f - removed);

        // 6. The dust changes the three things: the color, the shine and the relief.
        vec3 tone = wood * (wood + new vec3(0.25f, 0.25f, 0.25f));
        vec3 color = mix(tone, Three(Settings.DustColor), dust * 0.75f);
        float shine = (1f - rough) * (1f - dust);
        vec3 n = normalize(mix(grain, face, dust * 0.8f));

        // 7. The light: a matte part and the reflection of a window, which depends on the shine.
        float matte = 0.25f + max(dot(n, ToLightSource()), 0f) * 0.95f;
        vec3 window = normalize(new vec3(-0.9f, 0.7f, -0.8f));
        vec3 middle = normalize(window + ToCamera(pixel.Point));
        float reflection = pow(max(dot(n, middle), 0f), 30f + shine * 160f) * shine;
        vec3 result = color * matte + new vec3(0.75f, 0.85f, 1f) * (reflection * 0.8f);
        return new vec4(pow(result, new vec3(0.75f, 0.75f, 0.75f)), 1f);
    }
}
```

Read it in parts:

| Part | What it does |
| --- | --- |
| 1 | `texture` reads an image at a UV. `ReadNormal` leans the normal with the purple image |
| 2 | With Y below 0.5 there is no dust. Above 0.9, all the dust there can be |
| 3 | `early` is higher in the grooves and in some spots, so that it is not the same everywhere |
| 4 | `back` is 0 or 1. With `mix`, the odd passes go the other way |
| 5 | When you raise `Amount`, the places with a high `early` fill first |
| 6 | The same number, `dust`, changes the color, the shine and the normal |
| 7 | Without shine there is no reflection. That is why you only see the window where it is clean |

**How does the viewer find the images?** By the name of the variable. If it contains `normal`, it uses the normal map. If it contains `metal` or `rough`, the roughness. The others get the color.

### Look at it

1. Choose **Dust** and drag `desk-wood.glb`. The cloth starts to clean.
2. Lower `Automatic` to 0 and `Clean` to 0. Move `Amount` from 0 to 1 and watch what fills first.
3. Raise `Clean` little by little. Follow the path of the cloth.
4. Move `Relief` to 0. The wood looks smooth. Raise it to 2.
5. Turn the desk and look at the reflection of the window.
6. Change `DustColor`. With white it looks like flour, and with dark gray it looks like ash.

![The dust in the Shader Viewer](../../assets/blender/en/see-dust.mp4)

## Common mistakes

| What happens | Why | What to do |
| --- | --- | --- |
| The desk turns pink | Blender cannot find the image | Look for it with **File**, **External Data**, **Find Missing Files** |
| `Ctrl + Shift + T` does nothing | **Node Wrangler** is off, or the node is not selected | Turn it on and click **Principled BSDF** |
| The relief looks strange or too strong | The normal map is set to **sRGB** | Change **Color Space** to **Non-Color** |
| The bumps look like holes | The green of the image goes the other way | Use the **OpenGL** version of the image, not the **DirectX** one |
| You notice the repetition | Something stands out | Remove it with **Clone** |
| What I painted is gone | You did not save the image | **Image**, **Save** before you close |

## Challenges

1. Put the same wood on the frame and the legs of the armchair of chapter 8. Make the grain follow each piece.
2. Change the shader so that the dust falls again little by little after cleaning.
3. Make the cloth leave a clean circle in the center, as if a plate had been there.
4. Take a photo of a wall or a floor, crop it to a square and remove its seams.

## Files

- [wood-color.png](/assets/blender/files/wood-color.png), [wood-rough.png](/assets/blender/files/wood-rough.png) and [wood-normal.png](/assets/blender/files/wood-normal.png): one meter of wood.
- [desk.blend](/assets/blender/files/desk.blend): the desk of chapter 2.
- [desk-wood.blend](/assets/blender/files/desk-wood.blend): the desk with its wood.
- [desk-wood.glb](/assets/blender/files/desk-wood.glb): the exported model, with the images inside.
- [wood-seam-start.blend](/assets/blender/files/wood-seam-start.blend): the photo with seams.
- [wood-seam.blend](/assets/blender/files/wood-seam.blend): the photo that repeats now.

## Explain it yourself

A friend puts a photo of bricks on a wall ten meters long. There are lines every meter, the bricks are huge and the wall shines like plastic. Explain the three causes and what you change for each one.
