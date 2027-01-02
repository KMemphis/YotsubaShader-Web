---
title: Fur, manes and feathers
summary: A lion covered in hair with layers of its own skin, a mane combed with curves and an owl with nine hundred feathers.
order: 46
part: Characters and creatures
---

**The problem:** the big cat of chapter 44 shines as if it had hair, but up close it is smooth. Look at its edge: it is a clean line. A real animal does not have that line, because the tips of the hair stick out.

Making each hair with mesh does not work either. A lion has millions. You need to trick the eye, and there is a different trick for short hair, for long hair and for feathers.

![A lion and an owl, with three ways to cover the body](../../assets/blender/fur-two.jpg)

## How long is what you want to cover with?

Before you choose the technique, measure. How many millimeters long is the hair? Do you see each piece on its own?

| What covers it | How long it is | What you see from afar | How it is made |
| --- | --- | --- | --- |
| Fur | From 1 to 5 cm | A blurry edge | Layers of the same skin |
| Mane | More than 10 cm | Locks | Strips that follow a curve |
| Feathers | From 2 to 15 cm | Pieces placed in rows | One feather, repeated |

**Why not use strips for everything?** The body of a lion would need about a hundred thousand. Layers cover the same with far fewer triangles.

**And why not use layers for the mane?** A layer 20 centimeters away from the skin looks like a separate shell. Layers only trick the eye when they are very close together.

## Layers: the skin, many times

Cut a brush in half, parallel to its back. You would see many dots: one for each hair. Cut a little higher and you would see the same dots, a bit thinner.

That is what layers are. Each one is a copy of the skin, a little further out. On each copy, the shader draws the dots and erases the rest. Together, the eye sees hairs.

1. Open [fur-start.blend](/assets/blender/files/fur-start.blend) and choose `Ball`.
2. Go to **Geometry Nodes** and press **New**.
3. Add **Duplicate Elements**. Change **Point** to **Face** and set **Amount** to `8`.
4. Add **Set Position** after it. You still see nothing: the eight copies are in the same place.
5. Add **Normal** and two **Vector Math** nodes in **Scale** mode.
6. Connect **Normal** to the first one, and **Duplicate Index** (the number of the copy) to its **Scale**.
7. Connect the first one to the second. Set its **Scale** to `0.02`.
8. Connect the second one to **Offset**.

![Eight copies, each one further out](../../assets/blender/clips/c46-layers.mp4)

**What do those nodes calculate?** `normal × copy number × 0.02`. Copy 0 stays on the skin. Copy 7 moves out 14 centimeters, too much for a hair, but that way you see what happens.

**How many layers do you need?** With few, you see gaps between them when you look from the side. With many, the game runs slowly. The lion uses 14. For an animal that is always far away, 6 are enough.

## Each layer carries its number

The shader has to know which layer it is in. Where do you keep one number per vertex? In the second UV, as in the earlier chapters.

1. Add **Store Named Attribute** at the end. Change **Float** to **2D Vector** and **Point** to **Face Corner**.
2. Type `Who` in **Name**.
3. Add **Map Range** and connect **Duplicate Index** to **Value**.
4. Set **From Max** to `7`, **To Min** to `1` and **To Max** to `0`.
5. Add **Combine XYZ**. Connect the result to **Y** and type `0.5` in **X**.
6. Connect **Combine XYZ** to **Value**.

![The layer number travels in the second UV](../../assets/blender/clips/c46-data.mp4)

**Why Face Corner?** Blender keeps UVs on the corners of the faces. An attribute with two numbers on the corners is exported as one more UV.

**Why does it go backwards, from `1` to `0`?** The `.glb` file flips V. If the skin is `1` here, it will be `0` in the shader.

**And X?** It keeps the length of the hair in that place. On the lion it is not a fixed number: you paint it, as you painted the beard of chapter 40. It is almost zero on the nose, short on the face and long on the belly.

**One last change before you export:** set the **Scale** of the second **Vector Math** to `0`. The layers go back to the skin, and the shader separates them. That way you can make the hair longer without going back to Blender.

## The mane: plant and comb

In chapter 40 you drew each lock. A mane has hundreds. This time you plant many curves at once and then you comb them.

1. Choose `Lion`. Press `Shift + A` and choose **Curve** ▸ **Empty Hair**. Call it `Mane`.
2. Change to **Sculpt Mode** and choose the **Density** brush.
3. Set **Distance Min** to `0.018`. It is the distance between two roots.
4. Open **Curve Shape** and set **Length** to `0.16`.
5. Paint the neck and the chest. The curves come out straight, like spikes.
6. Choose **Comb** and change **Sphere** to **Projected**.
7. Comb from the face backwards and downwards, with short strokes.
8. Go back to **Object Mode** and turn on the `Strips` modifier.

![Plant, comb and turn into strips](../../assets/blender/clips/c46-comb.mp4)

**Where does `Strips` come from?** It is the node group of chapter 40: it turns each curve into a strip that lies on the skin. You built it once, and it works for anything with long hair.

**Why Projected?** With **Sphere**, the brush only touches what is close to the skin, and the tips stay up. With **Projected**, it touches everything under the circle.

**Which way does a mane grow?** Away from the face, in every direction. Then its weight bends it down. Comb in that order.

## One feather that repeats

A feather has a hard axis in the center, the **shaft**, and hundreds of threads on each side, the **barbs**. The shader draws the threads. You only make the outline.

1. Add a `mesh grid`. Open the panel at the bottom and type `2`, `6` and `1 m`.
2. Press `Tab`. Move it with `G`, `Y`, `0.5`: the root ends up at the origin.
3. Make it narrower with `S`, `X`, `0.5`.
4. Select each row with `B` and change its width with `S`, `X`. The tip, `0.12`; the root, `0.3`.
5. Choose the center line with `Alt + click` and raise it with `G`, `Z`, `0.07`.
6. Select the tip and lower it with `G`, `Z`, `-0.12`.

![A grid that becomes a feather](../../assets/blender/clips/c46-feather.mp4)

**Why does the root go at the origin?** Because that is where it is attached. When you turn the feather, the root stays in the skin and the tip moves.

**Why raise the center?** With a fold, the two halves get different light. Flat, the feather looks like paper.

## Cover the owl

You have to place about a thousand feathers. Each one answers three questions: where it starts, which way it points and how much it lifts.

1. Choose `Owl` and open its modifiers. It already has the `Feathers` group.
2. Put `Feather` in the **Feather** box.
3. Lower **Distance** to `0.03`. You see gaps.
4. Lower it to `0.016`. Each feather covers the root of the next one.
5. Raise **Lift** to `0.6`. The owl puffs up. Go back to `0.12`.

![From bare skin to feathers in rows](../../assets/blender/clips/c46-cover.mp4)

Go into the group and find the nodes that answer each question:

| Question | Node | What it gets |
| --- | --- | --- |
| Where does it start? | **Distribute Points on Faces**, in **Poisson Disk** | The minimum distance |
| Away from the skin? | **Align Rotation to Vector**, **Z** axis | The normal |
| Towards the tail? | Another one, **Y** axis | The downward direction |
| How much does it lift? | **Rotate Rotation** | The angle |

**Why Poisson Disk?** It spreads points at random, but it never puts two of them too close. With pure chance there would be piles and bald spots.

**Are all the feathers the same?** No. In the finished model, the ones on the face are short and go around each eye. The ones on the wing and the tail are long and were placed one by one. The whole body uses the same mesh with another size.

## With shaders: erase almost everything

Each layer of the fur does three things:

| Step | Question | Calculation |
| --- | --- | --- |
| Go out | How far do I move from the skin? | Length × layer, outwards and the way it grows |
| Go back | Which root do I come from? | My place minus how far I moved |
| Erase | Is there a hair here? | The distance to the center of the cell |

**Why go back to the root?** If each layer looked at its own place, the dots of one would not match the dots of the next. You would see noise, not hairs. When you subtract how far it moved, the 14 layers ask about the same hair.

**How does it end in a tip?** The circle gets smaller on each layer. Besides, each hair has its own length: some stop halfway and others reach the top.

**Why is it dark near the skin?** The tips block the light. That change, from dark to light, is what gives the most depth. Remove it and the fur looks like sand.

Export as `fur.glb` and create `Coating.cs`:

```csharp title="Coating.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace BlenderShaders;

public struct CoatingSettings
{
    public float Turn;         // ui: 0..1 default 0.08
    public float HairLength;   // ui: 0..1 default 0.5
    public float Density;      // ui: 0..1 default 0.6
    public float Bristle;      // ui: 0..1 default 0.12
    public float Wind;         // ui: 0..1 default 0.3
    public float Pattern;      // ui: 0..1 default 0.8
    public float ShowLayers;   // ui: 0..1 default 0
    public vec4 FurColor;      // ui: color default 0.36,0.185,0.07
    public vec4 ManeColor;     // ui: color default 0.15,0.055,0.018
    public vec4 FeatherColor;  // ui: color default 0.3,0.19,0.1
}

public class Coating : Scene
{
    [uniform, layout(0, 1)]
    protected CoatingSettings Settings;

    protected const float Meter = 0.74627f;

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

    // It is 1 when the piece is of this kind and 0 in the others.
    protected static float Is(float kind, float number)
    {
        return step(abs(kind - number), 0.5f);
    }

    // 1. How far a layer moves from the skin. The hair comes outwards and leans the way it grows.
    protected vec3 MoveOut(vec3 normal, vec3 strand, vec3 point, float hairLength, float layer)
    {
        float meters = hairLength * 0.034f * (0.3f + 1.5f * Settings.HairLength);
        float upright = 0.38f + 0.62f * Settings.Bristle;
        float leaning = 0.9f * (1f - Settings.Bristle);
        float wave = sin(Data.Time * 2.2f + point.X * 9f + point.Z * 7f) * 0.5f * Settings.Wind;
        vec3 bend = strand * (leaning * layer) + new vec3(wave, 0f, wave * 0.4f) * layer;
        return (normal * upright + bend) * (meters * layer * Meter);
    }

    // 2. Is there a hair here? Each cell keeps one. It is wide at the skin, it ends in a tip and not all of them are equally long.
    protected static float HasHair(vec3 root, float layer, float density)
    {
        vec3 p = root * 340f;
        vec3 cell = floor(p);
        float random = Random(cell);
        vec3 center = new vec3(0.3f + 0.4f * random, 0.3f + 0.4f * fract(random * 7.7f), 0.3f + 0.4f * fract(random * 13.3f));
        float away = length(fract(p) - center);
        float reach = 0.45f + 0.55f * fract(random * 31.7f);
        float thick = 0.62f * (1f - 0.75f * layer / reach);
        float exists = step(random, 0.35f + 0.65f * density);
        return step(away, thick) * step(layer, reach) * exists;
    }

    // 3. A feather: the shaft in the center and the barbs, tilted towards the tip.
    protected static float Barbs(vec2 uv, float random)
    {
        float side = abs(uv.X - 0.5f) * 2f;
        float line_ = sin((uv.Y * 44f - side * 9f) + random * 6f) * 0.5f + 0.5f;
        float shaft = smoothstep(0.09f, 0.03f, side) * smoothstep(1f, 0.8f, uv.Y);
        return 0.78f + 0.26f * line_ + 0.35f * shaft;
    }

    // 4. The bars of the feather go across it, and they bend with the barbs.
    protected static float Bars(vec2 uv, float random)
    {
        float side = abs(uv.X - 0.5f) * 2f;
        float s = uv.Y * 2.1f - side * 0.3f + random * 0.9f;
        float bar = smoothstep(0.62f, 0.48f, abs(fract(s) - 0.5f) * 2f);
        return max(bar * 0.8f, smoothstep(0.10f, 0.02f, abs(uv.Y - 0.93f)) * 0.6f);
    }

    protected static vec3 PaintEye(vec3 n, vec3 front, vec3 iris, float wide)
    {
        vec3 right_ = normalize(cross(new vec3(0f, 1f, 0f), front));
        vec3 up_ = cross(front, right_);
        float x = dot(n, right_);
        float y = dot(n, up_);
        float r = sqrt(x * x + y * y);
        float pupil = smoothstep(wide, wide + 0.07f, r);
        vec3 color = iris * (1.3f - 0.8f * smoothstep(0.35f, 0.85f, r)) * pupil;
        return mix(color, new vec3(0.012f, 0.009f, 0.008f), smoothstep(0.72f, 0.9f, r));
    }

    [ShaderStage(Stage.Vertex)]
    public MeshPixel Vertex(MeshVertex vertex)
    {
        float number = vertex.Uv1.X + 0.001f;
        float layer = 1f - vertex.Uv1.Y;
        float kind = floor(number);
        float isFur = Is(kind, 0f);
        float isFeather = Is(kind, 4f);
        float tip = 1f - vertex.Uv.Y;
        vec3 read_ = Three(vertex.Color) * 2f - new vec3(1f, 1f, 1.001f);
        vec3 strand = normalize(read_);

        // 5. Each layer moves its own part. The feather lifts at the tip and keeps its root still.
        vec3 place = vertex.Position;
        place = place + MoveOut(vertex.Normal, strand, place, (number - kind) / 0.9f, layer) * isFur;
        float lift = Settings.Bristle * 0.022f + Settings.Wind * 0.003f * sin(Data.Time * 3f + layer * 30f);
        place = place + vertex.Normal * (lift * tip * tip * Meter * isFeather);
        float sway = sin(Data.Time * 2.2f + place.Y * 6f + layer * 5f) * tip * tip * Settings.Wind * 0.02f;
        place = place + new vec3(sway, 0f, sway * 0.5f) * (Meter * Is(kind, 2f));

        vec4 world = Data.World * new vec4(place, 1f);
        MeshPixel pixel;
        pixel.Screen = Data.ViewProjection * world;
        pixel.Point = Three(world);
        pixel.Normal = Three(Data.World * new vec4(vertex.Normal, 0f));
        pixel.Uv = new vec2(vertex.Uv.X, tip);
        pixel.Color = vertex.Color;
        pixel.Sides = new vec2(number, layer);
        return pixel;
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(MeshPixelIn pixel)
    {
        vec3 P = pixel.Point;
        vec3 eye = ToCamera(P);
        float turnAngle = Settings.Turn * 6.2832f;
        vec3 light = normalize(new vec3(sin(turnAngle), 0.75f, cos(turnAngle)));
        float kind = floor(pixel.Sides.X);
        float rest = Saturate((pixel.Sides.X - kind) / 0.9f);
        float layer = pixel.Sides.Y;
        vec2 uv = pixel.Uv;
        float open = pixel.Color.W;
        float isFur = Is(kind, 0f);
        float isMane = Is(kind, 2f);
        float isFeather = Is(kind, 4f);

        vec3 n = normalize(pixel.Normal);
        vec3 read_ = Three(pixel.Color) * 2f - new vec3(1f, 1f, 1.001f);
        vec3 strand = normalize(read_);

        // 6. Back to the root: subtract how far the layer moved. That way, all the layers see the same hair.
        vec3 moved = MoveOut(n, strand, P, rest, layer);
        vec3 root = (P - moved) / Meter;
        float hair = HasHair(root, layer, Settings.Density);
        if (isFur > 0.5f && layer > 0.01f && (hair < 0.5f || rest < 0.03f))
        {
            discard();
        }

        // 7. The mane is missing some strands, and the feather, parts of its edge.
        float lock_ = Patches(new vec3(uv.X * 13f, layer * 57f, uv.Y * 1.5f));
        float side = abs(uv.X - 0.5f) * 2f;
        float missing = max(smoothstep(0.5f, 1.05f, side), smoothstep(0.5f, 1.05f, uv.Y));
        float torn = smoothstep(0.75f, 1.1f, side) * step(0.35f, uv.Y) * Patches(new vec3(uv.Y * 9f, layer * 91f, 1f));
        if ((isMane > 0.5f && lock_ < missing - 0.02f) || (isFeather > 0.5f && torn > 0.5f))
        {
            discard();
        }

        float facing = mix(-1f, 1f, step(0f, dot(n, eye)));
        n = mix(n, n * facing, max(isMane, isFeather));

        // 8. The color of the fur: it is dark below because the tips block the light.
        float tone = uv.X;
        vec3 paleCoat = Three(Settings.FurColor) * (0.85f + 0.3f * Patches(root * 6f));
        float dark = Saturate(tone * 2f - 1f);
        float pale = Saturate(1f - tone * 2f);
        vec3 cream = paleCoat * 0.4f + new vec3(0.34f, 0.28f, 0.2f);
        vec3 marked = mix(paleCoat, new vec3(0.018f, 0.013f, 0.011f), dark);
        marked = mix(marked, cream, pale);
        float cell = Random(floor(root * 340f));
        float depth = mix(1f, 0.38f + 0.85f * layer, step(0.03f, rest));
        vec3 fur = marked * (depth * (0.82f + 0.36f * cell));

        // 9. The mane: darker at the root, with locks of different tones.
        vec3 mane = Three(Settings.ManeColor) * ((0.45f + 0.8f * uv.Y) * (0.7f + 0.6f * lock_) * (0.75f + 0.5f * layer));

        // 10. The feather: barbs, bars and a tone for each area of the body.
        vec3 baseColor = Three(Settings.FeatherColor);
        vec3 paleFeather = baseColor * 0.5f + new vec3(0.36f, 0.31f, 0.24f);
        vec3 brownFeather = mix(paleFeather, baseColor, smoothstep(0.1f, 0.5f, rest));
        brownFeather = mix(brownFeather, baseColor * 0.45f, smoothstep(0.6f, 0.95f, rest));
        float bars = Bars(uv, layer) * Settings.Pattern * (0.45f + 0.55f * smoothstep(0.2f, 0.6f, rest));
        vec3 feather = mix(brownFeather, baseColor * 0.14f, bars) * (Barbs(uv, layer) * (0.6f + 0.45f * uv.Y));

        vec3 color = fur * isFur + mane * isMane + feather * isFeather;
        color = color + new vec3(0.75f, 0.73f, 0.68f) * Is(kind, 3f) + baseColor * (0.55f * Is(kind, 6f)) + new vec3(0.035f, 0.03f, 0.028f) * Is(kind, 7f);
        float sideSign = layer * 2f - 1f;
        vec3 lionLook = normalize(new vec3(0.407f + sideSign * 0.457f, 0.02f, 0.914f - sideSign * 0.203f));
        vec3 owlLook = normalize(new vec3((-0.276f) + sideSign * 0.16f, 0.02f, 0.95f));
        color = color + PaintEye(n, lionLook, new vec3(0.62f, 0.34f, 0.05f), 0.22f) * Is(kind, 1f);
        color = color + PaintEye(n, owlLook, new vec3(0.85f, 0.3f, 0.02f), 0.38f) * Is(kind, 5f);
        vec3 meters = P / Meter;
        float bark = Patches(new vec3(meters.X * 55f, meters.Y * 7f, meters.Z * 55f));
        vec3 wood = mix(new vec3(0.13f, 0.085f, 0.055f) * (0.45f + 1.1f * bark), new vec3(0.34f, 0.23f, 0.13f), smoothstep(0.7f, 0.9f, n.Y));
        float soil = Patches(meters * 9f) * 0.6f + Patches(meters * 31f) * 0.4f;
        color = color + wood * Is(kind, 8f) + new vec3(0.3f, 0.23f, 0.14f) * ((0.5f + 0.7f * soil) * Is(kind, 9f));

        // 11. The light. Hair shines like a thread; on the top layers you notice it more.
        float light_ = Saturate((dot(n, light) + 0.2f) / 1.2f);
        float shade = 0.12f + 0.88f * open;
        vec3 direct = new vec3(1.25f, 1.2f, 1.1f) * (light_ * shade);
        vec3 sky = new vec3(0.27f, 0.31f, 0.4f) * ((0.6f + 0.4f * n.Y) * open * open);
        vec3 halfway = normalize(light + eye);
        vec3 shifted = normalize(strand + n * (0.35f * Settings.Bristle + (cell - 0.5f) * 0.4f * isFur + (lock_ - 0.5f) * 0.5f * isMane));
        float cross_ = dot(shifted, halfway);
        float thread_ = pow(sqrt(max(1f - cross_ * cross_, 0f)), 26f) * light_ * shade;
        float shine = isFur * (0.15f + 0.5f * layer) + isMane * 0.8f + isFeather * 0.18f;
        float isEye = Is(kind, 1f) + Is(kind, 5f);
        float point = pow(Saturate(dot(n, halfway)), 300f) * 1.5f * isEye + pow(Saturate(dot(n, halfway)), 40f) * 0.25f * Is(kind, 7f);
        float rim = pow(1f - Saturate(dot(n, eye)), 3f) * (isFur * layer + isMane * 0.5f + isFeather * 0.5f);
        vec3 result = color * (direct + sky) + (color * 1.9f + new vec3(0.03f, 0.03f, 0.03f)) * (thread_ * shine);
        result = result + new vec3(point, point, point) * shade + (color * 1.3f + new vec3(0.05f, 0.05f, 0.06f)) * (rim * 0.5f * open);

        // 12. To see the layers: the skin in blue and the tips in yellow.
        vec3 layers = mix(new vec3(0.05f, 0.12f, 0.5f), new vec3(1.5f, 0.75f, 0.02f), layer) * (0.3f + 0.7f * light_);
        result = mix(result, layers, Settings.ShowLayers * isFur);
        result = result * 1.35f / (result * 0.55f + new vec3(1f, 1f, 1f));
        return new vec4(pow(result, new vec3(0.4545f, 0.4545f, 0.4545f)), 1f);
    }
}
```

**Why `discard` and not transparency?** Transparent things have to be drawn in order, from far to near. With 14 layers that is impossible. `discard` throws the pixel away, and the order stops mattering.

**Why does the wind multiply by the layer?** The root is held and the tip is free. The same happens in the mane and in the feathers, with the distance to the root.

![The skin in blue and the tips in yellow](../../assets/blender/fur-layers.jpg)

### Look at it

1. Choose **Coating** and drag `fur.glb`.
2. Get close to the back and raise **ShowLayers** to `1`. Where do you see more blue?
3. Go back to `0`. Lower **HairLength** to `0` and raise it to `1`. Look at the edge.
4. Lower **Density**. When do you start to see the skin?
5. Raise **Bristle** to `1`. What does the lion do? And the owl?
6. Raise **Wind**. Find a part that does not move.
7. Lower **Pattern** and change **FeatherColor**. Now it is a white owl.

![Layers, length, bristling and wind](../../assets/blender/en/see-fur.mp4)

![Smooth, normal and long](../../assets/blender/fur-length.jpg)

## Common mistakes

| What you see | Why | How to fix it |
| --- | --- | --- |
| Separate lines at the edge | Too few layers for that length | More layers or shorter hair |
| Noise instead of hairs | It does not go back to the root | Subtract how far the layer moved |
| Hair on the nose and the eyes | The length is not painted | Length `0` in those areas |
| The brush plants nothing | The mesh has no UVs | `U` ▸ **Smart UV Project** |
| The mane still stands up | The brush is in **Sphere** | Change it to **Projected** |
| The feathers point up | The Y axis does not point down | Check the second **Align Rotation** |

## Challenges

1. Make an old lion: a longer, darker and messier mane.
2. Comb the mane of the horse of chapter 44 with curves.
3. Paint the length so the lion has a scar without hair.
4. Add **Wet**: the hair lies down, gets darker and joins in locks.
5. Make a peacock with feathers of three sizes. Which ones do you place by hand?

## Files

- [fur-start.blend](/assets/blender/files/fur-start.blend): the ball, the lion without a mane, the feather and the owl without feathers.
- [fur.blend](/assets/blender/files/fur.blend): the finished lion and owl.
- [fur.glb](/assets/blender/files/fur.glb): for the viewer.

## Explain it yourself

Explain how eight copies of a ball can look like hair. What is erased on each copy? Then think of a field of grass seen from afar. Would you use layers, strips or repeated pieces? And what if the camera goes down to the ground?
