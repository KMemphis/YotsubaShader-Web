---
title: Wings, horns and hooves
summary: An open wing made feather by feather, antlers with branches, a horn that curls and two kinds of hoof. Then the wing beats and the horn grows.
order: 48
part: Characters and creatures
---

**The problem:** you give a horse wings and they look like two fans stuck to its back. You give a deer antlers and they look like two sticks. The pieces are well made, but nobody believes they come out of that body.

A wing, a horn and a hoof are not decorations. Each one has a bone or a root, a way of growing and a job. If you know those three things, the shape comes almost by itself.

![A horse with wings, a deer and a ram horn](../../assets/blender/wings-all.jpg)

## Three questions for each piece

| Question | Wing | Horn | Antler | Hoof |
| --- | --- | --- | --- | --- |
| Where does it come from? | The shoulder | The bone of the forehead | The bone of the forehead | The tip of the toe |
| How does it grow? | Feather by feather | From the base, all its life | From the tips, every year | Downwards, without stopping |
| What is it for? | Pushing the air | Hitting and protecting | Fighting and showing off | Holding the weight |

**What is the difference between a horn and an antler?** The horn of a ram never falls off. That is why it keeps a ring for each season. The antler of a deer falls off and comes out again every year, and that is why it has branches and not rings.

**Where do you put a wing on a horse?** Behind the shoulder, where the back is strongest. If you put it in the middle, the weight of the neck would make it fall forward. Nobody will do that calculation, but people do notice that something is wrong.

## The wing is an arm

In chapter 45 you saw that a wing has the same bones as your arm. Now you are going to open them.

1. Open [wings-start.blend](/assets/blender/files/wings-start.blend) and choose `Arm`. It is four points: shoulder, elbow, wrist and tip of the hand.
2. Go in with `Tab` and press `1` to choose points.
3. Choose the tip, press `G` and take it outwards and upwards.
4. Do the same with the wrist.
5. Raise the elbow a bit less. You should get a curve in the shape of an S.

![The closed arm opens](../../assets/blender/clips/c48-arm.mp4)

**Why does it not end up straight?** A fully stretched arm cannot push. The elbow stays bent backwards and the wrist forwards. That S is the first thing people recognize in a wing.

**How long does it have to be?** To really fly, a horse would need wings of more than ten meters. They would not fit in any scene. Aim for wings that look capable: each open wing measures, at least, the same as the body.

## A fan of feathers

The long feathers are not parallel. Each one turns a bit more than the one before and is a bit shorter.

1. Choose `Feather`, in the `Feathers` collection. It is a single feather of sixty centimeters.
2. Add the **Array** modifier. Set **Count** to `11`.
3. In **Offset Method**, choose **Offset** and set **Translation X** to `0.07`.
4. Set **Rotation Z** to `-7`. The feathers open.
5. Set the three **Scale** boxes to `0.97`. Each feather is a bit shorter.

![One feather, eleven feathers, a fan](../../assets/blender/clips/c48-fan.mp4)

**How far apart do they have to be?** Less than the width of a feather. Here it is seven centimeters apart for twelve of width. That way each one covers part of the next and the air does not get through.

**Why do the ones at the tip spread out?** On the hand, the feathers come out in very different directions and leave gaps between them. The ones on the forearm are almost parallel and form a wall. The first ones push and the second ones hold.

## Three rows, from long to short

With a single row you see the bare arm. On top go shorter feathers that cover the start of the long ones.

1. Choose `Flight` and copy it with `Shift + D` and `Enter`.
2. Make it shorter with `S`, `Y`, `0.66`. Raise it with `G`, `Z`, `0.012`.
3. Repeat: another copy, `0.7` of the length and one centimeter higher.
4. In the **Array** of the last one, set **Count** to `18` and **Translation X** to `0.042`. The small feathers are closer together.
5. To make it fill the same fan, lower **Rotation Z** to `-4.3` and raise **Scale** to `0.98`.

![Each row covers the start of the one before](../../assets/blender/clips/c48-rows.mp4)

**Why eighteen and less turn?** The whole fan has to turn almost the same. Between eleven feathers there are ten turns of seven degrees: seventy in total. Between eighteen there are seventeen turns, and with four point three degrees you get seventy-three.

**How do they get to the arm?** Make a fan for each bone. Put the origin of each one on the joint and turn it until the first feather follows the bone. In the finished model there are thirty long feathers per wing and four short rows, above and below.

**And the bone?** On top it has small feathers spread like those of the owl in chapter 46. Between the shoulder and the wrist there is a tight skin. It has feathers too, and it closes the gap at the elbow.

## The antler: branches that come out of a branch

Here the method of the guardian works: a line of points with skin around it.

1. Choose `Antler`. Add **Skin** and **Subdivision Surface**.
2. Go in with `Tab`, press `A` and make everything thinner with `Ctrl + A` and `0.075`.
3. Choose the first point after the base. Press `E` twice to pull a tine forward.
4. Make the end thinner with `Ctrl + A` and `0.22`.
5. Pull another tine halfway up.
6. At the top, pull two tines from the same place. That is the crown.

![Each tine is born from the big branch](../../assets/blender/clips/c48-antler.mp4)

**Which way do the tines go?** They come out forward and then go up. The big branch does the opposite: it goes back and returns. Between the two curves there is room for the head of another deer, which is what they are for.

**How do you put both?** Make only one and use **Mirror**. Then move one tine a little on one side. No real antler is the same as the other.

## The horn that curls

A ram horn is a single rule repeated: each piece turns a bit and is a bit smaller than the one before.

1. Add a `mesh cylinder` with `14` **Vertices**, `0.05` of **Radius** and `0.04` of **Depth**. It is the first ring.
2. Add **Array** and change **Shape** to **Transform**.
3. Set **Count** to `34` and **Translation Z** to `0.036`. You get a column.
4. Set **Rotation X** to `14`. The column closes into a circle.
5. Set **Scale** to `0.965` in the three boxes. The circle turns into a spiral.
6. Set **Translation X** to `0.006`. The tip moves away to one side.

![A ring, a column, a circle, a spiral](../../assets/blender/clips/c48-spiral.mp4)

**Why Transform and not Line?** **Line** places the copies on a straight line. **Transform** places each copy starting from the one before, already turned and already small. That is why the changes add up.

**How do you get another horn?** Change a single number. With `3` degrees of turn you get a goat horn. With `0` and a bit of **Rotation Z**, a straight one.

**And where the rings meet?** In this shape you can see the rings, and that is what you want. If you are after a smooth one, apply the modifier and join everything with **Remesh**.

## Two kinds of hoof

1. Add a `mesh cylinder` with `24` **Vertices**, `0.055` of **Radius** and `0.08` of **Depth**.
2. Go in with `Tab`, press `3` and choose the top face.
3. Make it smaller with `S` and `0.76`. Take it back with `G`, `Y`, `0.02`.
4. Tilt it with `R`, `X`, `-18`. The hoof is high at the front and low at the back.
5. Look from below and choose the face of the sole. Press `I` and type `0.01`.
6. Raise it one centimeter with `G`, `Z`, `0.01`. The edge touches the ground and the center does not.

![From a cylinder to a hoof](../../assets/blender/clips/c48-hoof.mp4)

**And the one of the deer?** It walks on two toes, not on one. They are two narrow hooves with a gap between them. Higher up, at the back, there are two more small toes that hardly touch the ground.

**Why does the tilt matter?** The hoof follows the same line as the bone above. If you make it vertical, the leg looks as if it stood on a can.

## With shaders: moving the wing without bones

| What you want | What Blender saves | What the shader does |
| --- | --- | --- |
| Beat the wing | How far each feather is from the shoulder | Turns each point around the shoulder |
| See the sun through it | The side of each feather | Adds light on the side in shade |
| Make the antler grow | The distance to the head and the thickness | Shrinks what has not arrived yet |
| Rings of the horn | The distance to the base | A `sin` along it |

**How does a whole side turn?** You choose an axis that goes from the tail to the head and passes through the shoulder. Each point makes a small turn around that axis. The left wing turns one way and the right one the opposite way.

**Why do the feathers not all turn at once?** Move your arm fast with a sheet of paper in your hand. The sheet arrives later than the hand. The same happens in the wing, so you subtract the distance from the time: what is far away is late.

**Why do you see light through a feather?** It is very thin. When the sun is behind, part of the light crosses it and comes out tinted. The shaft is thicker and stays dark.

**How does an antler grow?** Each point knows how far it is from the head. The control moves forward, and what is beyond it shrinks towards the center of its branch. The tips are the last to appear.

**Does this replace bones?** No. It works for a beat that repeats. For the horse to decide when to bend its elbow you need bones, and that comes in chapter 51.

Export it as `wings.glb` and create `Wings.cs`:

```csharp title="Wings.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace BlenderShaders;

public struct WingSettings
{
    public float Turn;         // ui: 0..1 default 0.1
    public float Raise;        // ui: 0..1 default 1
    public float Flap;         // ui: 0..1 default 0.25
    public float Glow;         // ui: 0..1 default 0.5
    public float Gleam;        // ui: 0..1 default 0.25
    public float Grow;         // ui: 0..1 default 1
    public float Rings;        // ui: 0..1 default 0.6
    public float Polish;       // ui: 0..1 default 0.4
    public vec4 CoatColor;     // ui: color default 0.55,0.5,0.43
    public vec4 FeatherColor;  // ui: color default 0.62,0.56,0.47
    public vec4 HornColor;     // ui: color default 0.3,0.21,0.125
}

public class Wings : Scene
{
    [uniform, layout(0, 1)]
    protected WingSettings Settings;

    protected const float Meter = 0.44444f;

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

    // 1. Turns a vector around an axis, by the radians you tell it.
    protected static vec3 Rotate(vec3 v, vec3 axis, float angle)
    {
        float c = cos(angle);
        float s = sin(angle);
        return v * c + cross(axis, v) * s + axis * (dot(axis, v) * (1f - c));
    }

    // 2. How much the wing goes up or down. The tip arrives late, because the air slows it down.
    protected float WingAngle(float far_)
    {
        float delay = Data.Time * 3.2f - far_ * 1.3f;
        float beat = sin(delay) * 0.55f - 0.25f;
        float lower = (1f - Settings.Raise) * (0.75f + 0.6f * far_);
        return beat * Settings.Flap * (0.45f + 0.75f * far_) - lower;
    }

    // 3. The strands of chapter 44: the average of several points in the direction of the hair.
    protected static float Strands(vec3 meters, vec3 strand)
    {
        float total = 0f;
        for (int i = 0; i < 9; i++)
        {
            float step_ = (i - 4f) * 0.0045f;
            total = total + Patches((meters + strand * step_) * 210f);
        }
        return Saturate((total / 9f - 0.5f) * 2.4f + 0.5f);
    }

    // 4. The color of a very thin film: it depends on how much you look at it from the side.
    protected static vec3 ThinFilm(float path_)
    {
        vec3 phase = new vec3(0f, 0.33f, 0.67f) + new vec3(path_, path_, path_);
        return new vec3(0.5f + 0.5f * cos(phase.X * 6.2832f), 0.5f + 0.5f * cos(phase.Y * 6.2832f), 0.5f + 0.5f * cos(phase.Z * 6.2832f));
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
        float other = 1f - vertex.Uv1.Y;
        float kind = floor(number);
        float far_ = Saturate((number - kind) / 0.9f);
        float isWing = Is(kind, 3f) + Is(kind, 4f) + Is(kind, 5f);
        float isHorn = Is(kind, 6f);
        vec2 uv = new vec2(vertex.Uv.X, 1f - vertex.Uv.Y);
        vec3 place = vertex.Position;
        vec3 normal = vertex.Normal;

        // 5. Left or right wing? The side of the back where the vertex is tells you.
        vec3 back_ = new vec3(-0.9885f, 0.0448f, -0.1953f) * Meter;
        vec3 front = new vec3(0.8090f, 0.0000f, 0.5878f);
        vec3 sideways = new vec3(0.5878f, 0.0000f, -0.8090f);
        float side = mix(-1f, 1f, step(0f, dot(place - back_, sideways)));
        vec3 shoulder = back_ + sideways * (side * 0.1f * Meter);

        // 6. The wing turns around the shoulder. The feather bends a bit more at its tip.
        float angle = WingAngle(far_) + Settings.Flap * 0.16f * cos(Data.Time * 3.2f - far_ * 1.3f) * uv.Y * uv.Y;
        vec3 rotated = shoulder + Rotate(place - shoulder, front, angle * side);
        place = mix(place, rotated, isWing);
        normal = mix(normal, Rotate(normal, front, angle * side), isWing);

        // 7. The horn grows: where it has not arrived yet, the piece shrinks to its center.
        float grow = smoothstep(far_, far_ + 0.16f, Settings.Grow * 1.18f);
        float thickness = uv.X * mix(0.0345f * 0.7f, 0.092f, step(0.5f, other));
        place = place - vertex.Normal * (thickness * (1f - grow) * Meter * isHorn);

        vec4 world = Data.World * new vec4(place, 1f);
        MeshPixel pixel;
        pixel.Screen = Data.ViewProjection * world;
        pixel.Point = Three(world);
        pixel.Normal = Three(Data.World * new vec4(normal, 0f));
        pixel.Uv = uv;
        pixel.Color = vertex.Color;
        pixel.Sides = new vec2(number, other);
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
        float far_ = Saturate((pixel.Sides.X - kind) / 0.9f);
        float other = pixel.Sides.Y;
        vec2 uv = pixel.Uv;
        float open = pixel.Color.W;
        float isHorse = Is(kind, 0f);
        float isDeer = Is(kind, 9f);
        float isHair = Is(kind, 2f);
        float isFlight = Is(kind, 3f);
        float isFeather = isFlight + Is(kind, 4f);
        float isHorn = Is(kind, 6f);
        float isHoof = Is(kind, 7f);
        vec3 meters = P / Meter;
        vec3 n = normalize(pixel.Normal);
        vec3 read_ = Three(pixel.Color) * 2f - new vec3(1f, 1f, 1.001f);
        vec3 strand = normalize(read_);

        float grow = smoothstep(far_, far_ + 0.16f, Settings.Grow * 1.18f);
        float lock_ = Patches(new vec3(uv.X * 11f, other * 57f, uv.Y * 1.5f));
        float side = abs(uv.X - 0.5f) * 2f;
        float tip = max(smoothstep(0.55f, 1.05f, side), smoothstep(0.55f, 1.05f, uv.Y));
        float cut = smoothstep(0.7f, 1.1f, side) * step(0.4f, uv.Y) * Patches(new vec3(uv.Y * 12f, other * 91f, 1f));
        if ((isHair > 0.5f && lock_ < tip - 0.02f) || (isHorn > 0.5f && grow < 0.05f) || (isFlight > 0.5f && cut > 0.55f))
        {
            discard();
        }

        float facing = mix(-1f, 1f, step(0f, dot(n, eye)));
        n = mix(n, n * facing, max(isHair, isFeather));

        // 8. The fur of both animals. The deer uses the same method with another color.
        float strands = Strands(meters, strand);
        vec3 coat = Three(Settings.CoatColor);
        vec3 brown = new vec3(0.3f, 0.145f, 0.06f);
        vec3 fur = (coat * isHorse + brown * isDeer) * (0.72f + 0.5f * strands);
        float dark = Saturate(uv.X * 2f - 1f) * (isHorse + isDeer);
        float pale = Saturate(1f - uv.X * 2f) * (isHorse + isDeer);
        fur = mix(fur, new vec3(0.05f, 0.04f, 0.035f) * (0.7f + 0.6f * strands), dark);
        fur = mix(fur, new vec3(0.62f, 0.54f, 0.42f) * (0.75f + 0.45f * strands), pale);
        vec3 mane = mix(coat * 0.75f + new vec3(0.1f, 0.09f, 0.08f), new vec3(0.62f, 0.55f, 0.45f), step(0.75f, far_)) * ((0.5f + 0.6f * uv.Y) * (0.7f + 0.6f * lock_));

        // 9. The feather: shaft, barbs, a darker edge and black tips at the end of the wing.
        float barbs = sin((uv.Y * 60f - side * 11f) + other * 6f) * 0.5f + 0.5f;
        float shaft = smoothstep(0.08f, 0.03f, side) * smoothstep(1f, 0.7f, uv.Y);
        vec3 tone = Three(Settings.FeatherColor) * (0.72f + 0.3f * other);
        vec3 black_ = tone * 0.025f;
        float ending = smoothstep(0.55f, 0.9f, far_) * smoothstep(0.35f, 0.75f, uv.Y) * isFlight;
        vec3 feather = mix(tone, black_, ending) * (0.8f + 0.24f * barbs);
        feather = feather * (0.55f + 0.5f * uv.Y) + tone * (shaft * 0.35f);
        feather = mix(feather, tone * 0.6f, Is(kind, 5f));

        // 10. The horn and the antler. Rings in the one that grows all its life; grooves along the one that falls off every year.
        float isRam = isHorn * step(0.5f, other);
        float ring = sin(far_ * 150f) * 0.5f + 0.5f;
        float fiber = Patches(new vec3(meters.X * 120f, meters.Y * 22f, meters.Z * 120f));
        vec3 horn = Three(Settings.HornColor) * (0.6f + 0.75f * fiber);
        horn = horn * mix(1f, 0.35f + 0.8f * ring, isRam * Settings.Rings);
        horn = mix(horn, new vec3(0.5f, 0.42f, 0.31f), smoothstep(0.62f, 1f, far_) * 0.8f);
        vec3 young = new vec3(0.34f, 0.17f, 0.1f);
        horn = mix(young, horn, smoothstep(0.35f, 1f, grow));

        // 11. The hoof: fibers from top to bottom, a line for each month and the worn lower edge.
        float streak = Patches(new vec3(uv.Y * 90f, uv.X * 2f, 3f));
        float month = smoothstep(0.75f, 1f, sin(uv.X * 44f + uv.Y * 3f));
        vec3 hoof = new vec3(0.11f, 0.085f, 0.065f) * (0.6f + 0.8f * streak) * (1f - 0.35f * month);
        hoof = mix(hoof, new vec3(0.3f, 0.26f, 0.2f) * (0.6f + 0.5f * streak), smoothstep(0.16f, 0.02f, uv.X));

        float soil = Patches(meters * 7f) * 0.6f + Patches(meters * 29f) * 0.4f;
        vec3 ground = mix(new vec3(0.1f, 0.15f, 0.04f), new vec3(0.2f, 0.17f, 0.08f), smoothstep(0.35f, 0.65f, soil)) * (0.6f + 0.6f * soil);
        ground = mix(ground, new vec3(0.24f, 0.24f, 0.23f) * (0.5f + 0.8f * soil), smoothstep(0.4f, 0.6f, far_));

        vec3 color = fur + mane * isHair + feather * (isFeather + Is(kind, 5f)) + horn * isHorn + hoof * isHoof + ground * Is(kind, 8f);
        float sideSign = other * 2f - 1f;
        vec3 looks = normalize(new vec3(sideSign * 0.6f, 0.05f, 0.5f));
        color = color + PaintEye(n, looks, new vec3(0.1f, 0.05f, 0.025f), 0.45f) * Is(kind, 1f);

        // 12. The light. A feather is so thin that the sun crosses it: the side in shade lights up too.
        float straight = dot(n, light);
        float light_ = Saturate((straight + 0.18f) / 1.18f);
        float shade = 0.15f + 0.85f * open;
        vec3 direct = new vec3(1.25f, 1.2f, 1.1f) * (light_ * shade);
        vec3 ambient = new vec3(0.27f, 0.31f, 0.38f) * ((0.6f + 0.4f * n.Y) * open);
        float behind = Saturate(-straight) * (1f - 0.75f * shaft) * Settings.Glow * isFeather;
        vec3 through = tone * new vec3(1.5f, 1.15f, 0.75f) * (behind * (1f - 0.95f * ending) * (0.4f + 0.6f * uv.Y));

        // 13. Shine: the thread of the hair, the polish of the horn and the hoof, and the colors of the feather.
        vec3 halfway = normalize(light + eye);
        float cross_ = dot(normalize(strand + n * (0.3f * (strands - 0.5f))), halfway);
        float thread_ = pow(sqrt(max(1f - cross_ * cross_, 0f)), 30f) * light_ * ((isHorse + isDeer) * 0.35f + isHair * 0.7f + isFeather * 0.25f);
        float hardness = 12f + 110f * Settings.Polish;
        float mirrored = pow(Saturate(dot(n, halfway)), hardness) * (isHorn + isHoof) * (0.1f + 0.9f * Settings.Polish) + pow(Saturate(dot(n, halfway)), 260f) * Is(kind, 1f) * 1.3f;
        float sideView = 1f - Saturate(dot(n, eye));
        vec3 film = ThinFilm(sideView * 0.9f + uv.Y * 0.35f + far_ * 0.3f);
        vec3 sheen = film * ((0.12f + 0.88f * thread_) * Settings.Gleam * (0.3f + 0.7f * light_) * isFeather * (0.35f + 0.65f * barbs));

        vec3 result = color * (direct + ambient) + through + (color * 1.5f + new vec3(0.02f, 0.02f, 0.02f)) * thread_ + sheen * 0.9f;
        result = result + new vec3(mirrored, mirrored, mirrored) * shade;
        result = result * 1.35f / (result * 0.55f + new vec3(1f, 1f, 1f));
        return new vec4(pow(result, new vec3(0.4545f, 0.4545f, 0.4545f)), 1f);
    }
}
```

**What does the Rotate function do?** It splits the vector into two parts. The one along the axis does not change. The other one goes around with `cos` and `sin`, just like a point on a circle.

**Why is the normal turned too?** The normal says which way the feather looks. If you only move the point, the wing goes down, but it keeps the light it had when it was up.

![The wing up and the wing down](../../assets/blender/wings-beat.jpg)

### Look at it

1. Choose **Wings** and drag `wings.glb`.
2. Raise **Flap** to `1`. Which arrives first, the shoulder or the tip?
3. Lower **Flap** to `0` and move **Raise**. The wing goes down to the side of the body.
4. Look at the wing from behind. Move **Turn** until the sun is on the other side and raise **Glow**.
5. Raise **Gleam** to `1`. Which bird does it look like now?
6. Go to the deer. Lower **Grow** to `0` and raise it slowly.
7. Get close to the horn on the stone. Move **Rings** and then **Polish**.

![Beating, light through, growing and polishing](../../assets/blender/en/see-wings.mp4)

![Without light through it and with it](../../assets/blender/wings-light.jpg)

![The same antlers, halfway and finished](../../assets/blender/wings-grow.jpg)

## Common mistakes

| What you see | Why | How to fix it |
| --- | --- | --- |
| The wing looks like an open hand | The feathers do not cover each other | Space them less than their width |
| You see the arm without feathers | A short row is missing | Copy it shorter and a bit above |
| The horn comes out straight | **Shape** is on **Line** | Change it to **Transform** |
| The antler ends in balls | The tips are thick | `Ctrl + A` and `0.22` on the last point |
| The leg looks as if it slips | The hoof is vertical | Tilt the top face |
| The wing moves as one block | The delay is missing | Subtract the distance from the time |

## Challenges

1. Make a bat wing: four long fingers and a skin between them. What would **Glow** do in it?
2. Change one number of the **Array** and get an antelope horn.
3. Put the antlers of the deer on the horse. What do you have to change on the forehead?
4. Make the left wing late compared with the right one.
5. Add **Frost**: white on what looks up, on horns and feathers.

## Files

- [wings-start.blend](/assets/blender/files/wings-start.blend): the arm, the feather, the fan and the line of the antler.
- [wings.blend](/assets/blender/files/wings.blend): the horse with wings, the deer and the horn.
- [wings.glb](/assets/blender/files/wings.glb): for the viewer.

## Explain it yourself

Choose an animal with wings, horns or hooves and answer the three questions of the beginning. Then explain which number you would save in each vertex so that the piece grows or moves.
