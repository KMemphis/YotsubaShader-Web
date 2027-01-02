---
title: Subdivision surfaces
summary: Make soft shapes with few points, model a wing chair and dress it in velvet.
order: 8
part: Fundamentals
---

**The problem:** you want an armchair for the study. It has cushions, soft arms and a curved back. With cubes it looks as hard as a box. If you add hundreds of vertices to make it round, moving an arm means moving hundreds of points.

The solution is to work with **few points** and let Blender calculate the smooth shape.

![The armchair in boxes and the finished armchair](../../assets/blender/armchair-steps.jpg)

## What a subdivision does

The **Subdivision Surface** modifier does two things: it divides each face into four and brings the points closer to each other to smooth them. The mesh you move is still the small one. It is called the **cage**, because it surrounds the final shape.

Try it in a new file with the cube that is already there:

1. Press `Ctrl + 1`. The modifier appears with one level.
2. Press `Ctrl + 2` and `Ctrl + 3`. Each level is smoother, and the cube ends up almost like a ball.
3. Press `Tab`. The points you move are still eight.

![A cube with more levels, and two ways to control it](../../assets/blender/clips/c08-cube.mp4)

Each level multiplies the faces by four. These are the triangles of the armchair you are going to make:

| Level | Triangles |
| --- | --- |
| 0 | 712 |
| 1 | 2,688 |
| 2 | 10,608 |
| 3 | 42,288 |

**Which level do I choose?** The lowest one that looks good from where the player is going to see it. For a piece of furniture, 2 is almost always enough.

## How to decide where it is hard

Subdivision rounds everything. Your job is to say where you want a firmer edge. There are three ways:

| Way | How | When |
| --- | --- | --- |
| A cut near the edge | `Ctrl + R` | You want to decide how much it rounds |
| A **Crease** | `Shift + E` and `1` | You want a completely hard edge |
| A **Bevel** before the subdivision | Modifier | You want the same on all the edges |

**Why does the cut work?** Because the smooth shape stays near the points. If there are two rows of points together, the curve only has that space to bend. The closer they are, the firmer the edge.

## The body of the armchair

Start in an empty file and save it as `armchair.blend`. Do not think about softness yet: make the armchair with boxes.

1. Add a `mesh cube`. In **Dimensions**, type `0.82`, `0.76` and `0.22`. In **Location**, type `0`, `0` and `0.23`. Press `Ctrl + A` and choose **Scale**.
2. Press `Tab`. Put the mouse over the front edge and press `Ctrl + R`. Turn the wheel to have **two** cuts. Click and press `Esc` to leave them in place.
3. Press `S`, `X`, `1.83` and `Enter`. The cuts move apart: the arms are left at the sides.
4. Put the mouse over a side edge and press `Ctrl + R`. Click and press `Esc`. Press `G`, `Y`, `0.2` and `Enter`. The back is left behind.
5. Press `3` and select the five top faces that form a U. Press `E`, `0.2` and `Enter`.
6. Select the three faces of the back. Press `E`, `0.36` and `Enter`.
7. Without losing the selection, press `G`, `Y`, `0.06` and `Enter`. The back leans backward.

![The body of the armchair, made with boxes](../../assets/blender/clips/c08-frame.mp4)

**Where do the measurements come from?** From a person sitting down. The seat is about 50 centimeters from the floor, the arms about 55 and the head reaches almost one meter. If you do not know the size of a piece of furniture, measure one at home.

## The wings

Old armchairs have two pieces at the sides of the head. They were there to stop the cold air and to keep the warmth of the fireplace.

1. Select the top face of the center. Press `G`, `Z`, `0.07` and `Enter`. The back ends in an arch.
2. Select the two front faces of the back that are at the sides, above the arms. Press `E`, `Y`, `-0.17` and `Enter`.
3. Press `2` and select the top front edge of each wing. Press `G`, `Z`, `-0.06` and `Enter`.
4. Select the outer edge of each arm. Press `S`, `X`, `1.1` and `Enter`. The arms open a little.

![The wings and the open arms](../../assets/blender/clips/c08-ears.mp4)

You have 52 points, and the armchair can already be recognized. If it cannot be recognized in boxes, it will not be recognized when it is smooth either.

## Make it soft

1. Go out with `Tab` and press `Ctrl + 2`. It is too soft: it looks like dough. Press `Ctrl + Z`.
2. Add a **Bevel** modifier with **Amount** at `0.03` and **Segments** at `2`.
3. Press `Ctrl + 2` again. Now each edge has several rows of points together, and the shape is kept.
4. Press `F3`, type `shade smooth` and press `Enter`.

![First too soft, then with Bevel](../../assets/blender/clips/c08-soft.mp4)

**Why does the Bevel go first?** Because the list is read from top to bottom. The Bevel adds the rows of points and the subdivision uses them. The other way around, the Bevel would work on a mesh that is already round.

Change **Amount** to `0.06` and then to `0.015`. With a single number you decide if the armchair is soft or firm.

## The cushion

1. Add a `mesh cube` of `0.49`, `0.6` and `0.12`. In **Location**, type `0`, `-0.1` and `0.4`. Apply the scale.
2. Press `Tab` and `3`, and select the top face. Press `I`, `0.1` and `Enter`. Press `G`, `Z`, `0.05` and `Enter`.
3. Go out with `Tab`. Add a **Bevel** of `0.02` with `2` segments and press `Ctrl + 2`.
4. Apply `shade smooth` and name it `Cushion`.

![The cushion, with a higher center](../../assets/blender/clips/c08-cushion.mp4)

**Why does the center go up?** A cushion is full, and the filling pushes more where the cloth has more space. At the edges, the seam holds it.

## The legs

1. Add a `mesh cube` of `0.035`, `0.035` and `0.13`. In **Location**, type `0.33`, `-0.3` and `0.065`. Apply the scale.
2. Press numpad `/`. It is the local view: only the leg is shown.
3. Press `Tab` and `3`, and select the top face. Press `S`, `2` and `Enter`. Go out with `Tab` and press numpad `/` to go back.
4. Add a **Mirror**. In **Mirror Object**, choose the armchair. Check **X** and also **Y**: one leg becomes four.
5. Name it `Legs`.

![One leg and its three copies](../../assets/blender/clips/c08-legs.mp4)

The legs have no subdivision. They are made of cut wood, and their edges have to be hard. The difference between hard and soft is what makes each material clear.

## With shaders: velvet

**What do I want to see?** A cloth that is dark from the front and light at the edges, and that changes tone where someone has touched it.

- **Why does velvet look like that?** It is made of very short hairs that come out of the cloth. From the front you look between them, and you see the dark bottom. From the side you see the tips, which receive the light.
- **Which number says if I look from the front or from the side?** The `dot` between the normal and the direction to the camera: 1 from the front and 0 from the side. It is the same one as in the rim light of the lantern.
- **And if someone passes a hand over it?** The hairs lean. I can lean the normal before doing the calculation.
- **What do I ask from the model?** Smooth normals, because the effect depends on them. That is just what subdivision gives.

### Paint the parts

There are three materials. Since each piece has a single color, you can paint without converting the modifiers.

| Piece | Hex | Red | Green |
| --- | --- | --- | --- |
| `Fabric`: the body | `000000` | 0 | 0 |
| `Cushion`: the cushion | `00FF00` | 0 | 1 |
| `Legs`: the legs | `FF0000` | 1 | 0 |

![Painting the three pieces](../../assets/blender/clips/c08-paint.mp4)

While you paint, the armchair looks softer. When you go back to **Object Mode** it recovers its shape.

Export as always with the name `armchair.glb`. The file uses the level of **Levels Viewport**, not the one of **Render**: if you want a lighter model, lower that number before exporting.

Create `Velvet.cs`:

```csharp title="Velvet.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace BlenderShaders;

public struct VelvetSettings
{
    public float Fuzz;     // ui: 0..2 default 1
    public float Combed;   // ui: -1..1 default 0.35
    public float Patches;  // ui: 0..1 default 0.5
    public vec4 Cloth;     // ui: color default 0.05,0.24,0.25
    public vec4 Cushion;   // ui: color default 0.42,0.09,0.13
}

public class Velvet : Scene
{
    [uniform, layout(0, 1)]
    protected VelvetSettings Settings;

    [ShaderStage(Stage.Vertex)]
    public Pixel Vertex(VertexIn vertex)
    {
        return Place(vertex);
    }

    // A smooth number between 0 and 1 that changes from one place to another.
    protected static float Areas(vec3 p)
    {
        float a = sin(p.X * 5f + sin(p.Y * 4f) * 1.3f);
        float b = sin(p.Y * 6f + sin(p.Z * 5f) * 1.7f);
        float c = sin(p.Z * 5f + sin(p.X * 6f) * 1.5f);
        return 0.5f + (a + b + c) / 6f;
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelIn pixel)
    {
        vec3 n = normalize(pixel.Normal);
        vec3 v = ToCamera(pixel.Point);
        vec3 l = ToLightSource();
        float light = max(dot(n, l), 0f);

        // 1. Which way the cloth is combed: it changes a little in each area.
        float area = (Areas(pixel.Point) - 0.5f) * 2f * Settings.Patches;
        vec3 hair = normalize(n + new vec3(0f, Settings.Combed + area * 0.6f, 0f));

        // 2. From the front you see the dark bottom. From the side you see the tips, which give light.
        float tips = pow(1f - abs(dot(hair, v)), 2f) * Settings.Fuzz;
        vec3 cloth = mix(Three(Settings.Cloth), Three(Settings.Cushion), pixel.Color.Y);
        vec3 pale = cloth * 1.7f + new vec3(0.09f, 0.09f, 0.11f);
        vec3 velvet = cloth * (0.22f + light * 0.75f) + pale * (tips * (0.35f + light * 0.9f));

        // 3. The wood of the legs: a color and a small highlight.
        float shine = pow(max(dot(n, normalize(l + v)), 0f), 40f);
        vec3 wood = new vec3(0.26f, 0.12f, 0.05f) * (0.25f + light) + new vec3(1f, 0.9f, 0.75f) * (shine * 0.35f);

        return new vec4(mix(velvet, wood, pixel.Color.X), 1f);
    }
}
```

Read two lines calmly:

- `hair = normalize(n + …)` leans the normal up or down. With `Combed` at 0 the hairs come out straight.
- `pow(1 - abs(dot(hair, v)), 2)` is 0 from the front and 1 from the side. The `abs` is needed because, when the hairs lean, the `dot` can be negative.

### Look at it

1. Choose **Velvet** and drag `armchair.glb`.
2. Lower `Fuzz` to 0. It is a normal cloth, with no life. Raise it to 1.
3. Move `Combed` from -1 to 1. The light area changes place, as when you pass your hand.
4. Raise `Patches` to 1. There are areas combed in another way.
5. Change the color of `Cloth`. The cushion does not change.

![The velvet armchair in the Shader Viewer](../../assets/blender/en/see-armchair.mp4)

![Without fuzz, with fuzz and with other colors](../../assets/blender/armchair-shader.jpg)

## Common mistakes

| What happens | Why | What to do |
| --- | --- | --- |
| Everything looks like dough | There are no rows of points near the edges | Add a **Bevel** before |
| The Bevel changes nothing | It is below the subdivision | Take it up in the list |
| A dark wrinkle appears | There are two faces in the same place, or repeated points | `A`, `M` and **By Distance** |
| You see flat faces | The smooth shading is missing | `shade smooth` |
| The model is very heavy | The level is too high | Lower **Levels Viewport** |

## Challenges

1. Make a cup: a cylinder with few faces, a subdivision and the handle with a curve.
2. Turn the armchair into a sofa for three people. Which points do you have to move?
3. Make a small cushion for the back, with its four corners thin.
4. Make `Combed` change with time, as if someone passed a hand slowly.

## Files

- [armchair.blend](/assets/blender/files/armchair.blend): the armchair with its modifiers and painted.
- [armchair.glb](/assets/blender/files/armchair.glb): the exported model.

## Explain it yourself

You want a pillow and a book. Say in which one you use a subdivision and in which one you do not, and what you would do so that the edges of the pillow are thinner than its center.
