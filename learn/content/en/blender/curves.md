---
title: Curves, ropes and ornaments
summary: Draw an iron bracket with scrolls and a twisted rope, hang the lantern and let the wind move it.
order: 7
part: Fundamentals
---

**The problem:** you want to hang the lantern on the wall with a curved iron bracket and a rope. A cube or a cylinder is no use. Making a spiral by moving vertices one by one is slow, and it almost always ends up with bumps.

For long, bent shapes there is another tool: **curves**. You draw a line, and Blender gives it thickness.

![The lantern hanging from its bracket](../../assets/blender/hanging-lantern.jpg)

## When to use a curve

Ask yourself a question: **can I draw it with one line and say how thick it is?** If the answer is yes, use a curve.

| Object | Curve? | Why |
| --- | --- | --- |
| Pipe, cable, rope, root | Yes | It is a line with thickness |
| Iron scroll, handle of a cup | Yes | It is a line that gets thinner |
| Picture frame, molding | Yes | It is a line with a special cross-section |
| Table, box, stone | No | No line explains it |

A **Bézier** curve has few points. Each point has two **handles**, which say where the line comes in and where it goes out.

## The arm

Open `lantern-colors.blend` and save it as `hanging-lantern.blend`.

1. Press numpad `1` to look from the front. The lantern stays below, and you are going to draw above it.
2. Press `Shift + A`, type `curve bezier` and press `Enter`.
3. Press `Tab` to edit it. Press `X` and choose **Vertices** to delete its points.
4. Hold `Ctrl` and **right click** at each place where you want a point. Make seven: four for the arm and three to roll up the tip.
5. Press `A` to select them all, `V` and **Automatic**. Blender places the handles so the line is smooth.

![The seven points of the arm](../../assets/blender/clips/c07-arm.mp4)

**How many points do I need?** As few as possible. Put one where the line changes direction, and none where it is already fine. Bumps appear when there are too many.

If you want the same numbers, select a point, open the panel with `N` and copy these values of X and Z:

| Point | X | Z |
| --- | --- | --- |
| 1 | -0.35 | 0.60 |
| 2 | -0.18 | 0.635 |
| 3 | 0 | 0.62 |
| 4 | 0.075 | 0.655 |
| 5 | 0.06 | 0.715 |
| 6 | 0.005 | 0.705 |
| 7 | 0.012 | 0.67 |

## Give it thickness

1. In the properties, open the tab of the curve: it is the green one. Open **Geometry** and, inside it, **Bevel**.
2. In **Depth**, type `0.011`. It is the radius, so the bar measures 2.2 centimeters.
3. Check **Fill Caps** to close the ends.
4. Go in with `Tab` and select the last point. Press `Alt + S`, `0.35` and `Enter`. It changes the thickness only there.
5. Do the same with the one before it, with `0.6`, and with the previous one, with `0.8`.

![The thickness of the bar, and the tip that gets thinner](../../assets/blender/clips/c07-thick.mp4)

**Why make the tip thinner?** Because that is how a blacksmith works: they hammer the end of the iron until it is thin and then roll it up. When you know how a thing is made, you know what shape it must have.

## The ornament

The ornament is another line of the same iron. Draw it inside the same curve and it will have the same thickness without repeating anything.

1. With the curve selected, press `Tab` and then `Alt + A` to have nothing selected.
2. Make eight points with `Ctrl` and right click. Start at the wall and end at the center of the spiral. Each turn has to be smaller than the previous one.
3. Press `Ctrl + L` to select the whole new line. Press `V` and **Automatic**.
4. Press `Alt + S`, `0.7` and `Enter`. The ornament is thinner than the arm, because it holds no weight.
5. Select only the tip and repeat with `0.5`.

![The scroll under the arm](../../assets/blender/clips/c07-scroll.mp4)

## The plate and the ring

1. Add a `mesh cube` of `0.02`, `0.09` and `0.36`. In **Location**, type `-0.36`, `0` and `0.47`. It is the plate on the wall.
2. Add a `curve circle`. In **Location**, type `0`, `0` and `0.372`. In **Rotation X**, type `90`.
3. Press `Tab`, `S`, `0.028`, `Enter` and `Tab`. That way you change the size of the circle **inside** the object.
4. In **Depth**, type `0.004`.

![The plate on the wall and the ring of the lantern](../../assets/blender/clips/c07-plate.mp4)

**Why not scale the object, as always?** Because the thickness would be scaled too. In **Edit Mode** only the points move, and the thickness is the one you type.

## A real rope

A round tube looks like a cable. A rope is made of several thick strands that go around. Look at a cut piece: its edge is not a circle, it has dents. You need two things: **that cross-section** and **that it turns**.

### The cross-section

1. Press numpad `7` to look from above. Add another `curve circle` and take it to `0.3` in X, far from the lantern.
2. Press `Tab`, `S`, `0.007` and `Enter`. Move closer.
3. Press `F3`, type `subdivide` and press `Enter`. Now it has eight points.
4. Select the four new ones: the first with a click and the others with `Shift` and click. Press `S`, `0.45` and `Enter`.
5. Press `A`, `V` and **Automatic**. Go out with `Tab` and name it `Profile` with `F2`.
6. In **Shape**, lower **Resolution Preview** to `2`.

![The cross-section of the rope, with four strands](../../assets/blender/clips/c07-profile.mp4)

**Why lower the resolution?** This cross-section is going to be repeated many times along the rope. With 12 divisions, the rope has about 30,000 triangles. With 2 it has about 5,000, and at this distance it looks the same.

### The path

The rope goes up from the ring, passes over the arm and goes down to the wall on the other side.

1. Look from the front and add another `curve bezier`. Delete its points, as before.
2. Make five points: the ring, a bit before the arm, above the arm, a bit after it and the wall. Set them to **Automatic**.
3. Select the second point. Press `G`, `Y`, `-0.02` and `Enter`. The rope passes in front of the arm.
4. Select the last two. Press `G`, `Y`, `0.02` and `Enter`. It goes down behind.
5. In **Bevel**, choose **Object** and, in **Object**, choose `Profile`. Check **Fill Caps**.

![The rope passes over the arm](../../assets/blender/clips/c07-rope.mp4)

### The turn

Each point of a curve has a turn, called **Tilt**. If two points in a row have different turns, the cross-section goes around between them.

1. Go in with `Tab` and press `A`.
2. Press `Shift` and click the first point to take it out of the selection. Press `Ctrl + T`, `1000` and `Enter`.
3. Take out the second point and repeat with `300`. Take out the third and repeat with `300`.
4. Take out the fourth and repeat with `1800`. Only the last one turns.
5. Go out with `Tab`. In **Shape**, raise **Resolution Preview** to `40`.

![The rope gets twisted](../../assets/blender/clips/c07-twist.mp4)

**Where do those numbers come from?** From the length of each stretch. The first one measures 20 centimeters and goes around almost three times: 1000 degrees. The last one measures 38 and needs twice as much, more or less. If the long stretches turn more, the strands look the same along the whole rope.

Save the file: it is your version with curves, to make changes.

## With shaders: the wind moves the lantern

**What do I want to see?** The lantern swings, the rope goes with it and its light moves over the iron.

- **What moves?** The lantern and the part of the rope that hangs. The bracket does not.
- **How does it move?** It turns around one point: the place where the rope touches the arm.
- **What does each vertex have to know?** If it swings or not. Once again, one number: 1 or 0.

### Each number answers a question

In the telescope, each part had its color. Here the rope is in two places: one part moves and the other does not. Think of the three numbers as three separate questions:

| Question | Number |
| --- | --- |
| Is it glass? | Red |
| Is it rope? | Green |
| Does it swing? | Blue |

| Part | Red | Green | Blue | Hex |
| --- | --- | --- | --- | --- |
| `Iron`: bracket and plate | 0 | 0 | 0 | `000000` |
| `Rope`: the slanted rope | 0 | 1 | 0 | `00FF00` |
| `RopeSwing`: the rope that hangs | 0 | 1 | 1 | `00FFFF` |
| `Metal`: the lantern and the ring | 0 | 0 | 1 | `0000FF` |
| `Glass`: the glass | 1 | 0 | 1 | `FF00FF` |

With three numbers of 0 or 1 you have eight combinations.

### Prepare the parts

Save a copy as `hanging-lantern-final.blend`.

1. Look from the front. Press `A`, `F3`, type `visual geometry` and press `Enter`. The curves become meshes.
2. Select the rope and go in with `Tab`. Press `Alt + A`, and `Alt + Z` so you can also select what is behind.
3. Press `B` and draw a rectangle around the part that hangs. Press `P` and choose **Selection**: now they are two objects.
4. Name the slanted part `Rope` and the one that hangs `RopeSwing`.
5. Join the plate and the bracket, and name them `Iron`. Join the ring with `Metal`.

![Separating the rope and joining the parts](../../assets/blender/clips/c07-parts.mp4)

6. Delete `Profile`, which is no longer needed.
7. Paint each part with its color, as you did with the telescope.

![Painting what swings](../../assets/blender/clips/c07-paint.mp4)

Export as always with the name `hanging-lantern.glb`.

### Where is the hook?

The shader has to know around which point it turns. In Blender, the rope touches the arm at a height of 0.635 meters. But the viewer centers the model and scales it, so you have to take that number to its measurements:

| Step | Calculation | Result |
| --- | --- | --- |
| Total height of the model | | 0.73 |
| Scale so it measures 2 | 2 / 0.73 | 2.74 |
| Height from the center | 0.635 - 0.365 | 0.27 |
| Height in the viewer | 0.27 × 2.74 | 0.74 |

X is done the same way: the center of the model is at -0.13 and the hook at -0.012. The result is 0.33.

Create `HangingLantern.cs`:

```csharp title="HangingLantern.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace BlenderShaders;

public struct HangingSettings
{
    public float Wind;       // ui: 0..1 default 0.5
    public float LitAmount;  // ui: 0..1 default 1
    public float HookX;      // ui: -1..1 default 0.33
    public float HookY;      // ui: -1..1 default 0.74
    public vec4 Fire;        // ui: color default 1,0.52,0.16
}

public class HangingLantern : Scene
{
    [uniform, layout(0, 1)]
    protected HangingSettings Settings;

    // How much the lantern is turned at this moment, in radians.
    protected float Angle()
    {
        float t = Data.Time;
        return (sin(t * 2.1f) * 0.22f + sin(t * 1.3f) * 0.1f) * Settings.Wind;
    }

    // Turns a direction around the axis that looks at the camera.
    protected static vec3 Turn(vec3 d, float a)
    {
        return new vec3(d.X * cos(a) - d.Y * sin(a), d.X * sin(a) + d.Y * cos(a), d.Z);
    }

    // Turns a point around the hook.
    protected vec3 Swing(vec3 p, float a)
    {
        vec3 hook = new vec3(Settings.HookX, Settings.HookY, 0f);
        return hook + Turn(p - hook, a);
    }

    [ShaderStage(Stage.Vertex)]
    public Pixel Vertex(VertexIn vertex)
    {
        // Blue says if this part swings.
        float a = Angle() * vertex.Color.Z;
        VertexIn moved = vertex;
        moved.Position = Swing(vertex.Position, a);
        moved.Normal = Turn(vertex.Normal, a);
        return Place(moved);
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelIn pixel)
    {
        vec3 n = normalize(pixel.Normal);
        vec3 v = ToCamera(pixel.Point);
        float rim = pow(1f - max(dot(n, v), 0f), 3f);

        // 1. The flame is inside the lantern, so it swings with it.
        vec3 flame = Swing(new vec3(Settings.HookX, -0.64f, 0f), Angle());
        vec3 world = Three(Data.World * new vec4(flame, 1f));
        vec3 path = world - pixel.Point;
        float d2 = dot(path, path);
        float tremble = 1f + sin(Data.Time * 9f) * 0.06f + sin(Data.Time * 23f) * 0.04f;
        float near = Settings.LitAmount * tremble / (1f + d2 * 2.2f);
        float light = max(dot(n, path / sqrt(d2)), 0f) * near;

        // 2. Each material: its color, the light of the night and the light of the lantern.
        float night = 0.16f + max(dot(n, ToLightSource()), 0f) * 0.6f;
        vec3 iron = new vec3(0.26f, 0.27f, 0.31f);
        vec3 rope = new vec3(0.55f, 0.40f, 0.22f);
        vec3 material = mix(iron, rope, pixel.Color.Y);
        vec3 color = material * (new vec3(0.55f, 0.7f, 1f) * night + Three(Settings.Fire) * (light * 8f));
        color += new vec3(0.25f, 0.4f, 0.8f) * (rim * 0.45f);

        // 3. The glass gives light, more near the flame.
        float inside = exp(-d2 * 7f) * tremble * Settings.LitAmount;
        vec3 glass = new vec3(0.05f, 0.07f, 0.09f) + Three(Settings.Fire) * (inside * 1.35f) + new vec3(0.25f, 0.2f, 0.1f) * (inside * inside);
        return new vec4(mix(color, glass, pixel.Color.X), 1f);
    }
}
```

There are four ideas you are going to use many times:

- **What comes into the shader cannot be changed.** That is why `Vertex` makes a copy, `moved`, and changes the copy.
- **What moves in Vertex also turns its normal.** If not, the light stays still while the lantern moves.
- **`Angle` is a method, and both parts of the shader use it.** That is why the light and the lantern always go together.
- **Light gets weak with distance.** `1 / (1 + d2 * 2.2)` is 1 next to the flame and goes down as you move away.

### Look at it

1. Choose **HangingLantern** and drag `hanging-lantern.glb`.
2. Move `Wind` from 0 to 1. The bracket does not move, and the rope keeps touching the arm.
3. Turn the view to see the scroll. The light passes over it when the lantern comes closer.
4. Lower `HookY` to 0. The lantern turns around another point and the rope comes apart. Go back to `0.74`.
5. Lower `LitAmount` to 0. Only the light of the night is left.

![The lantern swings in the Shader Viewer](../../assets/blender/en/see-hanging.mp4)

## Common mistakes

| What happens | Why | What to do |
| --- | --- | --- |
| The curve has bumps | There are too many points | Delete some and set the others to **Automatic** |
| The thickness is not the one you type | The object is scaled | Change the size in **Edit Mode** |
| `Ctrl` and right click does not add points | You are in **Object Mode** | Press `Tab` |
| The rope has corners | Few divisions along it | Raise **Resolution Preview** |
| The rope gets narrow and crosses itself | The path bends too tightly | Separate the points of the turn |
| The model has too many triangles | The cross-section has many divisions | Lower the resolution of `Profile` |

## Challenges

1. Make the handle of a cup with a curve of four points.
2. Make a picture frame: a rectangle of curve and a cross-section shaped like a molding.
3. Change the rope for a chain. Hint: one link, and an Array with **Shape** set to **Curve**.
4. Make the lantern also swing toward the camera. Which two numbers of the position do you have to turn?

## Files

- [hanging-lantern.blend](/assets/blender/files/hanging-lantern.blend): with the curves, so you can change them.
- [hanging-lantern-final.blend](/assets/blender/files/hanging-lantern-final.blend): as meshes and painted.
- [hanging-lantern.glb](/assets/blender/files/hanging-lantern.glb): the exported model.

## Explain it yourself

You want a swing with two ropes and a board. Say what you would make with curves, what you would paint and around which point it has to turn.
