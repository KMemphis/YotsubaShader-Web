---
title: "Sizes: very tall and very small beings"
summary: A giant of almost five meters, a girl and a being that fits in a hand. What makes something look big, and how to move, paint and dissolve each one according to its size.
order: 49
part: Characters and creatures
---

**The problem:** you want a giant. You choose your character, type `3` in the scale and take a picture. It looks like the same person, a bit closer to the camera.

You do not see size. You work it out. People compare the parts of the body with each other, the details of the clothes, what is around and how fast it moves. If all of that grows at once, there is nothing left to compare with.

![The giant, the girl and the tiny being](../../assets/blender/sizes-three.jpg)

## Five things that tell the size

| What people look at | Giant | Tiny being |
| --- | --- | --- |
| Head | Small: it fits nine times in the body | Big: it fits less than four |
| Hands and feet | Big and heavy | Big for its body, but thin |
| Detail | A lot and very small | Little and very big |
| What it wears | Huge things made of normal pieces | Normal things used in another way |
| Movement | Slow | Fast |

**Why does the giant have a small head?** A baby measures four heads and an adult, about seven and a half. You learned that by looking at people all your life. If you see nine heads, you think that body has grown more than anyone's.

**And why is it wide?** Do the calculation with a cube. If its side is twice as long, it weighs eight times more, but the base is only four times bigger. A big being needs thicker legs to hold its weight. That is why an elephant does not have the legs of a gazelle.

## The giant: grow and change

1. Open [sizes-start.blend](/assets/blender/files/sizes-start.blend). In the `Giant` collection there are two equal figures.
2. Choose `Giant`. Press `S` and type `2.6`. It is already more than four meters tall, but it is the same person.
3. Go in with `Tab` and clear the selection with `Alt + A`.
4. Put the cursor on the head and press `L`. It chooses the whole piece.
5. Make it smaller with `S` and `0.7`. Lower it with `G`, `Z`, `-0.16`.
6. Clear the selection. With `L`, choose both hands and both feet.
7. Press `.` and choose **Individual Origins**. Make them bigger with `S` and `1.35`.

![First it grows, then it changes](../../assets/blender/clips/c49-giant.mp4)

**What does L do?** It chooses everything that is joined to the face under the cursor. The figure is made of loose pieces, and that is why you can take them one by one.

**Why Individual Origins?** Without it, the four pieces would grow from the middle point of all of them, and the hands would move away from the arms.

**And in the finished model?** It is the man of chapter 43 with other measures: nine heads tall, more muscle and more weight. The clothes fitted themselves with the same method. Then it was bent forward a little, because someone that tall spends their life looking down.

## The tiny being: it is not a child

1. Show the `Tiny` collection and choose the figure. Make it smaller with `S` and `0.2`. It is as tall as a long ruler.
2. Get closer. Next to it there is a real mushroom, seventeen centimeters tall.
3. Go in with `Tab`, choose the head with `L` and make it bigger with `S` and `1.9`. Raise it with `G`, `Z`, `0.016`.
4. Choose the chest and the hips. Make them narrower with `S`, `X`, `0.8`.
5. Choose the feet and make them bigger with **Individual Origins** and `1.4`.

![Big head, narrow body, big feet](../../assets/blender/clips/c49-tiny.mp4)

**How do you keep it from looking like a child?** A child has a big head, round cheeks and a small nose. Change one of those things. This one has a beard, wrinkles and the pose of an adult, so nobody doubts.

**What does it wear?** What it would find. A hat that is half the shell of an acorn and a green cape. Everybody knows an acorn, and that is why it tells the measure better than any number.

![An acorn, three mushrooms and a stump](../../assets/blender/sizes-tiny.jpg)

## A centimeter is a centimeter

Here is the most common mistake. When you make a body bigger, the threads of its clothes, the stains and the pores grow too. Look at what happens with two walls.

1. Show the `Bricks` collection. There are two cubes with the same brick material.
2. Press `Z` and choose **Material Preview**.
3. Choose `Big`, press `S` and type `2.6`. The bricks grow with it. It looks like the small cube seen from close up.
4. Press `Ctrl + A` and choose **Scale**. The bricks go back to their measure and now there are many more.

![The wall really grows when you apply the scale](../../assets/blender/clips/c49-apply.mp4)

**What has changed?** The cube measures the same before and after. What changes is the ruler. If you do not apply the scale, the object carries its own ruler, stretched with it. When you apply it, it measures in meters again.

**And if the material uses an image with UVs?** Then it is not enough. Open the **UV Editor**, choose everything and make the UVs bigger by the same number, `2.6`. The image repeats more times and each thread gets its measure back.

**What do you add to the giant?** Things you know and that have not grown. The leaves on its shoulders measure ten centimeters, like those of any plant. On the giant they look tiny.

## Where you put the camera

1. Show the `Camera` collection and press `0` on the number pad to look through the camera.
2. With the camera chosen, lower it with `G`, `Z`, `-2.3`. It is now thirty centimeters above the ground.
3. Bring it closer with `G`, `Y`, `6.2`.
4. Tilt it upwards with `R`, `X`, `17`.
5. In **Object Data Properties**, change **Focal Length** from `52` to `24`.

![The same scene, from below and with another lens](../../assets/blender/clips/c49-camera.mp4)

**Why from below?** That is where your eyes are when something is much taller than you. The legs are close and the head is far, and that stretches it.

**And for the tiny being?** The opposite of what you would think: lower the camera to its height. From above it is a doll on the ground. From its height, the mushrooms are trees.

## With shaders: size in the numbers

| What you want | What Blender saves | What the shader does |
| --- | --- | --- |
| Detail of real measure | Nothing: it uses the position | Works in meters |
| Move according to size | Who each piece belongs to | Divides the speed by the root of the height |
| Dissolve all three | Who each piece belongs to | Raises a border with noise in centimeters |
| Light through the skin | Who each piece belongs to | Lets more through the smaller it is |

**Why the root?** Hang a key from a short thread and from a thread four times longer. The long one does not take four times longer to go and come back. It takes twice as long, which is the root of four. Legs and arms that swing follow the same rule.

**How much slower is the giant?** It is about thirteen times taller than the tiny being. The root of thirteen is three point six. For each time the giant sways, the small one does it almost four.

**Why does the detail fade from far away?** A thread of six millimeters can be smaller than a pixel. If you draw it, the screen fills with dots that shake. The shader measures how much a pixel covers and removes what does not fit.

**Why is the grain in centimeters?** If the noise grew with the body, all three would break in the same way, and you would be back to the problem of the beginning. With a fixed grain, the small one disappears in a few pieces. The giant, in thousands.

**Why does the small one let more light through?** Put your hand in front of a lamp: the fingers look red and the palm does not. Thickness matters. An ear of five millimeters lights up completely.

Export it as `sizes.glb` and create `Sizes.cs`:

```csharp title="Sizes.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace BlenderShaders;

public struct SizeSettings
{
    public float Turn;      // ui: 0..1 default 0.08
    public float Detail;    // ui: 0..1 default 1
    public float Move;      // ui: 0..1 default 0.3
    public float Rhythm;    // ui: 0..1 default 1
    public float Moss;      // ui: 0..1 default 0.4
    public float Dissolve;  // ui: 0..1 default 0
    public float Grain;     // ui: 0..1 default 0.5
    public float Edge;      // ui: 0..1 default 0.4
    public vec4 EdgeColor;  // ui: color default 1,0.45,0.12
}

public class Sizes : Scene
{
    [uniform, layout(0, 1)]
    protected SizeSettings Settings;

    protected const float Meter = 0.40816f;
    protected const float Bottom = -0.93571f;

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

    // 1. How tall each one is, in meters, and at what height its feet are.
    protected static float Height(float who)
    {
        return Is(who, 0f) * 4.64f + Is(who, 1f) * 1.43f + Is(who, 2f) * 0.344f;
    }

    // 2. Is it part of a body? The grass, the stump and the mushrooms do not move or dissolve.
    protected static float IsBody(float kind, float who)
    {
        float clothes = step(kind, 13.5f) + Is(kind, 15f) + Is(kind, 17f);
        return clothes + Is(kind, 16f) * Is(who, 0f);
    }

    // 3. A patch of a size in meters. If it is smaller than a pixel, it fades out.
    protected static float Feature(vec3 place, float measure, float pixel)
    {
        float shown = 1f - smoothstep(0.3f, 0.9f, pixel / measure);
        return (Patches(place / measure) - 0.5f) * shown;
    }

    // 4. Threads that cross, each one of the measure you say.
    protected static float Weave(vec3 place, float measure, float pixel)
    {
        float shown = 1f - smoothstep(0.25f, 0.6f, pixel / measure);
        float a = sin(place.Y / measure * 6.2832f);
        float b = sin((place.X + place.Z * 0.8f) / measure * 6.2832f);
        return a * b * shown;
    }

    // The eye: n is already turned to where the face looks.
    protected static vec3 PaintEye(vec3 n, vec3 iris)
    {
        float r = sqrt(n.X * n.X + n.Y * n.Y) / 0.5f;
        vec3 center = iris * ((1.5f - 0.9f * smoothstep(0.5f, 1f, r)) * smoothstep(0.34f, 0.42f, r));
        float outside = max(smoothstep(0.92f, 1.06f, r), step(n.Z, 0f));
        return mix(center, new vec3(0.66f, 0.62f, 0.58f), outside);
    }

    [ShaderStage(Stage.Vertex)]
    public MeshPixel Vertex(MeshVertex vertex)
    {
        float number = vertex.Uv1.X + 0.001f;
        float who = floor(number / 20f);
        float kind = floor(number - who * 20f);
        float height_ = Height(who);
        float body = IsBody(kind, who);
        vec3 place = vertex.Position;
        float heightHere = (place.Y - Bottom) / Meter - Is(who, 2f) * 0.34f;

        // 5. Big things move slowly. The time of one sway grows with the root of the size.
        float bySize = 3.4f / sqrt(height_ + 0.001f);
        float speed = mix(2.6f, bySize, Settings.Rhythm);
        float sway = sin(Data.Time * speed + who * 2f);
        float bent = heightHere / (height_ + 0.001f);
        place.X = place.X + sway * 0.085f * Settings.Move * bent * heightHere * Meter * body;
        place.Y = place.Y + sin(Data.Time * speed * 2f) * 0.007f * Settings.Move * heightHere * Meter * body;
        float grass = Is(kind, 16f) * (1f - body);
        place.X = place.X + sin(Data.Time * 2.4f + place.X * 6f) * 0.25f * heightHere * heightHere * Meter * grass;

        vec4 world = Data.World * new vec4(place, 1f);
        MeshPixel pixel;
        pixel.Screen = Data.ViewProjection * world;
        pixel.Point = Three(Data.World * new vec4(vertex.Position, 1f));
        pixel.Normal = Three(Data.World * new vec4(vertex.Normal, 0f));
        pixel.Uv = new vec2(vertex.Uv.X, 1f - vertex.Uv.Y);
        pixel.Color = vertex.Color;
        pixel.Sides = new vec2(vertex.Uv1.X, 1f - vertex.Uv1.Y);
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
        float number = pixel.Sides.X + 0.001f;
        float who = floor(number / 20f);
        float kind = floor(number - who * 20f);
        float other = pixel.Sides.Y;
        float height_ = Height(who);
        float body = IsBody(kind, who);
        float isHead = Is(kind, 0f);
        float isEye = Is(kind, 1f);
        float isHair = Is(kind, 2f);
        float isSkin = max(isHead, Is(kind, 3f));
        float isLeaf = Is(kind, 16f);
        vec2 uv = pixel.Uv;
        vec3 meters = P / Meter;
        float heightHere = (P.Y - Bottom) / Meter - Is(who, 2f) * 0.34f;
        vec3 n = normalize(pixel.Normal);

        // 6. Dissolving in meters. The grain measures the same in all three, so the giant needs many more.
        float grain_ = 0.012f + 0.16f * Settings.Grain * Settings.Grain;
        float noise_ = Patches(meters / grain_) * 0.7f + Patches(meters * 2.7f / grain_) * 0.3f;
        float border = Settings.Dissolve * (height_ * 1.06f + grain_ * 2.6f) - grain_ * 1.3f;
        float missing = heightHere + (noise_ - 0.5f) * grain_ * 2.6f - border;
        float lock_ = Patches(new vec3(uv.X * 22f, other * 57f, uv.Y * 1.5f));
        float side = abs(uv.X - 0.5f) * 2f;
        float ends = max(smoothstep(0.35f, 1.05f, side), smoothstep(0.45f, 1.05f, uv.Y));
        if ((body > 0.5f && missing < 0f) || (isHair > 0.5f && lock_ < ends - 0.02f))
        {
            discard();
        }

        n = n * mix(-1f, 1f, step(0f, dot(n, eye)));

        // 7. The measure of the detail. At 1, a centimeter is a centimeter. At 0, the detail grows with the body.
        float stretch = mix(height_ / 1.5f, 1f, max(Settings.Detail, 1f - body));
        vec3 place = meters / stretch;
        float dotSize = length(dFdx(meters)) / stretch;
        float large_ = Feature(place, 0.16f, dotSize) + Feature(place + new vec3(5f, 2f, 1f), 0.065f, dotSize) * 0.7f;
        float small_ = Feature(place, 0.02f, dotSize) + Feature(place, 0.0075f, dotSize) * 0.8f;
        float threads_ = Weave(place, 0.006f, dotSize);

        // 8. The skin, with more stains and furrows in the giant: it has been in the sun for centuries.
        float old = Is(who, 0f);
        vec3 skin = new vec3(0.56f, 0.3f, 0.2f) * Is(who, 1f) + new vec3(0.33f, 0.2f, 0.14f) * old + new vec3(0.6f, 0.3f, 0.17f) * Is(who, 2f);
        vec3 blush = new vec3(skin.X * 1.02f, skin.Y * 0.55f, skin.Z * 0.55f);
        skin = mix(skin, blush, Saturate(pixel.Color.X * 0.6f + pixel.Color.W * 0.8f) * isHead);
        skin = skin * (1f + large_ * (0.2f + 0.5f * old) + small_ * (0.25f + 0.6f * old));

        // 9. The clothes: one color for each piece and the same thread for everyone.
        vec3 linen = new vec3(0.5f, 0.45f, 0.36f);
        vec3 skirt = new vec3(0.06f, 0.16f, 0.2f);
        vec3 leather = new vec3(0.12f, 0.055f, 0.025f);
        vec3 corduroy = mix(new vec3(0.1f, 0.085f, 0.07f), new vec3(0.17f, 0.1f, 0.05f), Is(who, 2f));
        vec3 waistcoat = mix(new vec3(0.16f, 0.1f, 0.055f), new vec3(0.32f, 0.09f, 0.04f), Is(who, 2f));
        vec3 cape = new vec3(0.12f, 0.22f, 0.05f);
        vec3 ribbon = new vec3(0.36f, 0.05f, 0.05f);
        vec3 clothes = linen * Is(kind, 5f) + skirt * Is(kind, 6f) + ribbon * Is(kind, 7f) + corduroy * Is(kind, 8f) + waistcoat * Is(kind, 9f);
        clothes = clothes + cape * Is(kind, 10f) + new vec3(0.16f, 0.15f, 0.14f) * (Is(kind, 11f) + Is(kind, 4f)) + leather * Is(kind, 12f) + new vec3(0.7f, 0.45f, 0.16f) * Is(kind, 13f);
        clothes = clothes + new vec3(0.34f, 0.24f, 0.12f) * Is(kind, 15f);
        clothes = clothes * (1f + 0.3f * threads_ + large_ * (0.28f + 0.62f * old) + small_ * 0.7f);

        // 10. What is around: leaf, acorn, stump, mushrooms and ground.
        vec3 leaf = mix(new vec3(0.07f, 0.13f, 0.02f), new vec3(0.2f, 0.28f, 0.06f), other) * (0.5f + 0.6f * uv.Y);
        float scale_ = sin(uv.X * 150f + step(0.5f, fract(uv.Y * 7f)) * 3.1416f) * sin(uv.Y * 44f);
        vec3 acorn = new vec3(0.24f, 0.13f, 0.055f) * (0.9f + 0.4f * scale_ + small_);
        float rings = sin(uv.X * 62f + large_ * 5f) * 0.5f + 0.5f;
        float isTop = step(0.985f, uv.Y);
        vec3 bark = new vec3(0.13f, 0.085f, 0.055f) * (0.8f + 1.6f * Feature(new vec3(meters.X, meters.Y * 0.15f, meters.Z), 0.018f, dotSize) + large_);
        vec3 stump = mix(bark, new vec3(0.42f, 0.29f, 0.16f) * (0.7f + 0.35f * rings), isTop);
        float spot = smoothstep(0.62f, 0.68f, Patches(meters * 62f)) * step(0.5f, uv.X);
        vec3 mushroom = mix(new vec3(0.62f, 0.55f, 0.43f), new vec3(0.5f, 0.05f, 0.025f), step(0.5f, uv.X) * step(0.81f, uv.Y));
        mushroom = mix(mushroom, new vec3(0.75f, 0.7f, 0.6f), spot * step(0.81f, uv.Y));
        float meadow = Patches(meters * 3f) * 0.6f + Patches(meters * 17f) * 0.4f;
        vec3 ground = mix(new vec3(0.09f, 0.13f, 0.035f), new vec3(0.19f, 0.15f, 0.075f), smoothstep(0.4f, 0.65f, meadow)) * (0.8f + 0.8f * small_ + 0.3f * meadow);

        vec3 hair = (new vec3(0.25f, 0.22f, 0.19f) * old + new vec3(0.16f, 0.06f, 0.02f) * Is(who, 1f) + new vec3(0.45f, 0.4f, 0.33f) * Is(who, 2f)) * (0.6f + 0.8f * lock_);
        vec3 color = mix(clothes, skin, isSkin) + hair * isHair + leaf * isLeaf + acorn * Is(kind, 17f) + stump * Is(kind, 18f) + mushroom * Is(kind, 19f) + ground * Is(kind, 14f);

        // 11. Moss grows where water stays: on what looks up and hardly moves.
        float damp = smoothstep(0.25f, 0.85f, n.Y + large_ * 0.9f) * smoothstep(0f, 0.25f, Settings.Moss + large_ * 0.4f);
        float where_ = (old * body * (1f - isEye) * (1f - isHair) * (1f - isLeaf) * (1f - isHead) + Is(kind, 18f) * (1f - isTop)) * Settings.Moss * 2f;
        float moss = Saturate(damp * where_);
        color = mix(color, new vec3(0.1f, 0.15f, 0.03f) * (0.8f + 1.5f * small_ + large_), moss);

        float turn_ = Is(who, 0f) * 0.14f - Is(who, 1f) * 0.244f - Is(who, 2f) * 0.07f;
        vec3 looks = new vec3(n.X * cos(turn_) - n.Z * sin(turn_), n.Y, n.X * sin(turn_) + n.Z * cos(turn_));
        vec3 iris = new vec3(0.1f, 0.16f, 0.12f) * old + new vec3(0.1f, 0.05f, 0.02f) * Is(who, 1f) + new vec3(0.05f, 0.16f, 0.24f) * Is(who, 2f);
        color = mix(color, PaintEye(looks, iris), isEye);

        // 12. The light. A body of thirty centimeters lets much more through than one of four meters.
        float hasDirection = max(isHair, isLeaf);
        float open = mix(pixel.Color.Y, pixel.Color.W, hasDirection);
        float lets = Saturate(0.17f / (height_ + 0.02f)) * isSkin + 0.35f * isLeaf;
        float straight = dot(n, light);
        float light_ = Saturate((straight + 0.15f) / 1.15f);
        float red = Saturate((straight + 0.15f + lets) / (1.15f + lets));
        float shade = 0.18f + 0.82f * open;
        vec3 direct = new vec3(1.25f * mix(light_, red, isSkin + isLeaf), 1.2f * light_, 1.1f * light_) * shade;
        vec3 ambient = new vec3(0.25f, 0.29f, 0.36f) * ((0.6f + 0.4f * n.Y) * open);
        vec3 halfway = normalize(light + eye);
        float shine = pow(Saturate(dot(n, halfway)), 30f) * (0.06f * isSkin + 0.2f * Is(kind, 12f) + 0.3f * Is(kind, 19f)) + pow(Saturate(dot(n, halfway)), 300f) * 1.5f * isEye;
        vec3 strand = normalize(Three(pixel.Color) * 2f - new vec3(1f, 1f, 1.001f));
        float cross_ = dot(strand, halfway);
        float band = pow(sqrt(max(1f - cross_ * cross_, 0f)), 40f) * isHair * shade;
        vec3 result = color * (direct + ambient) + (color * 1.4f + new vec3(0.04f, 0.04f, 0.04f)) * band + new vec3(shine, shine, shine) * shade;

        // 13. The edge that burns. It also measures the same in all three.
        float wide = 0.004f + 0.05f * Settings.Edge;
        float burning = (1f - smoothstep(0f, wide, missing)) * body * step(0.001f, Settings.Dissolve);
        result = result * (1f - 0.8f * burning) + Three(Settings.EdgeColor) * (burning * burning * 3.2f);
        result = result * 1.35f / (result * 0.55f + new vec3(1f, 1f, 1f));
        return new vec4(pow(result, new vec3(0.4545f, 0.4545f, 0.4545f)), 1f);
    }
}
```

**Where do you see the size in the code?** In `Height`, the function that tells the meters of each one. The movement, the border and the light use it. The detail does not need it: it already works in meters.

**What does stretch do?** With **Detail** at `1` it is one and changes nothing. With `0`, it divides the meters by the size. It is the same as scaling without applying.

![The same giant: detail that grows with it and detail of real measure](../../assets/blender/sizes-detail.jpg)

### Look at it

1. Choose **Sizes** and drag `sizes.glb`.
2. Get close to the chest of the giant. Lower **Detail** to `0` and raise it to `1`. In which one does it look bigger?
3. Move away. Raise **Move** to `1` and compare all three.
4. Lower **Rhythm** to `0`. Now they all go the same. What has the giant lost?
5. Raise **Moss** to `1`. Where does it grow and where does it not?
6. Move **Dissolve** slowly from `0` to `1`.
7. Leave it in the middle and change **Grain** and **Edge**.

![Detail, rhythm, moss and dissolve](../../assets/blender/en/see-sizes.mp4)

![Fine grain and coarse grain](../../assets/blender/sizes-grain.jpg)

## Common mistakes

| What you see | Why | How to fix it |
| --- | --- | --- |
| The giant looks like a person close up | You only changed the scale | Smaller head, bigger hands and feet |
| It looks like a toy | The threads and the stains are huge | `Ctrl + A` ▸ **Scale**, or make the UVs bigger |
| The hands move away when you scale them | They grow from a shared center | Press `.` and choose **Individual Origins** |
| The small one looks like a child | It has all the features of a child | Change the face, the pose or the clothes |
| The giant looks light | It moves as fast as the others | Divide by the root of the height |
| The cloth shakes from far away | The thread is smaller than a pixel | Fade it with distance |

## Challenges

1. Make a giant of twenty meters. What do you put on it so that people notice: trees, nests, a house?
2. Dress the tiny being with three things from your desk.
3. Give the girl the rhythm of the giant. What seems to be happening to her?
4. Make the border go down from the head instead of up.
5. Add **Haze**: the high parts of the giant get closer to the color of the sky.

## Files

- [sizes-start.blend](/assets/blender/files/sizes-start.blend): the figures, the walls and the camera.
- [sizes.blend](/assets/blender/files/sizes.blend): the three finished characters.
- [sizes.glb](/assets/blender/files/sizes.glb): for the viewer.

## Explain it yourself

Find a scene with a giant in a film or a game. Say which of the five things it uses. Then explain why a detail that does not grow makes a body look bigger.
