---
title: Hair and Beard
summary: Draw locks over the head and turn them into strips. The shader cuts each strip into strands and gives them the shine of real hair.
order: 40
part: Characters and creatures
---

**The problem:** a person has about a hundred thousand hairs. A game cannot draw them one by one. And if you make the hair as a smooth block, it looks like a helmet.

The solution is to draw groups. Each group is a flat strip with many strands painted on it. With about two hundred strips, the head is covered.

![Four hairstyles made with strips](../../assets/blender/hair-four.jpg)

## Think in layers

Before you draw, look at someone with short hair. It is born on the head, follows its shape and then falls. The one on top covers the one below.

| Layer | What it is for | How many strips |
| --- | --- | --- |
| Cap | No skin is seen between two locks | One mesh close to the head |
| Bottom | The outline and the length | 70 |
| Middle | The volume | 80 |
| Top | The hairstyle that you see | 60 |

## The cap

1. Open [hair-start.blend](/assets/blender/files/hair-start.blend). The head brings a vertex group, `Scalp`.
2. Select the head, go in with `Tab` and clear the selection with `Alt + A`.
3. In **Object Data Properties**, choose `Scalp` and press **Select**.
4. Press `Shift + D` and then `Esc`: the copy stays in the same place.
5. Press `P` and choose **Selection**. Go out with `Tab`.
6. Select the new piece and call it `Cap`.
7. Go in with `Tab`, press `A`, then `Alt + S`, and type `0.002`.

![The cap comes from the head itself](../../assets/blender/clips/c40-cap.mp4)

**Why `Alt + S` and not `S`?** `S` makes it bigger from the center. `Alt + S` moves each vertex to where it faces, so the cap separates the same everywhere.

## Draw the locks

A curve is perfect for a lock: a few points and a direction. And Blender lets you draw it on top of another mesh.

1. Add a `curve bezier`. Go in with `Tab`, press `A`, `X`, and choose **Vertices**. You get an empty object.
2. Choose the **Draw** tool, on the left.
3. At the top, change **Cursor** to **Surface**. Now it draws on the head.
4. Open the menu with the three dots. Set **Offset** to `0.004` and turn on **Absolute Offset**.
5. Draw from the root to the tip.

![Each stroke is a lock](../../assets/blender/clips/c40-draw.mp4)

**Does it matter where you start?** A lot. The start of the curve is the root. The shader will use that order to darken the root, cut the tip and move the hair with the wind.

**Where do they all come from?** From a point, the crown, or from a line, the parting. Decide it first. If each lock comes from any place, the hairstyle is not understood.

## From curve to strip

1. Select the curves and open **Geometry Nodes**. Press **New**.
2. Add **Resample Curve**. With **Count** at `10`, all the strips will have ten points.
3. Add **Curve to Mesh** at the end.
4. Add **Curve Line**. Set **Start** to `0`, `-0.013`, `0` and **End** to `0`, `0.013`, `0`. It is the width of the strip.
5. Connect it to **Profile Curve**.

![The strips come out, but on their edge](../../assets/blender/clips/c40-strip.mp4)

**What happened?** There are strips, but many stand on their edge, like the pages of an open book. The curve knows where it is going, and does not know which side is "up".

The head does know. Its surface faces outwards at each point. Ask it:

1. Add **Object Info** and choose `Head`.
2. Add **Sample Nearest Surface** and change the type to **Vector**.
3. Add **Normal** and connect it to **Value**.
4. Put **Set Curve Normal** between **Resample Curve** and **Curve to Mesh**. Change the mode to **Free**.
5. Connect the result to **Normal**.

![Each strip lies on the head](../../assets/blender/clips/c40-flat.mp4)

**Why does it work even if the hair hangs far away?** Because there is always a point of the head that is the nearest one. The hair that falls next to the neck faces outwards, like the neck.

## What the shader needs

The whole group is in [hair-curves.blend](/assets/blender/files/hair-curves.blend). It adds four more things, and all of them are stored with **Store Named Attribute**, as in chapter 30:

| Data | Where it comes from | What for |
| --- | --- | --- |
| `U` | **Spline Parameter** of the profile | Where across the width each strand is |
| `V` | **Spline Parameter** of the curve | `0` at the root and `1` at the tip |
| Color | **Curve Tangent** | Where the hair goes |
| Width | **Float Curve** | Narrower at the tip |

**Why store a direction in a color?** A color is three numbers, and so is a direction. The direction goes from `-1` to `1` and the color from `0` to `1`, so you multiply by `0.5` and add `0.5`. The shader does the opposite.

**And why does the order change?** In Blender, height is Z. In the viewer it is Y. Blender converts the positions when it exports, but it does not know that this color is a direction. Store it already as `X`, `Z`, `-Y`.

Open the file and turn on the layers one by one:

![Bottom, middle and top](../../assets/blender/clips/c40-layers.mp4)

When you like it, select the curves and search for `convert mesh`. That way they are exported as a mesh.

## A beard that you paint

Drawing a thousand short hairs one by one would be torture. For the beard, paint where it grows and let the nodes spread it. It is the meadow of chapter 29 on a face.

1. Open [beard-start.blend](/assets/blender/files/beard-start.blend). The head already brings a modifier, `Beard`.
2. Switch to **Weight Paint** mode.
3. Turn on the **X** of the symmetry and set **Size** to `46`.
4. Paint the chin, the mustache and the sides.

![The beard grows where you paint](../../assets/blender/clips/c40-beard.mp4)

**What does the modifier do?** Four steps that you already know: it spreads points by what you painted, puts a short strip on each one, turns it so that it comes out of the skin and then tilts it downwards.

**The eyebrows and the eyelashes?** They are short strips too. The eyebrows go up near the nose and lie down outwards. The eyelashes are a single strip that follows the ring of the eyelid.

## With shaders: from strip to hair

Look at the same head without cutting the strips and with the strands:

![Without cutting and with strands](../../assets/blender/hair-cut.jpg)

**How do you cut a strip?** Each strand gets a random number between 0 and 1. In the center they all stay. Towards the sides and the tip, `missing` goes up and the ones with a smaller number are erased. That is why the edge is irregular and you never see the rectangle.

**Why is the shine of hair a band?** A ball shines at a point. A hair is a very thin cylinder: it shines all the way around, but only at one height. With thousands of hairs together, those heights make a band.

For a surface, the shine uses the normal. For a hair, it uses the direction of the strand:

| | Surface | Hair |
| --- | --- | --- |
| What it compares | Normal and `halfway` | Strand and `halfway` |
| It shines when | They point to the same side | They make a right angle |
| Formula | `dot(n, halfway)` | `sqrt(1 - dot(strand, halfway)²)` |

`halfway` is the direction that is right between the light and you. You know it from chapter 10.

Export as `hair.glb` and create `Hair.cs`:

```csharp title="Hair.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace BlenderShaders;

public struct HairSettings
{
    public float Turn;     // ui: 0..1 default 0.1
    public float Strands;  // ui: 0..1 default 0.6
    public float Shine;    // ui: 0..1 default 0.6
    public float Mess;     // ui: 0..1 default 0.5
    public float Root;     // ui: 0..1 default 0.6
    public float Gray;     // ui: 0..1 default 0
    public float Dye;      // ui: 0..1 default 0
    public vec4 DyeColor;  // ui: color default 0.1,0.45,0.5
    public float Wind;     // ui: 0..1 default 0.3
}

public class Hair : Scene
{
    [uniform, layout(0, 1)]
    protected HairSettings Settings;

    [layout(0, 2)]
    protected sampler2D NormalMap;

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

    // The shine of a hair: a very thin cylinder shines where the light and the view make a right angle with it.
    protected static float HairShine(vec3 strand, vec3 halfway, float hardness)
    {
        float cross_ = dot(strand, halfway);
        float straight = sqrt(max(1f - cross_ * cross_, 0f));
        return pow(straight, hardness) * smoothstep(-1f, 0f, cross_);
    }

    protected vec3 PaintHair(vec3 n, vec3 strand, vec3 eye, vec3 light, vec2 uv, float open, float who, float random, float lock_)
    {
        // 1. The color of each person, and a slightly different tone in each lock and each strand.
        vec3 tone = mix(new vec3(0.36f, 0.13f, 0.045f), new vec3(0.035f, 0.022f, 0.018f), step(0.5f, who));
        tone = mix(tone, new vec3(0.13f, 0.068f, 0.034f), step(1.5f, who));
        float grayness = max(Settings.Gray, step(2.5f, who));
        vec3 whiteHair = new vec3(0.62f, 0.6f, 0.58f);
        tone = mix(tone, whiteHair, step(random * 0.7f + lock_ * 0.3f, grayness * 1.01f - 0.005f));
        vec3 dye = Three(Settings.DyeColor);
        tone = mix(tone, dye, Settings.Dye * smoothstep(0.25f, 0.75f, uv.Y));
        vec3 color = tone * ((0.7f + 0.35f * lock_) * (0.7f + 0.6f * random));

        // 2. The root is darker: less light gets there.
        float root = smoothstep(0f, 0.45f, uv.Y);
        color = color * mix(1f, 0.45f + 0.55f * root, Settings.Root);

        // 3. Light goes around a thin hair, so the shadow is soft.
        float direct = Saturate((dot(n, light) + 0.35f) / 1.35f) * (0.25f + 0.75f * open);
        vec3 sky = new vec3(0.3f, 0.32f, 0.4f) * ((0.6f + 0.4f * n.Y) * open);

        // 4. Two highlights, one next to the other. The first one is white; the second one enters the hair and comes out with its color.
        vec3 halfway = normalize(light + eye);
        float jump = (random - 0.5f) * Settings.Mess * 0.8f;
        vec3 first = normalize(strand + n * (jump - 0.08f));
        vec3 second = normalize(strand + n * (jump + 0.16f));
        float face = Saturate(dot(n, light) * 3f + 0.3f) * open;
        float white = HairShine(first, halfway, 130f) * 0.22f;
        float own = HairShine(second, halfway, 26f);
        vec3 shines = (new vec3(1f, 0.95f, 0.88f) * white + tone * own * 1.5f) * (face * Settings.Shine * 1.6f);

        // 5. With the light behind, the edges light up.
        float behind = pow(Saturate(dot(-eye, light)), 3f) * pow(1f - abs(dot(n, eye)), 2f);
        return color * (direct * 1.5f + sky) + shines + tone * (behind * 2.5f);
    }

    // The face of chapter 39, in short: relief, blood, lips and light that goes into the shadow.
    protected vec3 PaintFace(vec3 n, vec3 fine, vec3 eye, vec3 light, vec4 info, float who)
    {
        float tone = 0.35f + step(0.5f, who) * 2.3f - step(1.5f, who) * 1.7f - step(2.5f, who) * 0.35f;
        vec3 color = new vec3(pow(0.86f, 1f + tone * 2.4f), pow(0.64f, 1f + tone * 1.25f), pow(0.52f, 1f + tone * 1.1f));
        color = color * mix(new vec3(1f, 1f, 1f), new vec3(0.98f, 0.55f, 0.55f), max(info.X * 0.7f, info.W));
        float red = Saturate((dot(normalize(fine + n * 2f), light) + 0.28f) / 1.28f);
        float blue = Saturate((dot(fine, light) + 0.07f) / 1.07f);
        vec3 direct = new vec3(red, mix(blue, red, 0.3f), blue) * (info.Y * 1.35f);
        vec3 sky = new vec3(0.19f, 0.19f, 0.24f) * info.Y;
        float shine = pow(Saturate(dot(fine, normalize(light + eye))), 30f) * 0.14f * info.Y;
        return color * (direct + sky) + new vec3(1f, 1f, 1f) * shine;
    }

    protected vec3 PaintEye(vec3 n, vec3 eye, vec3 light, float open, float who)
    {
        float r = length(new vec2(n.X, n.Y)) / 0.56f;
        vec3 iris = mix(new vec3(0.1f, 0.24f, 0.3f), new vec3(0.12f, 0.06f, 0.03f), step(0.5f, who));
        iris = mix(iris, new vec3(0.1f, 0.2f, 0.11f), step(1.5f, who));
        iris = mix(iris, new vec3(0.17f, 0.23f, 0.29f), step(2.5f, who));
        iris = iris * (1.6f - r) * smoothstep(0.36f, 0.44f, r);
        vec3 color = mix(iris, new vec3(0.72f, 0.68f, 0.65f), smoothstep(0.9f, 1.05f, r));
        float point = smoothstep(0.9955f, 0.9985f, dot(n, normalize(light + eye)));
        return color * ((Saturate(dot(n, light)) * 1.4f + 0.35f) * open) + new vec3(1f, 1f, 1f) * (point * 1.5f);
    }

    [ShaderStage(Stage.Vertex)]
    public MeshPixel Vertex(MeshVertex vertex)
    {
        // 6. The wind moves the tip, not the root. And only what hangs: the hair close to the head stays.
        vec3 P = vertex.Position;
        float hangs = fract(vertex.Uv1.X) * step(7.5f, vertex.Uv1.X);
        float tip = vertex.Uv.Y;
        tip = 1f - tip;
        float force = hangs * tip * tip * Settings.Wind * 0.09f;
        float turnOf = vertex.Uv1.Y * 4f;
        P = P + new vec3(sin(Data.Time * 1.9f + turnOf + P.Y * 6f), 0f, 0.6f * sin(Data.Time * 1.3f + turnOf * 1.7f)) * force;

        vec4 world = Data.World * new vec4(P, 1f);
        MeshPixel pixel;
        pixel.Screen = Data.ViewProjection * world;
        pixel.Point = Three(world);
        pixel.Normal = Three(Data.World * new vec4(vertex.Normal, 0f));
        pixel.Uv = vertex.Uv;
        pixel.Color = vertex.Color;
        pixel.Sides = new vec2(vertex.Uv1.X, 1f - vertex.Uv1.Y);
        return pixel;
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(MeshPixelIn pixel)
    {
        vec3 P = pixel.Point;
        vec3 n = normalize(pixel.Normal);
        vec3 eye = ToCamera(P);
        float turnAngle = Settings.Turn * 6.2832f;
        vec3 light = normalize(new vec3(sin(turnAngle), 0.6f, cos(turnAngle)));
        vec3 fine = ReadNormal(n, P, pixel.Uv);
        float kind = floor(pixel.Sides.X / 4f + 0.001f);
        float who = floor(pixel.Sides.X - kind * 4f + 0.001f);

        // 7. Each strip is divided into strands. At the sides, the root and the tip some are missing.
        vec2 uv = new vec2(pixel.Uv.X, 1f - pixel.Uv.Y);
        float lock_ = pixel.Sides.Y;
        float waves = (Patches(new vec3(uv.Y * 3f, lock_ * 91f, 2f)) - 0.5f) * 0.25f;
        float random = Patches(new vec3((uv.X + waves) * 22f, lock_ * 57f, uv.Y * 1.5f));
        float side = abs(uv.X - 0.5f) * 2f * step(uv.X, 1.01f);
        float isHair = step(1.5f, kind);
        float missing = max(smoothstep(0.35f, 1.05f, side), smoothstep(0.45f, 1.05f, uv.Y));
        missing = max(missing, 1f - smoothstep(0f, 0.1f, uv.Y));
        if (isHair > 0.5f && random < missing * (0.25f + 0.75f * Settings.Strands) - 0.02f)
        {
            discard();
        }

        // 8. The strip is seen from both sides: from behind, the normal turns around.
        vec3 facing = n * mix(-1f, 1f, step(0f, dot(n, eye)));
        vec3 strand = normalize(Three(pixel.Color) * 2f - new vec3(1f, 1f, 1f));
        vec3 hair = PaintHair(facing, strand, eye, light, uv, pixel.Color.W, who, random, lock_);
        vec3 face = PaintFace(n, fine, eye, light, pixel.Color, who);
        vec3 ball = PaintEye(n, eye, light, pixel.Color.Y, who);
        vec3 person = mix(face, ball, step(0.5f, kind));
        vec3 result = mix(person, hair, isHair);
        result = result * 1.35f / (result * 0.55f + new vec3(1f, 1f, 1f));
        return new vec4(pow(result, new vec3(0.4545f, 0.4545f, 0.4545f)), 1f);
    }
}
```

**Why two highlights?** Part of the light bounces off the hair and comes out white. Another part enters, bounces on the wall at the back and comes out with the color of the hair, a little lower. In blond hair you see the second one a lot. In black hair, almost only the first one.

**What is Mess for?** With all the strands the same, the band is a perfect line and looks like plastic. The shader moves each strand up or down a little.

![With equal strands and with mess](../../assets/blender/hair-shine.jpg)

**How does it know which hair hangs?** The second UV says so. Its whole part is who it is, as in chapter 39. The decimal part is how much it hangs: almost nothing in the bun and a lot in the loose hair. The wind multiplies that number by the distance to the root.

![The same technique in a short beard and in a long one](../../assets/blender/hair-beard.jpg)

### Look at it

1. Choose **Hair** and drag `hair.glb`.
2. Move **Turn**. The band of shine goes up and down the head.
3. Lower **Strands** to `0`. Do you see the strips?
4. Raise **Shine** to `1` and lower **Mess** to `0`.
5. Raise **Wind**. What moves and what does not?
6. Raise **Gray** little by little: each strand changes at a different moment.
7. Raise **Dye** and choose a color.

![Shine, wind, gray hair and dye](../../assets/blender/en/see-hair.mp4)

## Common mistakes

| What you see | Why | How to fix it |
| --- | --- | --- |
| The strips stand on their edge | The curve does not know where to face | **Set Curve Normal** with the normal of the head |
| Skin shows between the locks | The cap is missing, or there are few strips below | Darken the cap and fill the bottom layer |
| The tip is dark and the root is light | The curve was drawn the other way | In **Edit Mode**, search for `switch direction` |
| The shine crosses the hair instead of going around it | The direction does not use the axes of the viewer | Store `X`, `Z`, `-Y` |
| The hair looks like a helmet | All the strips end at the same height | Change the length and the width |
| The wind moves the hair that is close to the head | Everything hangs the same | Give a small value to what is close |

## Challenges

1. Make a braid: three locks that cross. What shape does the curve of each one have?
2. Draw a hairstyle with the parting at one side and another with a straight fringe.
3. Add **Wet**: darker hair, fewer loose strands and more shine.
4. Make the dye go up from the tip with a control.
5. Paint a three day beard: a lot of density and very short strips.

## Files

- [hair-start.blend](/assets/blender/files/hair-start.blend): the head of the girl, with the `Scalp` group.
- [hair-curves.blend](/assets/blender/files/hair-curves.blend): her three layers of curves and the whole node group.
- [beard-start.blend](/assets/blender/files/beard-start.blend): the head of the man, ready to paint the beard.
- [hair.blend](/assets/blender/files/hair.blend): the four people, already as meshes.
- [hair.glb](/assets/blender/files/hair.glb): for the viewer.

## Explain it yourself

You have to make a horse. Its mane is long, and its body has hair of half a centimeter. Would you use strips in both places? Explain why.
