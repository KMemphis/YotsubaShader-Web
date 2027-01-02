---
title: PBR materials
summary: Understand color, metal and roughness, give materials to a writing set and use the same numbers in a shader.
order: 10
part: Fundamentals
---

**The problem:** brass, wax, glass and marble can have the same shape. What makes you tell them apart at once? If you only change the color, everything looks like plastic.

The answer is in how each one gives the light back. In this chapter you learn to describe it with a few numbers, and those numbers are useful in Blender, in an engine and in your shaders.

![The same writing set with smooth materials and with matte materials](../../assets/blender/writing-set-shader.jpg)

## What a PBR material is

PBR means **Physically Based Rendering** (drawing according to physics). The idea is that you write what the material **is** like, not how it looks in one particular scene. That way it works with any light: by day, at night or next to a candle.

The three values you are always going to use are these:

| Value | Question it answers | How much |
| --- | --- | --- |
| **Base Color** | What color is it, without shadows or highlights? | A color |
| **Metallic** | Is it metal? | 0 no, 1 yes |
| **Roughness** | Is it smooth or rough? | 0 mirror, 1 matte |

Try it first on a sphere. Add a `mesh uv sphere` in an empty file and apply `shade smooth`.

1. At the top right there are four balls. Press the third one, **Material Preview**. Blender uses a studio light and you can now see the materials.
2. In the panel on the right, open the **Material** tab, the red ball. Press **New**.
3. In **Base Color**, press the color and type `D9A441` in **Hex**.
4. Drag **Metallic** from 0 to 1. Look at what happens to the color.
5. With **Metallic** at 1, lower **Roughness** to 0 and raise it to 1.

![Metal and roughness on a sphere](../../assets/blender/clips/c10-knobs.mp4)

**What changes with metal?** A metal has no color of its own in its matte part: it only reflects. And its reflection takes the base color. In what is not metal, the reflection is white and weak, and the color is seen in the matte part.

**What changes with roughness?** A smooth surface gives the light back in a single direction, and you see a clear reflection. A rough one spreads it in many directions, and the reflection becomes big, weak and blurry.

**Can I set metal to 0.5?** Almost never. A thing is metal or it is not. Values in between are only useful at the border between two materials, for example where rust covers iron.

## How I choose the numbers

Do not guess them. Look at the real object and answer in this order:

1. Is it metal? That gives you **Metallic**.
2. Do I see the things near it reflected? If I see them clearly, the roughness is between 0 and 0.2. If I only see a patch of light, between 0.3 and 0.6. If I see no highlight, more than 0.7.
3. What color is it in the shade? That is the base color. Do not copy the color of the highlight.

| Material | Color | Metal | Roughness |
| --- | --- | --- | --- |
| Polished marble | `3E5A50` | 0 | 0.12 |
| Brass | `E6C372` | 1 | 0.2 |
| Old iron | `4A4744` | 1 | 0.6 |
| Varnished wood | `5A2E18` | 0 | 0.4 |
| Wax | `F0E3C4` | 0 | 0.5 |
| Paper | `E8DFC8` | 0 | 0.9 |
| Charcoal | `0C0A09` | 0 | 0.9 |

Nothing is completely black or completely white. Charcoal reflects some light, and snow does not reflect all of it. If you use `000000` or `FFFFFF` on something that is not glass, the light stops being noticed.

## The writing set

A **writing set** is the base with an inkwell, a candle and a pen that old desks used to have. You are going to put it in the study of the observatory. It has seven different materials, so it is perfect for practice.

Download `writing-set-start.blend`. The pieces are already made, because here the important thing is the material. If you want to make them yourself, you already know everything you need: cubes with a **Bevel** and cylinders whose radius you change in places.

| Piece | Sizes |
| --- | --- |
| `Base` | 0.3 × 0.16 × 0.02 |
| `Bottle` and its ink, `Ink` | 0.075 × 0.075 × 0.06 |
| `Holder`, the candle holder | 0.096 wide and 0.031 tall |
| `Candle` | 0.028 wide and 0.111 tall |
| `Pen` and `Nib` | 0.19 long between the two |

## The marble and the brass

1. Press **Material Preview**. Select the base and open the **Material** tab. Press **New** and type `Marble` as the name.
2. Set `3E5A50` in **Base Color** and `0.12` in **Roughness**.
3. Select the candle holder. Create a material `Brass` with the color `E6C372`, **Metallic** at `1` and **Roughness** at `0.2`.
4. Select the lid of the inkwell. With `Shift`, also select the nib of the pen and, last, the candle holder.
5. Press `Ctrl + L` and choose **Link Materials**.

![The marble, the brass and the same material on three pieces](../../assets/blender/clips/c10-metal.mp4)

**Why link and not copy?** The three pieces now use the same material. If you change the roughness tomorrow, it changes on all three. And a game draws one material faster than three identical ones.

**Why do you give it a name?** In a scene with a hundred materials, `Material.037` tells you nothing.

## The glass and the ink

Glass does not have a color: it lets the light through. That is called **transmission**.

1. Select the bottle. Create the material `Glass` with the color `FFFFFF` and **Roughness** at `0.02`.
2. Further down, open **Transmission** and set **Weight** to `1`.
3. Press `H` to hide the bottle. Select the ink and create `Ink` with the color `0A1230` and **Roughness** at `0.05`.
4. Put the mouse over the 3D view and press `Alt + H`. The bottle comes back.

![The glass and the ink inside it](../../assets/blender/clips/c10-glass.mp4)

Now there is something strange: you see the glass, but you do not see the ink. Blender uses a fast calculation that looks at the studio light and forgets what is inside. To take it into account you have to turn on two options:

1. In the **Render** tab, the camera, turn on **Raytracing**.
2. Select the bottle and go back to the **Material** tab. Go down to **Settings** and turn on **Raytraced Transmission**.

![Two options to see through the glass](../../assets/blender/clips/c10-ray.mp4)

**Why is it not on already?** Because it is slower. A game has the same problem, and that is why almost all of them use tricks with glass. Further down you make one.

**What is the IOR?** It says how much the light bends when it goes in. Water has 1.33 and glass 1.5. Blender already comes with 1.5, which is right for almost everything.

## The wax and the flame

1. Select the candle. Create `Wax` with the color `F0E3C4`.
2. Open **Subsurface** and set **Weight** to `0.4`. The light goes a little into the wax, spreads inside and comes out somewhere else. It also happens in skin, milk and leaves.
3. Select the flame and create `Flame`. Open **Emission**, set the color `FF9A3C` and **Strength** at `2`. Now the flame gives its own light.

![The light that goes into the wax and the light that comes out of the flame](../../assets/blender/clips/c10-wax.mp4)

Make the two that are missing yourself with the table: `Wood` for the pen and `Charcoal` for the wick.

## What reaches the game

When you export, the `.glb` file stores the color, the metal, the roughness and the emission. Many engines read them on their own. The Shader Viewer does not use those single values: it shows whatever **your** shader says.

That is good for learning, because you are going to make the material yourself. But how does the shader know which part is brass and which is wax? In the same way as in the clock, with the color of the vertices.

| Piece | Red | Green | Blue | Hex |
| --- | --- | --- | --- | --- |
| Marble | 0 | 0 | 0 | `000000` |
| Brass | 0 | 1 | 0 | `00FF00` |
| Glass | 1 | 0 | 0 | `FF0000` |
| Wax | 0 | 1 | 1 | `00FFFF` |
| Flame | 1 | 1 | 1 | `FFFFFF` |
| Wood | 1 | 0 | 1 | `FF00FF` |
| Wick | 0 | 0 | 1 | `0000FF` |

1. Save a copy as `writing-set-final.blend`.
2. Delete the ink. The shader is going to paint it.
3. Convert everything with `visual geometry`, join the three brass pieces and paint each piece with its color.
4. Export it as `writing-set.glb`.

![Deleting the ink, joining and painting](../../assets/blender/clips/c10-paint.mp4)

From chapter 11 on, the color and the roughness are going to be in images, and then one piece will be able to have many different values.

## With shaders: the light of a candle

**What do I want to see?** The same materials as in Blender, a candle that lights what is near it and an inkwell that can be emptied.

- **What does each material need?** Color, metal and roughness. I choose them with the masks.
- **How does the highlight change with roughness?** With little, it is small and strong. With a lot, it is big and weak. The total light is the same: it is only spread out.
- **How does the candle light things?** Like any other light, but it comes from a point. The further away the surface is, the less light it gets.
- **How do I see the ink if the glass is not transparent?** With a trick. At each point of the glass I look at the height. Below the level I paint ink, and above it I paint what would be behind.

The colors of the shader are the ones in the table, but written in another way. Calculations with light need **linear** values. In the color picker of Blender, press **Linear** and **RGB**, and copy the three numbers. The marble `3E5A50` is `0.048`, `0.102` and `0.08`.

The base of the flame is at `-0.08`, `0.015` and `0.143`. The model measures 0.3, so the scale of the viewer is 2 / 0.3, that is 6.67. Subtract the center of the model, multiply and change the axes, as in the lantern: `-0.533`, `0.347` and `-0.1`.

Create `WritingSet.cs`:

```csharp title="WritingSet.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace BlenderShaders;

public struct WritingSetSettings
{
    public float Candle;       // ui: 0..1 default 1
    public float Ink;          // ui: 0..1 default 0.6
    public float BrassRough;   // ui: 0..1 default 0.2
    public float MarbleRough;  // ui: 0..1 default 0.12
    public vec4 InkColor;      // ui: color default 0.01,0.02,0.07
}

public class WritingSet : Scene
{
    [uniform, layout(0, 1)]
    protected WritingSetSettings Settings;

    // The base of the flame, measured in the viewer.
    protected vec3 Flame()
    {
        return new vec3(-0.533f, 0.347f, -0.1f);
    }

    // What you see when you look in a direction: a room with high windows.
    protected static vec3 Room(vec3 d, float rough)
    {
        float soft = 0.08f + rough;
        float ceiling = smoothstep(-soft, soft, d.Y);
        float window = smoothstep(0.3f + soft, 0.3f - soft * 0.5f, abs(abs(d.X) - 0.42f)) * smoothstep(0.35f + soft, 0.35f - soft * 0.5f, abs(d.Y - 0.5f));
        return new vec3(0.06f, 0.05f, 0.06f) + new vec3(0.2f, 0.21f, 0.27f) * ceiling + new vec3(3.2f, 3.6f, 4.2f) * (window / (1f + rough * 3f));
    }

    // A light on a material: the matte part plus the highlight.
    protected static vec3 Light(vec3 color, float metal, float rough, vec3 n, vec3 v, vec3 l)
    {
        vec3 h = normalize(l + v);
        float nl = max(dot(n, l), 0f);
        float nh = max(dot(n, h), 0f);
        float vh = max(dot(v, h), 0f);

        // 1. The highlight: small and strong if it is smooth, big and weak if it is rough.
        float a = max(rough * rough, 0.004f);
        float d = nh * nh * (a * a - 1f) + 1f;
        float shine = a * a / (d * d * 4f * max(vh * vh, 0.1f));

        // 2. What color it is: white on what is not metal, the color of the metal if it is.
        vec3 white = new vec3(0.04f, 0.04f, 0.04f);
        vec3 reflection = mix(white, color, metal);
        return (color * (1f - metal) + reflection * min(shine, 60f)) * nl;
    }

    [ShaderStage(Stage.Vertex)]
    public Pixel Vertex(VertexIn vertex)
    {
        // 3. The higher the vertex is, the more the flame leans.
        vec4 c = vertex.Color;
        float height = c.X * c.Y * c.Z * max(vertex.Position.Y - Flame().Y, 0f);
        VertexIn moved = vertex;
        moved.Position = vertex.Position + new vec3(sin(Data.Time * 5.3f) + sin(Data.Time * 8.1f), 0f, sin(Data.Time * 6.7f)) * (height * 0.14f);
        return Place(moved);
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelIn pixel)
    {
        vec3 n = normalize(pixel.Normal);
        vec3 v = ToCamera(pixel.Point);
        vec4 c = pixel.Color;

        // 4. The numbers of the Blender table for each mask.
        vec3 marble = new vec3(0.048f, 0.102f, 0.08f);
        vec3 brass = new vec3(0.79f, 0.546f, 0.168f);
        vec3 wax = new vec3(0.871f, 0.768f, 0.552f);
        vec3 wood = new vec3(0.102f, 0.027f, 0.009f);
        vec3 charcoal = new vec3(0.004f, 0.003f, 0.003f);
        vec3 noBlue = mix(marble, brass, c.Y);
        vec3 dark = mix(charcoal, wood, c.X);
        vec3 withBlue = mix(dark, wax, c.Y);
        vec3 color = mix(noBlue, withBlue, c.Z);
        float metal = c.Y * (1f - c.Z) * (1f - c.X);
        float rough = mix(mix(Settings.MarbleRough, Settings.BrassRough, c.Y), 0.42f, c.Z);

        // 5. The inkwell: below the level you see the ink, and above it, the room.
        float glass = c.X * (1f - c.Y) * (1f - c.Z);
        float level = -0.46f + Settings.Ink * 0.36f;
        float full = smoothstep(level + 0.008f, level - 0.008f, pixel.Point.Y);
        vec3 behind = Room(-v, 0.3f) * 0.8f;
        vec3 inside = mix(behind, Three(Settings.InkColor), full);
        color = mix(color, new vec3(0f, 0f, 0f), glass);
        rough = mix(rough, 0.03f, glass);

        // 6. The window: a light with a direction and what is reflected of the room.
        vec3 light = Light(color, metal, rough, n, v, ToLightSource()) * new vec3(0.75f, 0.8f, 0.95f);
        float edge = pow(1f - max(dot(n, v), 0f), 5f) * (1f - rough);
        vec3 white = new vec3(0.04f, 0.04f, 0.04f);
        vec3 mirror = mix(white, color, metal) + new vec3(1f, 1f, 1f) * (edge * 0.6f);
        light = light + mirror * Room(reflect(-v, n), rough) + color * ((1f - metal) * 0.18f) + inside * glass;

        // 7. The candle: it lights more what is near, and trembles a little.
        vec3 toFlame = Flame() + new vec3(0f, 0.1f, 0f) - pixel.Point;
        float near = Settings.Candle * (0.85f + 0.15f * sin(Data.Time * 9f) * sin(Data.Time * 5.7f)) / (0.12f + dot(toFlame, toFlame) * 1.4f);
        light = light + Light(color, metal, rough, n, v, normalize(toFlame)) * new vec3(1f, 0.5f, 0.16f) * (near * 1.5f);

        // 8. Wax lets light through: it glows inside near the flame.
        float isWax = (1f - c.X) * c.Y * c.Z;
        light = light + new vec3(1f, 0.42f, 0.12f) * (isWax * Settings.Candle * 0.9f * exp((pixel.Point.Y - Flame().Y) * 5f));

        // 9. The flame is light: it gets no shadow. Orange at the bottom and yellow at the top.
        float isFlame = c.X * c.Y * c.Z;
        float high = Saturate((pixel.Point.Y - Flame().Y) / 0.26f);
        vec3 fire = mix(new vec3(0.9f, 0.3f, 0.12f), new vec3(1.9f, 1.25f, 0.5f), smoothstep(0f, 0.4f, high));
        light = mix(light, fire * Settings.Candle + new vec3(0.02f, 0.02f, 0.02f), isFlame);

        // 10. Turns the high values into something the screen can show.
        vec3 one = new vec3(1f, 1f, 1f);
        vec3 final = one - exp(light * -1.7f);
        return new vec4(pow(final, new vec3(0.8f, 0.8f, 0.8f)), 1f);
    }
}
```

It is the longest shader so far. Read it in parts:

| Part | What it does |
| --- | --- |
| `Room` | Says what there is in each direction. Metals need it: with nothing to reflect, they look black |
| 1 | `a` is the roughness squared. The smaller it is, the stronger the highlight |
| 2 | On a metal, the reflection has the base color. On the rest it is 4% of white |
| 5 | The level of the ink is a height. `smoothstep` makes the border thin |
| 6 | At a grazing angle, almost everything reflects more. It is called the **Fresnel** effect |
| 7 | The light is divided by the distance squared. The `dot` of a vector with itself is that distance |
| 8 | `exp` drops fast: the wax glows near the flame and fades downwards |
| 10 | Next to the flame the light goes over 1. This curve takes it to between 0 and 1 without cutting it |

### Look at it

1. Choose **WritingSet** and drag `writing-set.glb`.
2. Lower `Candle` to 0. Only the light from the window is left, cold.
3. Raise it again and raise `BrassRough` to 0.8. The brass goes from polished to old.
4. Lower `MarbleRough` to 0 and turn the model. The window is reflected in the base.
5. Move `Ink` from 0 to 1.
6. Change `InkColor` to a dark red.

![The writing set in the Shader Viewer](../../assets/blender/en/see-writing.mp4)

## Common mistakes

| What happens | Why | What to do |
| --- | --- | --- |
| The metal looks black | It has nothing to reflect | Use **Material Preview**, or put surroundings in the shader |
| Everything looks like plastic | Everything has the same roughness | Change the roughness of each piece |
| The color of a hex comes out too light in the shader | It was not turned into linear | Copy the numbers with **Linear** |
| The glass does not show what is inside | Ray tracing is missing | Turn on **Raytracing** and **Raytraced Transmission** |
| The flame looks white | **Strength** is too high | Lower it to 1 or 2 |
| `Alt + H` does nothing | The mouse is over the panel | Put it over the 3D view |

## Challenges

1. Find three objects at home and write down their color, metal and roughness.
2. Make the brass look like old iron without touching the model.
3. Put silver on the lid of the inkwell and brass on the candle holder. What do you have to change in the masks?
4. Make the candle go out little by little when you raise a `Wind` setting.

## Files

- [writing-set-start.blend](/assets/blender/files/writing-set-start.blend): the pieces without materials.
- [writing-set.blend](/assets/blender/files/writing-set.blend): with its seven materials.
- [writing-set-final.blend](/assets/blender/files/writing-set-final.blend): joined and painted.
- [writing-set.glb](/assets/blender/files/writing-set.glb): the exported model.

## Explain it yourself

You have two balls of the same yellow color. One is made of gold and the other of plastic. Explain what you see differently in each one and which numbers achieve it.
