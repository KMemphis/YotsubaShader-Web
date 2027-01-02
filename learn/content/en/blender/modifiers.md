---
title: Modifiers
summary: Add bevels, rings, holes and copies that you can change at any moment, and finish the telescope.
order: 6
part: Fundamentals
---

**The problem:** the telescope has its big shapes, but its edges are perfect and the rings are missing. You could bevel each piece by hand, as you did with the lantern. What if tomorrow you want thinner edges? You would have to repeat all nine pieces.

A **modifier** does that work for you and lets you change your mind.

![The telescope in big shapes and the finished telescope](../../assets/blender/telescope-steps.jpg)

## What a modifier is

It is an operation that Blender calculates on your mesh **without changing it**. Your cylinder still has the same points as always. What you see on the screen is the result of the calculation.

| | By hand | With a modifier |
| --- | --- | --- |
| The original mesh | Changes forever | Stays the same |
| Changing a number one week later | You have to redo it | You write another number |
| Using it on nine pieces | Nine times | You copy it |
| Touching one exact point of the result | You can | You cannot, until you turn it into a mesh |

When to use each one: if the operation can be said with numbers, like "three copies every 13 centimeters", use a modifier. If it depends on what you see at one exact point, do it by hand.

## Edges that catch the light

In real life almost no edge is a perfect line. It is a little worn, and that narrow strip reflects the light. A small bevel is what helps an object look real the most.

Open `telescope.blend`.

1. Select the reference image and press `H` to hide it.
2. Press `A` to select everything, `Ctrl + A` and **Scale**.
3. Select the front part of the tube. In the properties, open the tab with the wrench: those are the modifiers.
4. Press **Add Modifier**, write `bevel` and press `Enter`.
5. In **Amount**, write `0.004`. In **Segments**, write `2`.

![Apply the scale, add the bevel and copy it to all the pieces](../../assets/blender/clips/c06-bevel.mp4)

**Why do you have to apply the scale?** The modifier works with the measurements of the mesh before it is scaled. The tube was a 2-meter cylinder made small. Without applying the scale, the bevel shrinks too, and more in one direction than in the other.

**Why 4 millimeters?** The tube is 14 centimeters thick. A bevel of about 3 out of every 100 can be noticed without deforming the piece. If the object were a house, you would use centimeters.

### Copy it to the others

1. Press `A` to select everything.
2. Press `Shift` and click the piece that has the bevel. It becomes the **active** one: the one with the lightest outline.
3. Press `F3`, write `copy modifiers` and press `Enter`.

In Blender, the active piece is the one that gives, and the other selected ones are the ones that receive. You will see this rule many times.

## The rings: Array

In the drawing there are three equal rings, 13 centimeters apart. **Array** repeats an object as many times as you say.

1. Add a `mesh cylinder` of `0.124`, `0.124` and `0.02`. In **Location**, write `-0.13`, `0` and `1.35`. In **Rotation Y**, write `90`.
2. Press `F3`, write `rotation scale` and press `Enter`. The rotation and the scale are applied.
3. Add the `array` modifier.
4. In **Offset Method**, choose **Offset**: the distance is written in meters.
5. In **Translation X**, write `0.13`. Move **Count** to `5` and go back to `3`.

![A ring repeated three times](../../assets/blender/clips/c06-array.mp4)

**Why apply the rotation too?** The ring was laid down with a 90-degree rotation, and its axes turned with it. When you apply it, X is the X axis of the scene again, and the copies come out along the tube.

### In a circle too

The legs need three metal tips. It is the same idea, around a center.

1. Add a `mesh cone` of `0.04`, `0.04` and `0.07`. In **Location**, write `0.5`, `0` and `0.035`. In **Rotation X**, write `180` so that it points down.
2. Press `Ctrl + A` and choose **All Transforms**. The origin point goes to the center of the scene, which is the center of the tripod.
3. Add the `array` modifier and, in **Shape**, choose **Circle**.

![Three tips spread in a circle](../../assets/blender/clips/c06-tips.mp4)

The three copies turn around the origin of the object. That is why it had to go to the center first.

## The knobs: Mirror

The telescope has a knob on each side to focus. **Mirror** creates the other side.

1. Add a `mesh cylinder` of `0.05`, `0.05` and `0.03`. In **Location**, write `0.2`, `-0.07` and `1.35`. In **Rotation X**, write `90`.
2. Press `F3`, write `rotation scale` and press `Enter`.
3. Add the `mirror` modifier.
4. In **Mirror Object**, press the eyedropper and click the tube. The mirror is now at the center of the tube.
5. In **Axis**, check **Y** and remove **X**.

![A knob and its copy on the other side](../../assets/blender/clips/c06-mirror.mp4)

You will use it a lot with the characters: you model half a face, and the other half makes itself.

## The hole of the lens: Boolean

**Boolean** uses one object to cut another. The front part is a solid cylinder and it needs a hole.

1. Add a `mesh cylinder` of `0.115`, `0.115` and `0.1`. In **Location**, write `0.6`, `0` and `1.35`. In **Rotation Y**, write `90`. It is the piece that cuts.
2. Select the front part and add the `boolean` modifier. It is already set to **Difference**: remove.
3. In **Object**, press the eyedropper and click the piece that cuts.
4. Select the piece that cuts and press `H`. The hole appears.

![A cylinder cuts the hole of the lens](../../assets/blender/clips/c06-boolean.mp4)

The piece that cuts has to stay in the file. If you delete it, the hole disappears.

## The order matters

Look at the edge of the hole. It is sharp, even though the piece has a bevel. Why?

Blender calculates the modifiers **from top to bottom**, and each one receives the result of the previous one.

| Order | What happens |
| --- | --- |
| Bevel, then Boolean | The edges are rounded and then it is cut: the cut stays sharp |
| Boolean, then Bevel | It is cut and then all the edges are rounded, the new ones too |

Open the arrow of the **Boolean** modifier and choose **Move to First**.

![The same model with the modifiers in another order](../../assets/blender/clips/c06-order.mp4)

When a result is not what you expected, read the list from top to bottom and ask yourself what each one receives.

## The lens

Add a `mesh uv sphere` of `0.03`, `0.115` and `0.115`. In **Location**, write `0.56`, `0` and `1.35`. A flattened sphere has the curve of a lens.

![The lens inside the hole](../../assets/blender/clips/c06-lens.mp4)

## Remove the flat faces

The tubes look as if they were made of strips. They are the faces of the cylinder, and each one is lit as if it were flat. With more faces you would notice it less, but the model would be heavier. There is another solution: to light the neighboring faces as if they were one surface.

1. Press `A`.
2. Press `F3`, write `shade auto smooth` and press `Enter`.

![The strips of the tube disappear](../../assets/blender/clips/c06-smooth.mp4)

The shape is the same. **Auto** means that it only smooths where the faces form a small angle, of less than 30 degrees. The edges of the legs are still sharp. In chapter 9 you will see how it works inside.

Save the file as `telescope-modifiers.blend`. It is your version for making changes.

## Prepare the parts

The telescope has three materials, and the shader needs to know which is which. For the next step, work in another copy: use **File**, **Save As** and call it `telescope-final.blend`.

1. Press `A`. Press `F3`, write `visual geometry` and press `Enter`. Blender turns what you see into a real mesh, and the modifiers disappear from the list.
2. Select the main tube and the three legs. Press `Ctrl + J`, call it `Wood` with `F2` and hide it with `H`.
3. Select the lens, call it `Glass` and hide it.
4. Press `A` and then `Shift` and click the center of the tripod. Join everything with `Ctrl + J` and call it `Brass`.
5. Press `Alt + H` to see everything. Delete the image and the piece that cuts.

![Turn it into a mesh, join by material and give names](../../assets/blender/clips/c06-parts.mp4)

**Why convert now?** When you join several pieces, only the modifiers of the active one stay. The others would be lost, and the rings and the knobs with them.

### One number for each material

In the lantern you used black and white: two parts. Now there are three. The color has a red number, a green one and a blue one, so each of them can mark a part.

| Part | Color | Red | Green |
| --- | --- | --- | --- |
| Brass | Black `000000` | 0 | 0 |
| Wood | Green `00FF00` | 0 | 1 |
| Glass | Red `FF0000` | 1 | 0 |

1. Select `Brass`, enter **Vertex Paint** and press `Ctrl + X`. Go back to **Object Mode**.
2. Select `Wood` and enter **Vertex Paint**. Click the first color and write `00FF00` in **Hex**. Click outside and press `Ctrl + X`.
3. Do the same with `Glass` and the color `FF0000`.

![One color for each material](../../assets/blender/clips/c06-paint.mp4)

Export as in chapter 5: **Remember Export Settings**, **Apply Modifiers** and **Use Vertex Color** set to **Active**. Call it `telescope.glb`.

## With shaders: a gleam that crosses the lens

**What do I want to see?** Brass that can be polished, varnished wood and a lens that reflects a passing light.

- **What changes between old brass and polished brass?** The old one is dark and has a wide, weak highlight. The polished one reflects what is around it. The viewer has nothing around, so I make it up: light above and darkness below.
- **How does a reflection move across the lens?** The lens is curved, and at each point the normal looks at a different place. I choose a strip of normals and move it with time.
- **What do I ask from the model?** The three parts and smooth normals. With flat faces, the highlight would look broken into pieces.

Create `Telescope.cs` in the same project:

```csharp title="Telescope.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace BlenderShaders;

public struct TelescopeSettings
{
    public float Polish;      // ui: 0..1 default 0.6
    public float Glint;       // ui: 0..2 default 1
    public float Rim;         // ui: 0..2 default 0.6
    public vec4 Varnish;      // ui: color default 0.34,0.13,0.06
}

public class Telescope : Scene
{
    [uniform, layout(0, 1)]
    protected TelescopeSettings Settings;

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
        float light = max(dot(n, l), 0f);
        float reflection = max(dot(n, normalize(l + v)), 0f);
        float rim = pow(1f - max(dot(n, v), 0f), 3f);
        vec3 night = new vec3(0.25f, 0.4f, 0.8f) * (rim * Settings.Rim);

        // 1. Brass: the old one is dark and dull. The polished one reflects a bright light above and nothing below.
        vec3 r = reflect(-v, n);
        float around = smoothstep(-0.15f, 0.25f, r.Y) * (0.45f + r.Y * 0.55f);
        vec3 old = new vec3(0.20f, 0.15f, 0.08f) * (0.25f + light) + new vec3(0.25f, 0.2f, 0.12f) * pow(reflection, 6f);
        vec3 polished = new vec3(0.85f, 0.56f, 0.2f) * (0.1f + light * 0.3f + around * 0.75f)
                      + new vec3(1f, 0.88f, 0.6f) * pow(reflection, 90f);
        vec3 brass = mix(old, polished, Settings.Polish) + night;

        // 2. Wood: its color and a soft highlight of varnish.
        vec3 wood = Three(Settings.Varnish) * (0.2f + light)
                  + new vec3(1f, 0.9f, 0.8f) * (pow(reflection, 24f) * 0.18f) + night;

        // 3. Glass: a strip of normals lights up and crosses the lens.
        float place = n.Y * 0.8f + n.Z * 0.6f;
        float step = fract(Data.Time * 0.25f) * 3f - 1.5f;
        float far = (place - step) * 5f;
        float strip = exp(-far * far);
        vec3 glass = new vec3(0.03f, 0.06f, 0.11f) + new vec3(0.35f, 0.2f, 0.6f) * rim
                   + new vec3(0.75f, 0.9f, 1f) * (strip * Settings.Glint);

        // 4. Green chooses the wood and red chooses the glass. The rest is brass.
        vec3 color = mix(brass, wood, pixel.Color.Y);
        color = mix(color, glass, pixel.Color.X);
        return new vec4(color, 1f);
    }
}
```

The last two mixes go one after the other. The first one decides between brass and wood, and the second one puts the glass on top. With blue you could add a fourth part in the same way.

### Look at it

1. In the Shader Viewer, choose **Telescope** and drag `telescope.glb`.
2. Turn until you see the lens from the front. Every four seconds a light crosses it.
3. Move `Polish` from 0 to 1 and look at the rings.
4. Raise `Glint` to 2 and lower it to 0.
5. Change `Varnish` to a dark blue. Only the wood changes.

![The telescope in the Shader Viewer](../../assets/blender/en/see-telescope.mp4)

![The telescope with old brass, with polished brass and with another varnish](../../assets/blender/telescope-shader.jpg)

## Common mistakes

| What happens | Why | What to do |
| --- | --- | --- |
| The bevel is wider on one side | The scale is not applied | `Ctrl + A`, **Scale** |
| The bevel does not grow even if you raise the number | It meets another edge and stops | Lower **Amount** or make the piece bigger |
| The copies of the Array go in another direction | The object is rotated | Apply the rotation |
| The hole of the Boolean does not appear | The object that cuts is missing, or they do not touch | Check **Object** and move the piece |
| When you join pieces the rings disappear | Only the modifiers of the active one stay | Turn them into a mesh before joining |
| The whole telescope is brass in the viewer | The color was not exported | **Use Vertex Color** set to **Active** |

## Challenges

1. Open `telescope-modifiers.blend` and change the three rings for six closer ones. How many numbers have you touched?
2. Make a ladder with two cubes and an Array. Change its height by changing a single number.
3. Mark the rings with blue instead of black and make the shader turn them into silver.
4. Make a cart wheel: an Array in a circle for the spokes.

## Files

- [telescope-modifiers.blend](/assets/blender/files/telescope-modifiers.blend): with all the modifiers.
- [telescope-final.blend](/assets/blender/files/telescope-final.blend): converted, joined and painted.
- [telescope.glb](/assets/blender/files/telescope.glb): the exported model.

## Explain it yourself

You have a cube with an Array and a Bevel. Explain whether anything changes if you put one before the other, and which of the two orders gives Blender less work.
