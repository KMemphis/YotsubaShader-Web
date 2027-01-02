---
title: Export and bring it to life
summary: Take the lantern to Yotsuba Shader Hub and light it with a shader that knows which part is glass.
order: 5
part: Fundamentals
---

**The problem:** the lantern is finished, but it lives inside Blender. And even if you take it to the viewer, for the shader it is a list of triangles. It does not know which ones are metal and which ones are glass.

In this chapter you will go the whole way for the first time: mark the parts, export, write the shader and see it. You will repeat it at the end of every piece of the tutorial.

![The lantern in the viewer: off, halfway and on](../../assets/blender/lantern-shader.jpg)

## What the shader needs to know

Always start with the effect and go backwards:

- **What do I want to see?** The glass lights up and the metal does not.
- **What does each pixel have to know?** Whether it is glass or metal. One number is enough: 1 or 0.
- **Where do I store that number?** In each vertex of the model.
- **And how do I write it from Blender?** By painting it.

A model can carry a color in each vertex, called a **Color Attribute**. The shader receives it as four numbers. Nobody forces you to use them as a color: here, white means "glass" and black means "metal".

| Painted | Number the shader receives | It means |
| --- | --- | --- |
| Black | 0 | Metal |
| White | 1 | Glass |

## Mark the parts

Open `lantern.blend`. It has two objects: the metal and the glass that you separated in chapter 3.

1. Select the glass, press `F2` and call it `Glass`. Select the rest and call it `Metal`.
2. With `Metal` selected, open the menu that says **Object Mode**, at the top left, and choose **Vertex Paint**.
3. Two colors appear at the top, black and white. The first one is used. Press `Ctrl + X`: the whole object turns black.
4. Go back to **Object Mode**, select `Glass` and enter **Vertex Paint** again.
5. Press `X` to swap the two colors, and `Ctrl + X` to fill the glass with white.
6. Go back to **Object Mode**.

![Paint the metal black and the glass white](../../assets/blender/clips/c05-color.mp4)

## Export the model

The viewer opens `.glb` files. A `.glb` stores the shape, the colors, the textures and the animations in one file.

1. Open **File**, **Export** and **glTF 2.0**.
2. The options are on the right. Check **Remember Export Settings**: Blender stores them inside your `.blend` and you will not have to repeat them.
3. Open **Data** and then **Mesh**. Check **Apply Modifiers**, which you will need from the next chapter on.
4. Open **Vertex Colors**. In **Use Vertex Color**, choose **Active**.
5. Write `lantern.glb` and press **Export glTF 2.0**.

![The options to export](../../assets/blender/clips/c05-export.mp4)

**Why Active?** By default, Blender exports the color only if a material uses it. The lantern has no materials yet, so the color would be lost. **Active** always exports it.

## Prepare the project

The shader project is for the whole tutorial:

```bash
dotnet new classlib -f net8.0 -n BlenderShaders
```

```bash
cd BlenderShaders
```

```bash
dotnet add package YotsubaShader.GlslSyntax
```

```bash
dotnet add package YotsubaShader.IDE.Analyzer
```

Delete `Class1.cs` and add two files. They are like the ones of the previous tutorials, with one more piece of data: `Color`.

`Data.cs` has the data of the model and of the scene:

```csharp title="Data.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace BlenderShaders;

// What arrives from the model, once per vertex.
public struct VertexIn
{
    [location(0)] public vec3 Position;
    [location(1)] public vec3 Normal;
    [location(2)] public vec2 Uv;
    [location(3)] public vec4 Color;    // what you painted in Vertex Paint
}

// What comes out of the Vertex method.
public struct Pixel
{
    [gl_Position] public vec4 Screen;
    [location(0)] public vec3 Point;
    [location(1)] public vec3 Normal;
    [location(2)] public vec2 Uv;
    [location(3)] public vec4 Color;
}

// What the Fragment method receives: the same data, without the position on the screen.
public struct PixelIn
{
    [location(0)] public vec3 Point;
    [location(1)] public vec3 Normal;
    [location(2)] public vec2 Uv;
    [location(3)] public vec4 Color;
}

// The values that the Shader Viewer fills in every frame.
public struct SceneData
{
    public mat4 World;
    public mat4 InverseWorld;
    public mat4 ViewProjection;
    public vec4 CameraPosition;
    public vec4 LightDirection;
    public vec4 LightColor;      // ui: color
    public float Time;
}
```

The viewer looks for each piece of data by its name. Because the field is called `Color`, it receives the color that you painted.

`Scene.cs` is the base of the shaders that draw a model:

```csharp title="Scene.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace BlenderShaders;

public abstract class Scene
{
    [uniform, layout(0, 0)]
    protected SceneData Data;

    // Takes a vertex of the model to the screen.
    protected Pixel Place(VertexIn vertex)
    {
        vec4 world = Data.World * new vec4(vertex.Position, 1f);

        Pixel pixel;
        pixel.Screen = Data.ViewProjection * world;
        pixel.Point = Three(world);
        pixel.Normal = Three(Data.World * new vec4(vertex.Normal, 0f));
        pixel.Uv = vertex.Uv;
        pixel.Color = vertex.Color;
        return pixel;
    }

    // Direction from a point to the camera.
    protected vec3 ToCamera(vec3 point)
    {
        return normalize(Three(Data.CameraPosition) - point);
    }

    // Direction from the model to the light.
    protected vec3 ToLightSource()
    {
        return normalize(Three(Data.LightDirection));
    }

    // The first three numbers of a vec4.
    protected static vec3 Three(vec4 v)
    {
        return new vec3(v.X, v.Y, v.Z);
    }

    // A number between 0 and 1.
    protected static float Saturate(float x)
    {
        return clamp(x, 0f, 1f);
    }
}
```

## With shaders: light the lantern

Calculate the two parts separately and choose at the end. This way you can think about each one on its own:

| Part | What you see | What it is calculated with |
| --- | --- | --- |
| Metal | A dark color, a highlight and a blue rim | The normal, the light and the camera |
| Glass, off | Almost black, with the blue rim | The normal and the camera |
| Glass, on | More light at the bottom, where the flame is | The height of the point and the time |

**How do I make the flame tremble?** A single wave repeats and you notice it. Add two with different speeds: the repetition takes much longer to be seen.

**And the height?** The viewer centers every model and scales it so that its longest side measures 2. That is why the height of the lantern goes from -1 to 1, even though in Blender it measures 34 centimeters. The flame is at -0.4.

Create `Lantern.cs`:

```csharp title="Lantern.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace BlenderShaders;

public struct LanternSettings
{
    public float LitAmount;    // ui: 0..1 default 1
    public float Tremble;      // ui: 0..1 default 0.35
    public float Rim;          // ui: 0..2 default 0.7
    public vec4 Fire;          // ui: color default 1,0.52,0.16
}

public class Lantern : Scene
{
    [uniform, layout(0, 1)]
    protected LanternSettings Settings;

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
        vec3 v = ToCamera(pixel.Point);
        vec3 l = ToLightSource();

        // 1. The metal: a little ambient light, the light of the scene and a highlight.
        float light = max(dot(n, l), 0f);
        float highlight = pow(max(dot(n, normalize(l + v)), 0f), 40f);
        vec3 bronze = new vec3(0.30f, 0.21f, 0.12f);
        vec3 metal = bronze * (0.18f + light) + new vec3(1f, 0.85f, 0.6f) * (highlight * 0.5f);

        // 2. The rim: where the surface is seen from the side, the light of the night appears.
        float rim = pow(1f - max(dot(n, v), 0f), 3f);
        metal += new vec3(0.25f, 0.4f, 0.8f) * (rim * Settings.Rim);

        // 3. The glass: the flame is at the bottom, so the light fades with the height.
        float flame = 1f + (sin(Data.Time * 9f) * 0.6f + sin(Data.Time * 23f) * 0.4f) * Settings.Tremble * 0.3f;
        float height = pixel.Point.Y + 0.4f;
        float near = exp(height * height * -3.5f);
        vec3 off = new vec3(0.05f, 0.07f, 0.09f) + new vec3(0.25f, 0.4f, 0.8f) * (rim * 0.6f);
        vec3 glass = off + Three(Settings.Fire) * (near * flame * Settings.LitAmount * 1.7f);

        // 4. What you painted in Blender chooses: 0 is metal and 1 is glass.
        return new vec4(mix(metal, glass, pixel.Color.X), 1f);
    }
}
```

The important line is the last one. `mix` receives the metal, the glass and the number that you painted. With 0 it gives the metal, and with 1 it gives the glass.

## See it

1. Open the `BlenderShaders` folder in the Shader Viewer and choose **Lantern**.
2. Drag `lantern.glb` onto the image.
3. Move `LitAmount` from 0 to 1. The glass turns off and on, and the metal does not change.
4. Raise `Tremble`. Look at the lower part of the glass.
5. Set `Rim` to 0. The roof blends into the background. Raise it again.
6. Change the color of `Fire` to green or blue.

![The lantern in the Shader Viewer](../../assets/blender/en/see-lantern.mp4)

If the whole lantern shines, the color did not arrive. Export again and check **Use Vertex Color**.

## What you have achieved

The same lantern now works for many things without going back to Blender. A game can light it when night falls, put it out with the wind or change its color if there is magic nearby. They are only numbers.

That is the reason to learn both things: **the shape is made once, and the shader uses it in a thousand ways**. But only if the model brings the data.

## Challenges

1. Also paint the piece at the top of the roof white. What happens if you paint it gray?
2. The color has four numbers and you have used one. Use green to mark the base, and make the shader cover it with snow.
3. Make the lantern light up little by little every three seconds using `Time`.

## Files

- [lantern-colors.blend](/assets/blender/files/lantern-colors.blend): the lantern with its parts painted.
- [lantern.glb](/assets/blender/files/lantern.glb): the exported model.

## Explain it yourself

You want a door with runes that shine. Say what you would paint in Blender and what the shader would do with that number.
