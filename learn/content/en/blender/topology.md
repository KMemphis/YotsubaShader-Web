---
title: Clean topology and normals
summary: Put a circle in a square without spoiling the mesh, repair a broken model and make a clock that tells the time.
order: 9
part: Fundamentals
---

**The problem:** sometimes a model looks right in Blender and wrong in the viewer. It has dark stains, a hole that should not be there or a face that disappears. The cause is almost always the same: the mesh is dirty.

In this chapter you make a table clock with a clean mesh, and you learn to find and fix the faults of any model.

![The finished clock and its normals](../../assets/blender/clock-shader.jpg)

## What a clean mesh is

The **topology** is the way the vertices, edges and faces are connected. Two models can have the same shape and a different topology.

| Kind of face | Sides | When it is useful |
| --- | --- | --- |
| Quad | 4 | Almost always: it cuts, smooths and animates well |
| Triangle | 3 | In flat or hidden areas |
| N-gon | 5 or more | Only on flat faces you are not going to smooth |

Look at the same idea made in two ways. On the left, the hole was made with a Boolean, and the front face ended up with 17 points on its outline. On the right, everything is quads.

![The same subdivision on a dirty mesh and on a clean one](../../assets/blender/clips/c09-ngon.mp4)

**Why does it happen?** Subdivision divides each face into pieces with four sides. With a quad it knows where to cut. With a huge face it has to take all the cuts to a single point, and the shape breaks.

**So is the Boolean wrong?** No. It worked in the telescope, because it had no subdivision. Always ask yourself what is going to happen to the mesh afterwards.

## A circle inside a square

This problem appears all the time: clocks, buttons, round windows, eyes. The idea is to prepare a **grid** and turn its center into a circle.

Start in an empty file and save it as `clock.blend`.

1. Add a `mesh cube` of `0.2`, `0.1` and `0.24`. In **Location**, type `0`, `0` and `0.145`. Apply the scale.
2. Press `Tab`. Make three vertical cuts with `Ctrl + R` and the wheel, and another three horizontal ones. The front face now has 16 squares.
3. Press `3` and select the four squares in the center.
4. Press `F3`, type `boundary of selected` and press `Enter`. Only the outline stays selected: eight points.
5. Press `Shift + Alt + S`, `1` and `Enter`. This is **To Sphere**: it puts all the points at the same distance from the center.
6. Press `S`, `1.15` and `Enter`. The circle has a radius of about 7.7 centimeters.

![From a grid to a circle](../../assets/blender/clips/c09-grid.mp4)

**Why select only the outline?** Because the point in the center would also move to be at the same distance, and the face would stop being flat.

**Are eight points enough?** Here they are, because a round ring is going to cover the edge. If the edge were visible, you would use a grid with more cuts.

## The recess and the arch

1. Press `3` and select the four faces in the center again. Press `E`, `-0.012` and `Enter`. With a negative number, the face goes in.
2. Press `2`. Select the two top edges at the sides of the center. Press `G`, `Z`, `0.0375` and `Enter`.
3. Select the top edge in the center. Press `G`, `Z`, `0.05` and `Enter`. The top is now an arch.
4. Leave with `Tab`. Add a **Bevel** of `0.005` with `2` segments, press `Ctrl + 2` and apply `shade smooth`. Call it `Body`.

![The recess, the arch and the soft edges](../../assets/blender/clips/c09-hole.mp4)

The cuts of the grid have been useful twice: for the circle and for the arch. A tidy mesh gives you points where you need them.

## The dial and the ring

1. Add a `mesh cylinder` of `0.14`, `0.14` and `0.004`. In **Location**, type `0`, `-0.04` and `0.145`. In **Rotation X**, type `90`. Call it `Dial`.
2. Add a `curve circle` at `0`, `-0.05` and `0.145`, with **Rotation X** at `90`. Press `Tab`, `S`, `0.072`, `Enter` and `Tab`.
3. In **Bevel**, type `0.0055` in **Depth**. Call it `Ring`.

![The dial of the clock and its ring](../../assets/blender/clips/c09-dial.mp4)

## The twelve marks

1. Add a `mesh cube` of `0.005`, `0.002` and `0.012` at `0`, `-0.043` and `0.201`. **Apply the scale** and call it `Marks`.
2. Select the dial. Press `F3`, type `cursor to selected` and press `Enter`. The 3D cursor goes to the center of the clock.
3. Select the mark. Press `F3`, type `origin to 3d` and press `Enter`. Now its origin is the center of the clock.
4. Add an **Array**. In **Shape**, choose **Circle**. In **Count**, type `12`. In **Central Axis**, choose **Y**.

![One mark and eleven copies](../../assets/blender/clips/c09-marks.mp4)

If you do not apply the scale, the circle comes out squashed. The Array turns the copies inside the space of the object, and that space is stretched.

## The hands

1. Add a `mesh cube` of `0.006`, `0.002` and `0.036` at `0`, `-0.046` and `0.159`. Call it `Hour`.
2. Add another of `0.004`, `0.002` and `0.052` at `0`, `-0.049` and `0.167`. Call it `Minute`.
3. Add a `mesh uv sphere` of `0.01` on each side at `0`, `-0.05` and `0.145`. Apply `shade smooth` and call it `Pin`.

![The two hands, at twelve](../../assets/blender/clips/c09-hands.mp4)

**Why do both point at twelve?** Because the shader is going to turn them. If the model always starts at zero, the angle you calculate is directly the time.

## The base

1. Add a `mesh cube` of `0.25`, `0.14` and `0.025` at `0`, `0` and `0.0175`. Apply the scale and call it `Base`.
2. With the base selected, press `Shift` and click the body. Press `F3` and type `copy modifiers`. The base gets the same Bevel and the same subdivision.
3. Add a `mesh uv sphere` of `0.024`, `0.024` and `0.014` at `0.1`, `-0.05` and `0.004`. Apply the scale and call it `Feet`.
4. Add a **Mirror** with the body in **Mirror Object**, on **X** and on **Y**.

![The base and its four feet](../../assets/blender/clips/c09-base.mp4)

## The normals

A **normal** is the direction a surface faces. The shader uses it to calculate the light. Two things can go wrong.

**First: the normal points inwards.** Each face has an outer side and an inner one. If it is flipped, the light is calculated the other way around. Also, many engines do not draw the inner side, so the face disappears.

**Second: the normal is right, but the shading is not.** A flat face has the same normal at all its points. With `shade smooth`, each vertex stores the **average** of the normals of its faces, and the rest is blended between one vertex and another. That is why a ball with few faces looks round.

| Shading | The normal of a vertex | For |
| --- | --- | --- |
| Flat | The one of each face | Cut wood, stone, crystals |
| Smooth | The average of its faces | Cloth, skin, rounded metal |
| Auto Smooth | The average, if the angle is small | Objects with hard edges and curved areas |

**Why do stains appear at the corners of a smooth cube?** Because at the corner the average points diagonally, and that direction spreads over the whole face. The Bevel fixes it: it puts small faces on the edge and the change happens only there.

## Repair a broken model

Download `clock-broken.blend`. It is the body of the clock with four very common faults. Before touching anything, look for what seems strange.

1. Next to the **Overlays** button, open the arrow. Turn on **Face Orientation** and **Statistics**. The faces that point inwards appear in red.
2. Enter with `Tab` and press `A`. Press `M` and choose **By Distance**. It joins the points that are in the same place. At the bottom, Blender says how many it has removed.
3. Press `F3` and type `delete loose`. It deletes the loose points, which do not form any face.
4. Press `3` and `Alt + A`. Press `F3` and type `interior faces`. It selects the faces that are inside the model. Press `X` and choose **Faces**.
5. Press `A` and `Shift + N`. Blender calculates again which way each face points. There is no more red.

![The four faults and their repair](../../assets/blender/clips/c09-fix.mp4)

**Why do the normals go last?** To know what is outside and what is inside, Blender needs a closed shape. With double points or interior faces it can get it wrong.

Do these four steps whenever you download a model from the internet or something looks strange. It takes less than a minute.

## With shaders: a model checker

**What do I want to see?** The faces that are flipped, in any model, without opening Blender.

- **How do I know a face is flipped?** If I can see it, its outer side has to point towards me. If its normal points the other way, something is wrong.
- **Which calculation says that?** The `dot` between the normal and the direction to the camera. If it is negative, they point in opposite ways.

Create `Checker.cs`:

```csharp title="Checker.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace BlenderShaders;

public struct CheckerSettings
{
    public float Colors;  // ui: 0..1 default 0
}

public class Checker : Scene
{
    [uniform, layout(0, 1)]
    protected CheckerSettings Settings;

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
        float towardsMe = dot(n, ToCamera(pixel.Point));

        // 1. Gray with light, or each direction with its color.
        vec3 gray = new vec3(0.55f, 0.55f, 0.58f) * (0.25f + max(dot(n, ToLightSource()), 0f) * 0.75f);
        vec3 direction = n * 0.5f + new vec3(0.5f, 0.5f, 0.5f);
        vec3 color = mix(gray, direction, Settings.Colors);

        // 2. If I see this face, its normal has to point towards me. If not, it is flipped.
        float flipped = step(towardsMe, -0.12f);
        return new vec4(mix(color, new vec3(0.95f, 0.08f, 0.06f), flipped), 1f);
    }
}
```

The limit is `-0.12` and not `0`. At the edges of a rounded shape, the blended normal can go a little to the other side without there being any fault.

1. Choose **Checker** and export the broken model as `clock-broken.glb`. Drag it to the viewer.
2. The red faces are the ones that point inwards.
3. Raise `Colors` to 1. Each direction has a color: red to the right, green up and blue forward. Sudden color changes are hard edges.
4. Now drag `clock.glb`. There is no strong red anywhere.

![The broken model and the repaired one in the Shader Viewer](../../assets/blender/en/see-check.mp4)

Keep this shader. You can use it with every model you make.

## With shaders: a clock that works

**What do I want to see?** A clock of wood and brass with its hands moving.

- **What moves?** Two pieces, each one at its own speed. One goes around in 12 hours and the other in one.
- **How does the vertex know which hand it is in?** By its color.
- **How many things do I have to tell apart?** Six. With three numbers that are 0 or 1 there are eight combinations, so they fit.

| Piece | Red | Green | Blue | Hex |
| --- | --- | --- | --- | --- |
| `Wood`: body and base | 0 | 0 | 0 | `000000` |
| `Brass`: ring, feet and center | 0 | 1 | 0 | `00FF00` |
| `Dial`: the dial | 1 | 1 | 0 | `FFFF00` |
| `Marks`: the marks | 1 | 1 | 1 | `FFFFFF` |
| `Hour`: the hour hand | 0 | 1 | 1 | `00FFFF` |
| `Minute`: the minute hand | 1 | 0 | 1 | `FF00FF` |

Notice the order: everything dark has blue. That way, the shader decides whether something is dark with a single number.

Save a copy as `clock-final.blend`. Turn everything into a mesh with `visual geometry`, join the pieces of each material and paint each one with its color.

![Joining and painting the pieces](../../assets/blender/clips/c09-paint.mp4)

Export it with the name `clock.glb`. The center of the turn is calculated as in the lantern. The clock is 0.314 tall and its middle is at 0.154:

| Step | Calculation | Result |
| --- | --- | --- |
| Scale | 2 / 0.314 | 6.37 |
| Height from the middle | 0.145 - 0.154 | -0.009 |
| Height in the viewer | -0.009 × 6.37 | -0.057 |

Create `Clock.cs`:

```csharp title="Clock.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace BlenderShaders;

public struct ClockSettings
{
    public float Hour;     // ui: 0..12 default 10.15
    public float Speed;    // ui: 0..1 default 0.05
    public float CenterY;  // ui: -1..1 default -0.057
    public vec4 Wood;      // ui: color default 0.42,0.17,0.07
}

public class Clock : Scene
{
    [uniform, layout(0, 1)]
    protected ClockSettings Settings;

    // Turns a direction clockwise.
    protected static vec3 Turn(vec3 d, float a)
    {
        return new vec3(d.X * cos(a) + d.Y * sin(a), d.Y * cos(a) - d.X * sin(a), d.Z);
    }

    [ShaderStage(Stage.Vertex)]
    public Pixel Vertex(VertexIn vertex)
    {
        // 1. Which hand it is: the hour hand has green and blue; the minute hand, red and blue.
        vec4 c = vertex.Color;
        float hours = c.Y * c.Z * (1f - c.X);
        float minutes = c.X * c.Z * (1f - c.Y);

        // 2. A full turn is 6.2832 radians: in 12 hours for one and in 1 hour for the other.
        float hour = Settings.Hour + Data.Time * Settings.Speed;
        float a = (hours * hour / 12f + minutes * hour) * 6.2832f;

        vec3 center = new vec3(0f, Settings.CenterY, 0f);
        VertexIn moved = vertex;
        moved.Position = center + Turn(vertex.Position - center, a);
        moved.Normal = Turn(vertex.Normal, a);
        return Place(moved);
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelIn pixel)
    {
        vec3 n = normalize(pixel.Normal);
        vec3 v = ToCamera(pixel.Point);
        vec3 l = ToLightSource();
        float light = max(dot(n, l), 0f);
        float shine = max(dot(n, normalize(l + v)), 0f);
        vec4 c = pixel.Color;

        // 3. Each material.
        vec3 r = reflect(-v, n);
        float around = smoothstep(-0.15f, 0.25f, r.Y) * (0.45f + r.Y * 0.55f);
        vec3 wood = Three(Settings.Wood) * (0.25f + light) + new vec3(1f, 0.9f, 0.8f) * (pow(shine, 30f) * 0.15f);
        vec3 brass = new vec3(0.85f, 0.56f, 0.2f) * (0.12f + light * 0.3f + around * 0.75f) + new vec3(1f, 0.88f, 0.6f) * pow(shine, 90f);
        vec3 dial = new vec3(0.86f, 0.8f, 0.64f) * (0.3f + light * 0.7f);
        vec3 black = new vec3(0.03f, 0.03f, 0.04f) * (0.5f + light) + new vec3(0.5f, 0.5f, 0.6f) * (pow(shine, 40f) * 0.2f);

        // 4. Blue is everything dark. Without blue: green alone is brass, and green with red is the dial.
        vec3 pale = mix(brass, dial, c.X);
        vec3 color = mix(wood, pale, c.Y);
        return new vec4(mix(color, black, c.Z), 1f);
    }
}
```

Read how each hand is chosen:

- `c.Y * c.Z * (1 - c.X)` is 1 only if there is green, there is blue and there is no red. Multiplying is a way of saying “and also”.
- `1 - c.X` turns the number around: 1 if there is no red and 0 if there is.

### Look at it

1. Choose **Clock** and drag `clock.glb`.
2. Move `Hour` from 0 to 12. The two hands move together, as in a real clock.
3. Raise `Speed` to 1. An hour goes by every second.
4. Lower `Speed` to 0 and set the time it is now.
5. Change `Wood` to a dark green.

![The clock in the Shader Viewer](../../assets/blender/en/see-clock.mp4)

## Common mistakes

| What happens | Why | What to do |
| --- | --- | --- |
| A face disappears in the game | It is flipped | `A` and `Shift + N` |
| There is a dark stain on a flat area | There is an n-gon or an interior face | Cut into quads and look for interior faces |
| The surface opens when you subdivide | There are double points | `M` and **By Distance** |
| The Array circle comes out squashed | The scale is not applied | `Ctrl + A` and **Scale** |
| The hands turn off center | The center of the turn is not right | Do the calculation again |
| Everything is red with the Checker | The whole model is flipped | `A` and `Shift + N` |

## Challenges

1. Make a round button on a box with a grid of four squares.
2. Download a free model and run it through the Checker. How many faults does it have?
3. Add a second hand. Which combination of colors is still free?
4. Make the minute hand jump from minute to minute. Hint: `floor`.

## Files

- [clock.blend](/assets/blender/files/clock.blend): the clock with its modifiers.
- [clock-final.blend](/assets/blender/files/clock-final.blend): as meshes, joined and painted.
- [clock-broken.blend](/assets/blender/files/clock-broken.blend): the body with four faults.
- [clock.glb](/assets/blender/files/clock.glb) and [clock-broken.glb](/assets/blender/files/clock-broken.glb): the exported models.

## Explain it yourself

A friend shows you a wall with a round window. In Blender it looks right, but when they smooth it wrinkles appear around the window. Explain why and how you would make it.
