---
title: Painting textures
summary: Model a desk globe, paint an invented world directly on the sphere, put lights in its cities and make day and night travel over it with a shader.
order: 13
part: Fundamentals
---

**The problem:** wood repeats, so one image works for many things. A map does not repeat. Each coast is in only one place, and nobody has a photo of a world you have just invented.

You paint that map yourself. In this chapter you make a globe for the study, paint the continents on the sphere and mark its cities. At the end, a shader makes the sun rise and the cities light up at night.

![The globe between day and night](../../assets/blender/globe-shader.jpg)

## The globe

A desk globe is three things: the ball, a stand and an arc that holds it. The ball leans 23.5 degrees, the same as the real Earth.

1. Add `mesh uv sphere`. In the `N` panel, type `0.26` in the three sizes, `0.25` in the height and `23.5` in the Y rotation. Search for `shade smooth` and name it `Globe`.
2. Add `curve circle` at the same height, with an X rotation of `90` and a Y rotation of `23.5`. Go in with `Tab`, press `S` and type `0.155`.
3. Select the point on the left and delete it with `X`, **Vertices**. Search for `toggle cyclic` to open the circle. Go out with `Tab`.
4. In the curve tab, open **Geometry** and set **Depth** to `0.005`. Name it `Arm`.

![The ball and the arc](../../assets/blender/clips/c13-ball.mp4)

**Why a UV sphere?** Because it already has its UV, and it is the one of a real map. From left to right it goes around the world, and from bottom to top it goes from one pole to the other.

The stand is three cylinders: the axis that goes through the ball, a post and a round base.

| Piece | Width | Height | Height of the center | Y rotation |
| --- | --- | --- | --- | --- |
| `Axis` | 0.007 | 0.318 | 0.25 | 23.5 |
| `Post` | 0.018 | 0.085 | 0.056 | 0 |
| `Foot` | 0.15 | 0.022 | 0.011 | 0 |

Apply the scale of the base with `Ctrl + A`, **Scale**, and give it a **Bevel** of `0.006` with 3 segments.

![The stand of the globe](../../assets/blender/clips/c13-stand.mp4)

## An empty image

To paint you need a UV and an image. The UV is already there. The image is missing.

What size? The ball is 0.82 meters around. With an image 2048 pixels wide, each millimeter has two and a half pixels. That is enough for an object on a desk. The height is half of that, because from one pole to the other there is half a turn.

1. Click the ball and open **Texture Paint**. With the mouse over the ball, press `/` on the numeric keypad: the rest disappears and does not get in the way. If you have no numeric keypad, search for `local view` with `F3`.
2. At the top, open the menu that says **Material** or the name of the image. Press **+** and choose **Base Color**.
3. Type `Map` in **Name**, `2048` in **Width** and `1024` in **Height**. Turn off **Alpha**, because the map is not transparent.
4. In **Color**, type `2B5F78` in **Hex**. It is the sea. Press **Add**.

![The image of the sea](../../assets/blender/clips/c13-slot.mp4)

On the left is the flat image. On the right, the ball. They are the same image: what you paint on one side appears on the other.

## From big to small

Where do you start a world? With what you can see from far away. If you start with the mountains, you will paint them on a continent that you are going to move later.

| Order | What you paint | Brush | Size |
| --- | --- | --- | --- |
| 1 | The shallow water | **Paint Hard** | 60 |
| 2 | The coast and the inside | **Paint Hard** | 26 and 70 |
| 3 | The ice of the poles | **Paint Hard** | 80 |
| 4 | Deserts and forests | **Paint Soft** | 90 and 70 |
| 5 | The mountains | **Paint Hard** | 9 |

The color of the brush is the first square at the top. The size is in the tool tab, on the right. You can also press `F` and move the mouse.

1. With the color `5E9CA8`, draw the outline of a continent. Make it go in and out: a straight coast looks fake.
2. Change to `9C9A5B` and to a thinner brush. Go over the same outline. A light border stays around it, which is the shallow water.
3. Raise the size and fill the inside.

![The first continent](../../assets/blender/clips/c13-land.mp4)

Turn the ball and paint two more. Look at the empty side too: a big ocean makes the continents stand out more.

![The rest of the world and the poles](../../assets/blender/clips/c13-world.mp4)

**Why on the ball and not on the flat image?** Look at the islands in the image: the ones near the poles come out stretched. On the ball they are round. Near a pole, a small piece of the ball takes up a lot of width in the image. If you paint flat, you have to calculate that stretch. If you paint on the ball, Blender calculates it.

Now the details. A desert does not end in a line, so use **Paint Soft**, which fades at the border. A mountain range is a line: paint it as a zigzag, short and uneven.

![Deserts, forests and mountains](../../assets/blender/clips/c13-detail.mp4)

| Area | Color |
| --- | --- |
| Desert | `C9A66B` |
| Forest | `5F7A45` |
| Mountains | `5A4230` |
| Ice | `E8E6DC` |

**Why such dull colors?** Because it is a map printed on old paper. And because the light of the shader will make them stronger. If they are already at the maximum, they have no room to go up.

## Save what you paint

What you paint is only in memory. If you save the `.blend` and close it, the paint can be lost, because the image is saved separately. While recording this chapter, the first continent disappeared that way.

In the image area, open the **Image** menu and choose **Pack**. The image stays inside the `.blend`. Then save with `Ctrl + S`. Do it every few minutes. If you see an asterisk next to **Image**, there is paint that is not saved.

## The border of the UV

Look at the top of the flat image. There are triangles of sea between the triangles of ice. No face uses them, and that is why the brush did not touch them.

They seem not to matter, but they do. When the object is far away, the graphics card uses a smaller copy of the image. In that copy, each pixel mixes several neighbors, and the sea gets into the ice. Blue lines appear at the pole.

The solution is to paint outside the faces too. Pass a brush of `90` over the whole strip at the top and the one at the bottom, this time on the flat image.

## The lights of the cities

At night, the cities shine and the sea does not. How does the shader know? With a second image: black, with a white dot in each city. It connects to **Emission**, which is the light that comes out of the object itself.

1. In the material tab, open **Emission** and set **Strength** to `1`.
2. Click the circle of **Color** and choose **Image Texture**. The ball turns pink: the image is missing.
3. Press **New**. Name it `Lights`, `2048` by `1024`, without **Alpha**. It is already black.
4. With the mouse over the ball, press `Z` and `2` to see the material.
5. Check that it says `Lights` at the top and not `Map`. With white and size `11`, make one click for each city.

![The strip of the poles and the cities](../../assets/blender/clips/c13-city.mp4)

**Where are there cities?** Think about it before you click. On the coast, because there are ports. Near the forests, because there is water. Almost none in the desert or on the ice. Put them in groups of two or three, with gaps between the groups.

**Why white and not orange?** Because this image does not store a color. It says where there is light and how much. The shader sets the color, and so you can change it without painting again.

## One object with three parts

You still have to tell the shader what is world, what is brass and what is wood. You do it as in the other chapters, with the color of the vertices.

1. Leave the isolated view with `/`, open **Layout** and go back to **Object Mode**.
2. Put a material `Wood` on the base, with color `4A2A16`. Put another one, `Brass`, on the post, with color `C08A3E`, **Metallic** at `1` and **Roughness** at `0.3`.
3. Select the arc, the axis and, last, the post. Press `Ctrl + L`, **Link Materials**. Search for `visual geometry`, join with `Ctrl + J` and name it `Stand`.
4. In **Vertex Paint**, fill with `Ctrl + X`: `Stand` with green, `00FF00`. The base with red, `FF0000`, after you search for `visual geometry`. The ball with black, `000000`.
5. With the ball selected last, press `A` and `Ctrl + J`.

![The materials, the mask and the joining](../../assets/blender/clips/c13-parts.mp4)

**Why does the stand have its own material?** If it has none, when you join it it uses the one of the ball, and the stand comes out painted with the map.

Export it as `globe.glb`, just like in chapter 5. It weighs half a megabyte, with the two images inside.

## With shaders: day and night

**What do I want to see?** The world turns slowly. On one side it is day. On the other it is night, and the cities light up.

- **How does the world turn, if the model is still?** The image moves to one side. As it goes all the way around, it never ends.
- **What is day?** What faces the sun. It is the same calculation the light does: the normal with the direction of the sun.
- **How does it know that the sea is sea?** No image says so, but there is a clue. In the sea there is more blue than red. On land there is more red than blue.
- **And the clouds?** Patches of random numbers, mixed, like the dust of chapter 12. They cover the map, the reflection and the cities too.

Create `Planet.cs`:

```csharp title="Planet.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace BlenderShaders;

public struct PlanetSettings
{
    public float Spin;      // ui: 0..1 default 0.3
    public float Hour;      // ui: 0..1 default 0.3
    public float Lights;    // ui: 0..4 default 2
    public float Clouds;    // ui: 0..1 default 0.5
    public vec4 CityColor;  // ui: color default 1,0.62,0.22
}

public class Planet : Scene
{
    [uniform, layout(0, 1)]
    protected PlanetSettings Settings;

    [layout(0, 2)]
    protected sampler2D ColorMap;

    [layout(0, 3)]
    protected sampler2D Emission;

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
        vec3 light = ToLightSource();
        vec3 camera = ToCamera(pixel.Point);
        vec3 middle = normalize(light + camera);
        float front = max(dot(n, camera), 0f);

        // 1. The world turns: the image moves to one side and the model stays still.
        vec2 uv = new vec2(pixel.Uv.X - Data.Time * Settings.Spin * 0.1f, pixel.Uv.Y);
        vec3 map = Three(texture(ColorMap, uv));
        float city = texture(Emission, uv).X;

        // 2. The sea is what has more blue than red.
        float sea = smoothstep(0.02f, 0.12f, map.Z - map.X);

        // 3. The sun of the map goes around with Hour. Where it reaches, day is 1. Where it does not, 0.
        float angle = Settings.Hour * 6.2832f;
        vec3 sun = normalize(new vec3(sin(angle), 0.25f, cos(angle)));
        float sunny = dot(n, sun);
        float day = smoothstep(-0.12f, 0.25f, sunny);

        // 4. The clouds: two sizes of patches that move more slowly than the world.
        vec3 wind = new vec3(Data.Time * 0.05f, 0f, Data.Time * 0.03f);
        float blend = Patches(n * 3f + wind) * 0.62f + Patches(n * 9f + wind * 2f) * 0.38f;
        float cloud = smoothstep(0.9f - Settings.Clouds * 0.55f, 1.18f - Settings.Clouds * 0.55f, blend + 0.12f);

        // 5. The day part: the map, the reflection on the sea and the clouds on top.
        vec3 land = map * (map + new vec3(0.3f, 0.3f, 0.3f));
        float reflection = pow(max(dot(n, normalize(sun + camera)), 0f), 60f) * sea * (1f - cloud);
        vec3 bright = mix(land, new vec3(0.85f, 0.87f, 0.9f), cloud * 0.85f) * (0.25f + max(sunny, 0f) * 0.95f);
        bright = bright + new vec3(1f, 0.9f, 0.7f) * (reflection * 0.7f);

        // 6. The night part: almost no light, and the cities you painted.
        vec3 dark = land * new vec3(0.05f, 0.07f, 0.14f);
        dark = dark + Three(Settings.CityColor) * (city * Settings.Lights * (1f - cloud * 0.8f));

        // 7. The air: a blue border on the day side.
        vec3 world = mix(dark, bright, day);
        world = world + new vec3(0.25f, 0.5f, 0.95f) * (pow(1f - front, 3f) * (0.15f + day * 0.75f));

        // 8. The stand: brass where the color is green and wood where it is red.
        float shine = pow(max(dot(n, middle), 0f), 40f);
        float soft = 0.2f + max(dot(n, light), 0f) * 0.8f;
        vec3 brass = new vec3(0.62f, 0.4f, 0.14f) * (soft * 0.8f) + new vec3(1f, 0.8f, 0.45f) * (shine * 0.9f + pow(1f - front, 3f) * 0.3f);
        vec3 wood = new vec3(0.2f, 0.09f, 0.04f) * soft + new vec3(1f, 0.9f, 0.8f) * (shine * 0.25f);
        vec3 color = mix(world, brass, step(0.5f, pixel.Color.Y));
        color = mix(color, wood, step(0.5f, pixel.Color.X));
        return new vec4(pow(color, new vec3(0.75f, 0.75f, 0.75f)), 1f);
    }
}
```

Read it in parts:

| Part | What it does |
| --- | --- |
| 1 | Subtracts time from U. Both images use the same `uv`, so the cities travel with their coast |
| 2 | `map.Z - map.X` is blue minus red. Ice has almost the same of both, so it does not count as sea |
| 3 | `day` goes from 0 to 1 in a soft strip. That strip is the sunrise |
| 4 | Two sizes of patches: the big ones give the shape and the small ones break the border |
| 5 | The reflection is multiplied by `sea`. Land does not reflect the sun |
| 6 | Night keeps very little color, a bit bluer. The cities go on top |
| 7 | You see the air more at the border, because there you look at it sideways |
| 8 | The mask chooses: green, brass; red, wood |

**Why does the sun not use the light of the viewer?** Because the globe is an object inside a room. The lamp of the study lights the brass, and the map has its own sun. So you can move the hour without moving the lamp.

**How does each image arrive?** By its name, as in chapter 12. `Emission` contains `emis`, and the viewer gives it the image of the lights. `ColorMap` receives the color one.

### Look at it

1. Choose **Planet** and drag `globe.glb`. The world starts to turn.
2. Lower `Clouds` to 0, to see the map well.
3. Move `Hour` from 0 to 1 slowly. Watch how the cities light up when night reaches them.
4. Go back to 0.05 and look for the reflection of the sun. It disappears when a continent passes by.
5. Raise `Clouds` and look at the cities: they go dark underneath.
6. Change `CityColor`. With green, the world looks like another planet.

![Day and night in the Shader Viewer](../../assets/blender/en/see-globe.mp4)

## Common mistakes

| What happens | Why | What to do |
| --- | --- | --- |
| The brush paints nothing | Another image is selected, or the object has none | Look at the name in the menu at the top |
| The color looks lighter on the ball | You are seeing the shine of the light | Look at the color in the flat image |
| The stroke has dots of many colors | You chose **Blur** or **Sharpen** | Choose **Paint Hard** or **Paint Soft** |
| There are lines at the poles from far away | The outside of the faces is not painted | Pass the brush over the strip |
| I painted the cities on the map | The slot was `Map` | `Ctrl + Z`, and change to `Lights` |
| The continent was gone when I opened it | The image was not saved | **Image**, **Pack**, and then save |

## Challenges

1. Paint ship routes: thin dotted lines between cities, on the `Map` image.
2. Add a control that removes the clouds only at night.
3. Make the sunrise orange. Look for the points where `day` is close to 0.5.
4. Paint the cover of the book of chapter 11. Its UV is ready.

## Files

- [globe-start.blend](/assets/blender/files/globe-start.blend): the globe without paint.
- [globe.blend](/assets/blender/files/globe.blend): the finished globe, with the two images inside.
- [globe-map.png](/assets/blender/files/globe-map.png) and [globe-lights.png](/assets/blender/files/globe-lights.png): the two painted images.
- [globe.glb](/assets/blender/files/globe.glb): the model for the viewer.

## Explain it yourself

A friend paints a round island on the flat image, very close to the top border, and on the ball it comes out squashed. Then they paint orange cities and suddenly want them to be blue. Explain what happened to the island and how they could avoid painting the cities twice.
