---
title: Retopology
summary: Turn a sculpt of 270,000 triangles into a mesh of 2,800 that moves better. The shader opens the mouth and closes the eyes of three meshes so that you see which one holds up.
order: 38
part: Characters and creatures
---

**The problem:** the head you sculpted is nice and it is no use for a game. It has hundreds of thousands of triangles, without any order. If you open its mouth, the face stretches like rubber.

Making a new mesh on top of the sculpt is called **retopology**. The sculpt stays as the mold. The new mesh is the one that moves.

![The sculpt, the clean mesh and an automatic reduction](../../assets/blender/retopo-three.jpg)

## Why is it not enough to remove triangles?

Blender has a modifier that does it alone. Try it first.

1. Open [retopo-start.blend](/assets/blender/files/retopo-start.blend).
2. Add a **Decimate** modifier.
3. Set **Ratio** to `0.02`: 2% of the triangles are left.
4. Get close to the mouth.

![Fewer triangles, but in any direction](../../assets/blender/clips/c38-auto.mp4)

**What is wrong?** When it is still, almost nothing. Blender has removed the triangles that are noticed the least. But it does not know that there is a mouth there. The triangles cross from one lip to the other.

| Use | What to choose |
| --- | --- |
| A statue or a rock | **Decimate** or **QuadriFlow** |
| An object seen from far away | **Decimate** |
| Something that bends: face, hands, clothes | Retopology by hand |

## A face is drawn with rings

Put a finger on the corner of your eye and blink. The muscle that closes the eye is a ring. The one of the mouth is too.

The mesh has to follow those rings. When a ring closes, all its edges get closer at the same time and the skin folds where it should.

| Area | How the edges go |
| --- | --- |
| Eye | Four rings or more, one inside another |
| Mouth | Four rings, and a cut between the lips |
| Forehead and cheeks | A grid that joins the rings |
| Skull | Big squares: it does not move |

**Why squares and not triangles?** A row of squares has a direction: you can follow it, select it with a click and cut it. A row of triangles leads nowhere. When you export, each square becomes two triangles.

**How many rings does the eye need?** More than it seems. The eyelid covers a ball. With a single row of faces, when it closes it goes straight through the ball and the eye sticks out.

## The first ring

1. Add a `mesh circle`. In the panel below, set **Vertices** to `16` and **Radius** to `0.015`.
2. Put it in front of the eye, at `0.0312`, `-0.082`, `0.161`, with `90` degrees on X. Call it `Retopo`.
3. Go in with `Tab` and flatten it with `S`, `Z`, `0.6`. Go out.
4. Add a **Mirror** modifier with the sculpt as the **Mirror Object**.
5. Add a **Shrinkwrap** modifier. Choose the sculpt as the **Target**.
6. Set **Offset** to `0.0006` and **Snap Mode** to **Above Surface**.
7. Go in with `Tab`, press `2` and `A`. Press `E`, then `S`, and type `1.2`. Repeat with `1.25` and `1.3`.

![A circle that sticks to the face](../../assets/blender/clips/c38-eye.mp4)

**What does Shrinkwrap do?** It takes each vertex to the nearest point of the sculpt. You draw more or less, and the modifier sticks it to the surface.

**Why Above Surface and not On Surface?** With **On Surface**, the mesh is at exactly the same height as the sculpt, and the two mix on the screen. **Above Surface** leaves it a little higher.

**Why 16 vertices?** Because the number of the ring decides the number of everything else. From each vertex, a line goes out to the face. With 32, the forehead would have twice as many faces without needing them.

## Joining the rings

Do the same with the mouth, with a ring of 20 vertices. Then join the two with rows of squares. When a hole is left, Blender can fill it.

1. Tick **In Front** and **Wireframe** in **Object Properties**, **Viewport Display**, to always see the new mesh.
2. Go in with `Tab`, press `2` and select the border of the hole with `Alt` and a click.
3. Look for `grid fill` with `F3`.
4. Look for `smooth vertices` to spread the faces.

![A hole of sixteen edges, full of squares](../../assets/blender/clips/c38-fill.mp4)

**When does Grid Fill work?** When the border has an even number of edges. With 15, one is left over, and there is no way to fill it only with squares.

**And if the numbers don't match?** You need a vertex with five edges instead of four. It is called a **pole**. It is not a mistake: every face has some. Put them on the cheek or on the forehead, where the skin bends little.

## What does not move, automatic

The owl of chapter 34 is a statue. It does not need rings.

1. Select the owl and open **Object Data Properties**.
2. In **Remesh**, set **Voxel Size** to `0.005` and press **Voxel Remesh**.
3. Make it twenty times bigger: `S`, `20`, and `Ctrl + A`, **Scale**.
4. Choose **Quad** and press **QuadriFlow Remesh**.
5. Tick **Smooth Normals**, set **Number of Faces** to `3000` and press **Remesh**.
6. Take it back to its size: `S`, `0.05`, and `Ctrl + A`, **Scale**.

![Squares all over the owl, without drawing any](../../assets/blender/clips/c38-quad.mp4)

**Why make it bigger?** **QuadriFlow** does not accept very short edges, of less than a tenth of a millimeter. The owl measures 46 centimeters and has some. If you don't make it bigger, Blender warns that the mesh is not correct, even though it is.

**Then why not use it on the face too?** The squares follow the shape, but they don't know which part moves. On the eye you get rows that cross it instead of going around it.

## Opening the mesh

The clean mesh has no marked eyebrows or folds. You are going to store them in an image, and for that the mesh needs a UV.

1. Open [head-clean.blend](/assets/blender/files/head-clean.blend), select `Clean` and go in with `Tab`.
2. Press `2` and select the line that goes up behind the ear, with `Alt` and a click.
3. With `Shift + Alt` and a click, add the one that goes around the back and the one of the other ear.
4. Look for `mark seam` with `F3`.
5. Go to **UV Editing**, press `A`, then `U`, and choose **Unwrap Minimum Stretch**.

![The face stays whole, in a single piece](../../assets/blender/clips/c38-seams.mp4)

**Why does the seam go behind the ear?** A seam is noticed if the texture does not match on both sides. Behind the ear almost nobody looks, and hair covers it.

## Moving the detail to an image

It is the bake of chapter 14, now with a real sculpt.

1. In **Render Properties**, open **Bake** with the **Normal** type.
2. Tick **Selected to Active**. Set **Extrusion** to `0.007` and **Max Ray Distance** to `0.02`.
3. Select the sculpt first. Then, with `Ctrl` and a click, the clean mesh.
4. Press **Bake**.
5. Hide the sculpt and switch to **Material Preview**.

![The same shape, with a hundred times fewer triangles](../../assets/blender/clips/c38-bake.mp4)

![Without the image and with it](../../assets/blender/retopo-detail.jpg)

**What does the image store and what does it not?** It stores where the surface faces. It does not store its shape. From the front, the nose looks perfect. In profile, the outline is still the one of the mesh. That is why the mesh needs enough faces on the nose and the chin.

**What is the maximum distance for?** A ray that leaves the upper lip can end up on the lower one. With two centimeters, it does not go further than it should.

## With shaders: a movement test

A mesh is not judged when it is still. Today's shader moves the jaw and the eyelids of the three heads at the same time, without bones.

| Data | What for |
| --- | --- |
| Red | How much it follows the jaw |
| Green | How much sky it sees |
| Blue | How much it goes down with the eyelid |
| Second `U` | Which mesh it is, and where in its face each corner is |
| Second `V` | Which ring it belongs to |

**Where do those numbers come from?** On the clean mesh they are chosen with the rings: the lower lip is worth 1, the upper one is worth 0, and the cheek is between the two. Then they are copied to the other two.

Export as `retopo.glb` and create `Mesh.cs`:

```csharp title="Mesh.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace BlenderShaders;

public struct MeshSettings
{
    public float Mouth;   // ui: 0..1 default 0
    public float Eyelid;  // ui: 0..1 default 0
    public float Talk;    // ui: 0..1 default 0
    public float Detail;  // ui: 0..1 default 1
    public float Lines;   // ui: 0..1 default 1
    public float Rings;   // ui: 0..1 default 1
}

// The same as Vertex, plus the second UV.
public struct MeshVertex
{
    [location(0)] public vec3 Position;
    [location(1)] public vec3 Normal;
    [location(2)] public vec2 Uv;
    [location(3)] public vec4 Color;
    [location(4)] public vec2 Uv1;
}

public struct MeshPixel
{
    [gl_Position] public vec4 Screen;
    [location(0)] public vec3 Point;
    [location(1)] public vec3 Normal;
    [location(2)] public vec2 Uv;
    [location(3)] public vec4 Color;
    [location(4)] public vec2 Sides;
}

public struct MeshPixelIn
{
    [location(0)] public vec3 Point;
    [location(1)] public vec3 Normal;
    [location(2)] public vec2 Uv;
    [location(3)] public vec4 Color;
    [location(4)] public vec2 Sides;
}

public class Mesh : Scene
{
    [uniform, layout(0, 1)]
    protected MeshSettings Settings;

    [layout(0, 2)]
    protected sampler2D NormalMap;

    // Turns a point downwards around an axis that goes from side to side.
    protected static vec3 Turn(vec3 p, float height, float depth, float angle)
    {
        float s = sin(angle);
        float c = cos(angle);
        float y = p.Y - height;
        float z = p.Z - depth;
        return new vec3(p.X, height + y * c - z * s, depth + y * s + z * c);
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
        float signOf = sign(dot(pointX, sideY));
        vec3 tilted = (t * map.X - b * map.Y) * (signOf / size);
        return normalize(tilted + n * map.Z);
    }

    [ShaderStage(Stage.Vertex)]
    public MeshPixel Vertex(MeshVertex vertex)
    {
        // 1. How much the mouth opens and how much the eyelid goes down. With Talk they move alone.
        float t = Data.Time;
        float talking = Saturate(0.5f + 0.5f * sin(t * 5.2f) * sin(t * 1.9f + 0.6f));
        float wink = smoothstep(0.94f, 1f, sin(t * 1.7f));
        float mouth = mix(Settings.Mouth, talking, Settings.Talk) * 0.3f * vertex.Color.X;
        float eye = mix(Settings.Eyelid, wink, Settings.Talk) * 1.08f * vertex.Color.Z;

        // 2. The jaw turns near the ear. The eyelid turns around the center of the eye.
        //    Both places are in the measures of the viewer: centered and two units long.
        vec3 p = Turn(vertex.Position, 0.0073f, -0.0134f, mouth);
        vec3 n = Turn(vertex.Normal, 0f, 0f, mouth);
        p = Turn(p, 0.0448f, 0.1899f, eye);
        n = Turn(n, 0f, 0f, eye);

        vec4 world = Data.World * new vec4(p, 1f);
        MeshPixel pixel;
        pixel.Screen = Data.ViewProjection * world;
        pixel.Point = Three(world);
        pixel.Normal = Three(Data.World * new vec4(n, 0f));
        pixel.Uv = vertex.Uv;
        pixel.Color = vertex.Color;
        pixel.Sides = new vec2(vertex.Uv1.X, 1f - vertex.Uv1.Y);
        return pixel;
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(MeshPixelIn pixel)
    {
        // 3. Each face stores two things together: what it is, and where in the face the pixel is.
        float kind = floor(pixel.Sides.X * 0.5f);
        float group = floor(pixel.Sides.Y * 0.5f);
        vec2 place = new vec2(pixel.Sides.X - kind * 2f, pixel.Sides.Y - group * 2f);
        float triangle = step(3.5f, group);
        float ring = group - triangle * 4f;

        // 4. The normal: the one of the vertex, or the one of the texture on the clean mesh.
        vec3 P = pixel.Point;
        vec3 n = normalize(pixel.Normal);
        vec3 eye = ToCamera(P);
        vec3 fine = ReadNormal(n, P, pixel.Uv);
        float clean = step(0.5f, kind) * step(kind, 1.5f);
        n = normalize(mix(n, fine, clean * Settings.Detail));

        // 5. The color of each thing.
        vec3 clay = new vec3(0.52f, 0.42f, 0.37f);
        vec3 pink = new vec3(0.85f, 0.25f, 0.42f);
        vec3 amber = new vec3(0.9f, 0.58f, 0.18f);
        vec3 red = new vec3(0.2f, 0.04f, 0.04f);
        vec3 color = clay;
        float ofEye = step(0.5f, ring) * step(ring, 1.5f);
        float ofMouth = step(1.5f, ring) * step(ring, 2.5f);
        color = mix(color, amber, ofEye * Settings.Rings * 0.75f);
        color = mix(color, pink, ofMouth * Settings.Rings * 0.75f);
        color = mix(color, red, step(2.5f, ring));
        vec3 white = new vec3(0.78f, 0.76f, 0.72f);
        vec3 iris = new vec3(0.16f, 0.3f, 0.33f);
        float isEye = step(2.5f, kind) * step(kind, 3.5f);
        float front = normalize(pixel.Normal).Z;
        vec3 ball = mix(white, iris, smoothstep(0.86f, 0.875f, front));
        ball = ball * (1f - smoothstep(0.965f, 0.975f, front) * 0.9f);
        color = mix(color, ball, isEye);
        color = mix(color, white, step(3.5f, kind));

        // 6. A main light, another cold one behind and the sky.
        vec3 light = ToLightSource();
        vec3 back = normalize(new vec3(-0.7f, 0.25f, -0.5f));
        float open = pixel.Color.Y;
        float sky = 0.6f + 0.4f * n.Y;
        vec3 lights = new vec3(1.25f, 1.12f, 1f) * (Saturate(dot(n, light)) * (0.4f + 0.6f * open));
        lights = lights + new vec3(0.3f, 0.42f, 0.6f) * (Saturate(dot(n, back)) * open);
        lights = lights + new vec3(0.17f, 0.18f, 0.22f) * (sky * open);
        vec3 halfway = normalize(light + eye);
        float shine = pow(Saturate(dot(n, halfway)), 34f) * 0.12f * open;
        vec3 result = color * lights + shine;

        // 7. The lines: near a side, the place is worth almost 0 or almost 1.
        float wide = max(fwidth(place.X), 0.0001f);
        float tall = max(fwidth(place.Y), 0.0001f);
        float sum = max(fwidth(place.X + place.Y), 0.0001f);
        float side = min(place.X / wide, place.Y / tall);
        float square = min((1f - place.X) / wide, (1f - place.Y) / tall);
        float diagonal = (1f - place.X - place.Y) / sum;
        side = min(side, mix(square, diagonal, triangle));
        float line = (1f - smoothstep(0.4f, 1.3f, side)) * step(kind, 2.5f) * Settings.Lines;
        vec3 ink = new vec3(0.03f, 0.03f, 0.05f);
        result = mix(pow(result, new vec3(0.4545f, 0.4545f, 0.4545f)), ink, line * 0.7f);
        return new vec4(result, 1f);
    }
}
```

| Part | What it does |
| --- | --- |
| 1 | Works out how much the mouth opens and how much the eyelid goes down |
| 2 | Turns each vertex around an axis |
| 3 | Separates the numbers that travel together |
| 4 | Reads the image, only on the clean mesh |
| 7 | Draws the lines of the mesh |

**Why turn it and not move it down?** The jaw is held near the ear, so the chin draws an arc. If you lower it in a straight line, the face gets longer as if it were made of rubber.

**Why does the normal have to turn too?** The normal says where the skin faces. If the eyelid goes down and its normal does not change, the light stays as before and the movement looks fake.

**How do two pieces of data fit in one number?** The type of mesh takes the even numbers: 0, 2, 4. The place inside the face goes from 0 to 1 and is added. With `floor` you get the first one back, and when you subtract it the second one is left.

**Why do the lines always have the same width?** `fwidth` says how much a value changes from one pixel to the next. When you divide by it, the distance is in pixels. Near or far, the line measures the same.

![Only the mesh with rings opens its mouth](../../assets/blender/retopo-open.jpg)

### Look at it

1. Choose **Mesh** and drag in `retopo.glb`.
2. Raise `Mouth` to 1. What happens in the first one and in the third?
3. Raise `Eyelid` to 1. Look at the rings of the eye.
4. Raise `Talk` to 1 and get close to the one in the center.
5. Lower `Lines` and `Rings` to 0. Then move `Detail`.

![Three meshes that make the same gesture](../../assets/blender/en/see-retopo.mp4)

## Common mistakes

| What happens | Why | What to do |
| --- | --- | --- |
| The eye goes through the eyelid | There are few rings | Add one with `Ctrl + R` |
| The mouth stretches and does not open | The lips are joined | Delete the faces between the two lips |
| **Grid Fill** gives an error | The border has an odd number | Add or remove an edge |
| **QuadriFlow** says that the mesh is not correct | It has very short edges | **Voxel Remesh**, and make it twenty times bigger |
| The new mesh is seen in patches | It is at the same height as the sculpt | **Above Surface** and **In Front** |
| The image has black areas | The ray does not reach the sculpt | Raise **Extrusion** little by little |
| The nose looks flat in profile | The image does not change the shape | Add faces to the nose |
| The turning axis is somewhere else | The viewer centers and scales the model | Use the measures of the viewer |

## Challenges

1. Do the retopology of a hand of chapter 37. Where do you put the rings?
2. Add `Wink` to close only one eye. Which data tells you which side you are on?
3. Make the head say "a", "o" and "m" with different values.
4. Reduce the clean mesh to 1,500 triangles without touching the rings.

## Files

- [retopo-start.blend](/assets/blender/files/retopo-start.blend): the sculpt.
- [head-clean.blend](/assets/blender/files/head-clean.blend): the sculpt and the clean mesh.
- [retopo.blend](/assets/blender/files/retopo.blend): the three heads, with their data.
- [retopo.glb](/assets/blender/files/retopo.glb): for the viewer.

## Explain it yourself

You have to make a glove that closes and a statue of a glove. What would you do differently in each one, and why?
