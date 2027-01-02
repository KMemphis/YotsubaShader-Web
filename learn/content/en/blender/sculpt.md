---
title: Sculpting
summary: Make a bronze owl with spheres, Remesh and five brushes. Then Blender paints the hollows by itself, and the shader uses them to make the bronze grow old.
order: 34
part: Characters and creatures
---

**The problem:** you want an owl. You start with a cube, you move vertices and an hour later you have a box with a beak. It worked with the houses. Why not here?

Because a house is made of planes and an animal is made of bulges. For a bulge you do not want to choose vertices one by one: you want to **push the surface**, as if it were clay. That is sculpting. This chapter starts the level of the characters, and all of them are born this way.

![The finished bronze owl](../../assets/blender/sculpt-owl.jpg)

## From big to small

What do you see first in an owl that is far away? It is not the feathers. It is the shape: an egg for the body, a wide head and two points on top.

![Volumes, union, shapes and feathers](../../assets/blender/sculpt-stages.jpg)

| Step | What you decide | Tool |
| --- | --- | --- |
| 1 | The volumes | Spheres and cones |
| 2 | One single skin | Remesh |
| 3 | The shape of each part | Big brushes |
| 4 | The feathers | Small brushes |

**Why in this order?** Moving a head without feathers takes a second. Moving a head with a hundred feathers ruins all of them. So if nobody recognizes the owl in step 1, the feathers will not fix it.

## The volumes

Make only the body, the head and the left side. Blender will make the other side.

1. Add a `mesh uv sphere` for the body. In the `N` panel, give it `0.2` × `0.18` × `0.3` meters and raise it `0.185`.
2. Add the head: `0.19` × `0.165` × `0.155`, at a height of `0.345`.
3. Add the wing, the leg and the eye, always with a negative X.
4. Add two cones: one for the ear and one for the beak.
5. Select everything with `A`, join it with `Ctrl + J` and call it `Owl`.
6. Press `Ctrl + 2` and apply `shade smooth`.
7. With `F3`, apply `visual geometry to mesh`.
8. With `Ctrl + A`, choose **All Transforms**.

![Seven pieces that already look like an owl](../../assets/blender/clips/c34-blocks.mp4)

**Why steps 6 and 7?** A Blender sphere has flat faces. If you turn it into clay like that, the clay will have flat faces too. `Ctrl + 2` rounds them, and step 7 turns the result into a real mesh.

**Why step 8?** For two reasons. With a different scale on each axis, the brushes leave an oval mark. And the origin has to be in the center, because the symmetry is measured from there.

## One single skin

Now you have seven pieces that go through each other. A brush that goes from the body to the wing would find a cut.

1. Open the **Sculpting** workspace, in the top bar.
2. Look for **Remesh** in the tool bar. If you can't see it, put the cursor over the bar and use the wheel.
3. Set **Voxel Size** to `0.004` and press **Remesh**.
4. Open the symmetry menu, next to the letters X, Y and Z. In **Mirror**, turn on **X**.
5. Further down, press **Symmetrize**.

![The pieces melt together and the other side appears](../../assets/blender/clips/c34-remesh.mp4)

**What does Remesh do?** It fills the shape with little cubes and makes the skin again with the ones on the border. What was inside disappears. **Voxel Size** is the side of each little cube.

**Which size do you choose?** Divide the smallest detail you want to see by three. An eyebrow is 1.5 centimeters, so 4 millimeters is fine. The feathers will come later, with smaller cubes.

**Why not set 0.001 already?** Half the size means four times more faces. Blender would be slow, and a big surface would fill with bumps.

## Pushing

Choose a brush with its key and drag over the surface.

| Key | Brush | What for |
| --- | --- | --- |
| `G` | **Grab** | Moving a whole part |
| `K` | **Snake Hook** | Stretching a point |
| `C` | **Clay Strips** | Adding volume |
| `Shift + C` | **Crease Polish** | Making a sunken line |
| `I` | **Inflate** | Making it fatter |

With `F` you change the size and with `Shift + F`, the strength. With `Ctrl` held, the brush does the opposite. With `Shift` held, any brush smooths.

1. With **Grab**, at `110` pixels, pull the tip of the ear outwards.
2. Make the face narrower below the eyes.
3. Look from the side. With **Snake Hook**, bend the tip of the beak down.
4. Look from behind. With **Grab**, pull the tail down.
5. Press `Ctrl + R` to repeat the Remesh.

![The ear, the face, the beak and the tail](../../assets/blender/clips/c34-grab.mp4)

**Why repeat the Remesh?** When you stretch a point, its faces get long and the next brush has no points to move. Repeat it every time you stretch a lot.

## Adding and removing

The face of an angry owl depends on two things: the eyebrow, which sticks out, and the hollow of the eye, which sinks.

1. Press `C` and set the size to `55` and the strength to `0.9`.
2. Make five strokes from the beak to the ear, each one a bit higher.
3. With `Ctrl` held, sink the area around the eye.
4. With `Shift` held, smooth where the strips meet.

![An eyebrow made with five strips](../../assets/blender/clips/c34-clay.mp4)

**Why several strokes and not a strong one?** With several you see how the shape grows and you stop in time. Also, each strip leaves an edge that shows you where the surface is going.

**Where does the eyebrow end?** At the ear. In an owl they are the same line. Before sculpting, look for the parts that continue each other: that is what makes a face look like one piece.

## The feathers

1. Do a Remesh with **Voxel Size** `0.002`.
2. Press `Shift + C` and set the size to `26`.
3. On the chest, draw rows of letters U. Each row starts at the center of the U above.
4. On the wing, draw long lines that meet at the bottom.
5. Press `I` and inflate the space between two lines.

![Creases on the chest and long feathers on the wing](../../assets/blender/clips/c34-feathers.mp4)

**Why inflate after the crease?** A crease alone is a drawing. If what is between two creases also rises, the light hits the high part and leaves shade in the low part. Then they are feathers.

**Why not cover the whole owl?** The eye needs to rest. Our owl has feathers on the chest and on the wings, and the head and the legs are plain.

## With shaders: the bronze grows old

A new bronze statue is golden. With the years, the rain turns it green. But not all of it at once. Where does it start?

- Where the water stays: the hollows.
- Where people touch, never: it always shines there.

The shader needs to know what is a hollow and what sticks out. You have already sculpted it, you only have to save it.

1. Change to the **Vertex Paint** mode.
2. With `F3`, look for `dirty vertex colors`. Blender paints dark what is sunken and light what sticks out.
3. Go back to **Object Mode**.
4. Add a **Decimate** modifier with **Ratio** `0.24`.

![Blender paints the hollows and the model loses weight](../../assets/blender/clips/c34-dirt.mp4)

**How does it know what a hollow is?** It looks at the angle between each point and its neighbors. If the neighbors are higher, it is a hollow.

**What is Decimate for?** This owl has more than 300 thousand triangles. **Decimate** merges the ones you hardly notice and leaves a quarter of them. It is still a lot. In chapter 38 you will make a clean mesh with far fewer.

For the stone below, move its UVs with `G`, `X`, `1`. Export everything as `owl.glb` and create `Bronze.cs`:

```csharp title="Bronze.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace BlenderShaders;

public struct BronzeSettings
{
    public float Years;       // ui: 0..1 default 0.6
    public float Rain;        // ui: 0..1 default 0.5
    public float Hands;       // ui: 0..1 default 0.5
    public float Gaze;        // ui: 0..1 default 0.3
    public vec4 PatinaColor;  // ui: color default 0.16,0.42,0.36
}

public class Bronze : Scene
{
    [uniform, layout(0, 1)]
    protected BronzeSettings Settings;

    // One meter in the viewer: 2 / 0.667.
    protected const float Meter = 2.99985f;

    protected static float Random(vec3 p)
    {
        return fract(sin(dot(p, new vec3(127.1f, 311.7f, 74.7f))) * 43758.5453f);
    }

    // Soft patches in space.
    protected static float Patches(vec3 p)
    {
        vec3 i = floor(p);
        vec3 f = fract(p);
        float x = f.X * f.X * (3f - 2f * f.X);
        float y = f.Y * f.Y * (3f - 2f * f.Y);
        float z = f.Z * f.Z * (3f - 2f * f.Z);
        float a = mix(Random(i), Random(i + new vec3(1f, 0f, 0f)), x);
        float b = mix(Random(i + new vec3(0f, 1f, 0f)), Random(i + new vec3(1f, 1f, 0f)), x);
        float c = mix(Random(i + new vec3(0f, 0f, 1f)), Random(i + new vec3(1f, 0f, 1f)), x);
        float d = mix(Random(i + new vec3(0f, 1f, 1f)), Random(i + new vec3(1f, 1f, 1f)), x);
        return mix(mix(a, b, y), mix(c, d, y), z);
    }

    // A direction of the viewer in the axes of Blender.
    protected static vec3 Axes(vec3 v)
    {
        return new vec3(v.X, -v.Z, v.Y);
    }

    // What surrounds the owl: sky, horizon, ground and a row of windows. The rougher the metal, the blurrier it looks.
    protected static vec3 Around(vec3 d, float rough)
    {
        float edge = 0.03f + rough * 0.6f;
        vec3 high = mix(new vec3(0.95f, 0.85f, 0.7f), new vec3(0.28f, 0.45f, 0.75f), smoothstep(0f, 0.7f, d.Z));
        vec3 low = new vec3(0.14f, 0.11f, 0.09f);
        float window = smoothstep(0.35f - edge, 0.35f + edge, sin(atan(d.Y, d.X) * 7f)) * smoothstep(0.1f - edge, 0.1f + edge, d.Z) * smoothstep(0.55f + edge, 0.55f - edge, d.Z);
        vec3 backdrop = mix(low, high, smoothstep(-edge, edge, d.Z));
        return backdrop + new vec3(0.9f, 0.8f, 0.6f) * (window * (1f - rough * 0.7f));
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
        // 1. The point in meters, the directions and what you have painted.
        vec3 P = pixel.Point;
        vec3 q = Axes(P) / Meter + new vec3(0.000f, 0.012f, 0.133f);
        vec3 n = normalize(Axes(pixel.Normal));
        vec3 eye = Axes(ToCamera(P));
        vec3 light = Axes(ToLightSource());
        vec3 halfway = normalize(light + eye);
        float stone = step(0.5f, pixel.Uv.X);
        float flatValue = mix(0.03f, 0.17f, stone);
        float painted = pixel.Color.X / flatValue;
        float hollow = smoothstep(0.75f, 0.25f, painted);
        float edge = smoothstep(1.3f, 2.8f, painted);
        vec3 center = new vec3(0.0385f * sign(q.X), -0.0735f, 0.352f);
        vec3 forward = normalize(new vec3(0.2f * sign(q.X), -1f, 0.03f));
        vec3 from = normalize(q - center);
        float away = acos(clamp(dot(from, forward), -1f, 1f));
        float isEye = step(length(q - center), 0.0225f) * step(away, 0.98f);
        vec3 sun = new vec3(1.9f, 1.75f, 1.5f);
        vec3 sky = new vec3(0.4f, 0.5f, 0.65f);
        float facing = max(dot(n, light), 0f);
        float rim = pow(1f - Saturate(dot(n, eye)), 5f);

        // 2. Where the water stays: in the hollows, in what looks up and in the streams that go down.
        float stream = Patches(new vec3(q.X * 85f, q.Y * 85f, q.Z * 9f));
        float patch = Patches(q * 32f) * 0.6f + Patches(q * 90f) * 0.4f;
        float water = hollow * 0.6f + Saturate(n.Z) * 0.2f + smoothstep(0.45f, 0.8f, stream) * Settings.Rain * 0.45f;

        // 3. Where people touch: what sticks out, and more on the head and the beak.
        float reach = smoothstep(0.2f, 0.36f, q.Z) * smoothstep(0.02f, -0.06f, q.Y);
        float polish = edge * (0.35f + reach) * Settings.Hands;

        // 4. The green grows with the years. The polish takes it away.
        float turn = water + patch * 0.5f - polish;
        float limit = 1.3f - Settings.Years * 1.15f;
        float green = smoothstep(limit - 0.06f, limit + 0.1f, turn);

        // 5. The metal: it reflects what is around it with its own color.
        vec3 fresh = new vec3(0.78f, 0.47f, 0.22f);
        vec3 aged = new vec3(0.2f, 0.11f, 0.06f);
        vec3 tone = mix(fresh, aged, Saturate(Settings.Years * 1.6f) * (1f - Saturate(polish)));
        float rough = mix(0.38f, 0.12f, Saturate(polish));
        vec3 reflection = Around(reflect(-eye, n), rough);
        float glint = pow(max(dot(n, halfway), 0f), mix(40f, 220f, Saturate(polish))) * (0.6f + polish * 2f);
        float covered = mix(1f, 0.25f, hollow);
        vec3 shine = tone + (1f - tone) * rim;
        vec3 metal = shine * (reflection * covered + sun * (facing * 0.25f + glint));

        // 6. The patina: it is dust, it does not shine. Lighter where it is thick.
        vec3 color = Three(Settings.PatinaColor);
        vec3 thin = color * 0.55f;
        vec3 thick = color * 1.5f + 0.06f;
        vec3 dust = mix(thin, thick, patch);
        vec3 patina = dust * (sun * facing * 0.75f + sky * (0.55f + 0.45f * n.Z) * covered);
        vec3 result = mix(metal, patina, green * 0.95f);

        if (stone > 0.5f)
        {
            // 7. The stone: the green water of the bronze falls over it and leaves marks.
            float grain = Patches(q * 260f) * 0.5f + Patches(q * 60f) * 0.5f;
            vec3 gray = mix(new vec3(0.3f, 0.28f, 0.25f), new vec3(0.52f, 0.49f, 0.44f), grain);
            float near = smoothstep(0.1f, 0.03f, abs(abs(q.X) - 0.045f)) * smoothstep(0.02f, -0.1f, q.Y);
            float stain = smoothstep(0.5f, 0.75f, stream * 0.7f + near * 0.35f) * near * Saturate(Settings.Years * 1.5f) * Settings.Rain;
            vec3 dirty = color * 0.8f + 0.05f;
            gray = mix(gray, dirty, stain * 0.9f);
            gray = gray * mix(1f, 0.45f, hollow);
            result = gray * (sun * facing * 0.8f + sky * (0.55f + 0.45f * n.Z));
        }

        if (isEye > 0.5f)
        {
            // 8. The eye is glass: a black pupil, an amber iris and a light that can be turned on.
            float pupil = smoothstep(0.34f, 0.38f, away);
            float rays = Patches(new vec3(atan(from.X - forward.X, from.Z - forward.Z) * 7f, away * 3f, 2f));
            vec3 iris = mix(new vec3(0.75f, 0.28f, 0.03f), new vec3(1f, 0.65f, 0.12f), rays) * smoothstep(1.05f, 0.75f, away);
            vec3 glass = iris * pupil * (0.35f + facing * 0.8f + Settings.Gaze * 2.2f) + Around(reflect(-eye, n), 0.03f) * (0.05f + rim * 0.9f) + sun * pow(max(dot(n, halfway), 0f), 300f) * 2f;
            result = glass;
        }

        // 9. What is very bright is compressed instead of cut.
        result = result / (1f + result * 0.45f);
        return new vec4(pow(result * 1.12f, new vec3(0.4545f, 0.4545f, 0.4545f)), 1f);
    }
}
```

**Why is the painted number divided?** **Dirty Vertex Colors** stretches the values of each object in its own way. On the owl, a flat area is 0.03, and on the stone, 0.17. After dividing, flat is always 1. Less than 1 is a hollow and more than 1 is an edge.

| Part | What it does |
| --- | --- |
| 2 | Adds up what keeps water: hollows, areas that look up and streams |
| 3 | What sticks out gets polished, above all on the head |
| 4 | A point turns green when its years go over its limit |
| 5 | Metal has no color of its own: it tints what it reflects |
| 6 | The patina is dust. It reflects nothing |
| 7 | The green water falls and stains the stone |
| 8 | The eye, without painting it: only its center and an angle |

**Why does the metal reflect a place that does not exist?** A metal with nothing around it looks black. `Around` invents a sky, a ground and a row of windows. When the metal is rough, their edges get blurry.

**How is the eye made?** With an angle. The shader measures how far each point is from the direction in which the owl looks. Close to zero is pupil, then iris and then nothing.

![New, a few years old and very old](../../assets/blender/sculpt-years.jpg)

### Look at it

1. Choose **Bronze** and drag `owl.glb`.
2. Take `Years` from 0 to 1. Look where the first green appears.
3. Raise `Hands`. The beak and the eyebrows shine again.
4. Raise `Rain` and look for the marks on the stone.
5. Get close to the face and raise `Gaze`.
6. Change `PatinaColor` to a brown. Now it is rusty iron.

![The bronze grows old and people polish it](../../assets/blender/en/see-sculpt.mp4)

## Common mistakes

| What happens | Why | What to do |
| --- | --- | --- |
| Only one side changes | The symmetry is off | Turn on **X** in **Mirror** |
| Two beaks come out | You grabbed next to the center | Look from the side and grab just the tip |
| The brush leaves oval marks | The object has a scale | `Ctrl + A` and **All Transforms** |
| Everything disappears with Remesh | **Voxel Size** is bigger than the piece | Set a smaller number |
| The brush sinks instead of raising | The faces look inwards | `Shift + N` in edit mode |
| The color is almost black | You used **Dirty Vertex Colors** twice | Paint everything white and repeat |

## Challenges

1. Make another animal with five spheres: a sitting cat, a fish or a turtle. Can you recognize it before sculpting?
2. Turn the head of the owl. Turn off the symmetry and use **Grab** with a very big brush.
3. Make `Years` bigger near the ground. Hint: the height is `q.Z`.
4. Change the bronze for silver. What color is the dirt of silver?

## Files

- [owl-blocks.blend](/assets/blender/files/owl-blocks.blend): the seven joined pieces, to start sculpting.
- [owl.blend](/assets/blender/files/owl.blend): the finished owl.
- [owl.glb](/assets/blender/files/owl.glb): for the viewer.

## Explain it yourself

A statue of a fish has been inside a fountain for a hundred years, and children touch its tail. Where is it green and where does it shine? What data must the model carry so that the shader knows?
