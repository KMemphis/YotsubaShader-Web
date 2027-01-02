---
title: "Four-legged animals: horse and big cat"
summary: Turn a person into a horse by moving their joints, and give it short hair that shines along the way it grows.
order: 44
part: Characters and creatures
---

**The problem:** you want a horse. You start with the back legs, and the knees bend the wrong way. You turn them around, and now it looks like a table. Something is off, and you do not know what.

What happens is that this knee is not a knee. It is the heel. In this chapter you will not learn a new animal: you will move the pieces of one you already know.

![A horse and a cat with the same skeleton](../../assets/blender/quads-two.jpg)

## Where is the heel?

Stand on your toes. Your heel goes up and stops touching the ground. Now imagine that your foot is half a meter long. The heel ends up as high as a knee. That is how a horse stands all day.

| Animal | Stands on | The heel is |
| --- | --- | --- |
| Person | The whole sole | On the ground |
| Cat, dog | The toes | A hand above the ground |
| Horse, deer | A single nail | Half a meter up |

**And the knee?** It is higher, close to the belly. It bends forward, just like yours.

**And in front?** The same happens with the arm. What looks like the front knee is the wrist. The elbow is up there, next to the chest.

That is why almost all four-legged animals have the same pieces. What changes is how long each one is.

## From person to horse

You start with the stick person from chapter 35, on all fours. Behind it there is a horse as a guide.

1. Open [quads-start.blend](/assets/blender/files/quads-start.blend). Choose `Body` and look from the side with `3`.
2. Go into **Edit Mode** with `Tab`.
3. Click the hip, press `G` and take it to the rump. Do the same with the back.
4. Take the heel to the hock, the corner you see at the back. Then, the tip of the foot to the hoof.
5. Now move the knee: up and forward, next to the belly.
6. On the front leg, raise the wrist and put the hand on the hoof. The elbow goes next to the chest.
7. Finally, the head and the neck.

![No joint is new](../../assets/blender/clips/c44-legs.mp4)

**Why look from the side?** Because a four-legged animal is recognized by its profile. If the profile is wrong, no other view fixes it.

**Why move points instead of adding them?** Because that way you check that the skeleton is the same. In chapter 51 this will save you work: the bones of a person will be the example for the bones of the horse.

## Thickness says where the strength is

1. Add the **Skin** modifier and give everything a thickness of `0.24` with `Ctrl + A`.
2. Add subdivision with `Ctrl + 2`.
3. Thicken the trunk, the rump and the base of the neck.
4. Thin down the wrist, the heel and the feet.

![A lot above, almost nothing below](../../assets/blender/clips/c44-skin.mp4)

**Why are the legs so thin at the bottom?** The muscles are at the top, close to the body. Below there is only bone and tendon. A leg that weighs little at its tip moves faster.

**A rule for the size:** in a horse, the head is almost as long as the chest is deep. And from the ground to the withers, the highest point of the back, two and a half heads fit.

## The same sticks, another animal

Now a big cat. Do not start from zero: start from the horse.

1. Hide `Guide horse` and show `Guide cat`.
2. Lower the back and make it longer.
3. Bring the head closer and lower the neck.
4. Lower the heel, bend the knee more and rest the toes.
5. Repeat in front: the wrist is almost on the ground.

![The same thirteen points](../../assets/blender/clips/c44-cat.mp4)

| What you measure | Horse | Cat |
| --- | --- | --- |
| Height in heads | 2.6 | 3.3 |
| Neck | Long and high | Short and almost horizontal |
| Bent legs | A little | A lot |
| Back | Firm | Bends when it runs |

**What do those differences tell?** The horse runs for hours: straight legs that do not get tired. The cat jumps once: bent legs, ready to stretch. When you invent an animal, decide first how it moves. The shape comes from there.

## The muscles that catch the light

An animal with short hair shows its muscles. You do not need all of them. Look for the ones that leave a shadow:

| Area | What you see |
| --- | --- |
| Shoulder | A tilted plate that goes down and forward |
| Behind the shoulder | A groove, where the ribs begin |
| Neck | A long line along the lower part |
| Thigh | A round mass that ends suddenly |
| Above the heel | A hollow between the bone and the tendon |

1. Choose `Soft horse` and go to the **Sculpting** workspace, with symmetry in X.
2. With **Clay Strips**, raise the plate of the shoulder with four strokes.
3. With **Crease Polish**, mark the groove behind it and the line of the neck.
4. Go back to **Clay Strips** for the thigh.
5. Mark the hollow above the heel.
6. Hold `Shift` and smooth. It should leave a shadow, not a cut.

![From the shoulder to the tendon](../../assets/blender/clips/c44-muscle.mp4)

## Which way does the hair grow?

Stroke a cat from its head to its tail. Your hand slides. Do it the other way, and the hair stands up. Short hair always has a direction, and it almost always goes back and down.

Light notices it. A hair is a thread, and a thread does not shine like a ball. To calculate its shine, the shader needs to know where it goes. You will tell it with a color.

**How does a direction fit in a color?** A direction is three numbers between `-1` and `1`. A color is three numbers between `0` and `1`. Divide by two, add one half, and it fits.

| Area | Direction | Color |
| --- | --- | --- |
| Trunk | Towards the tail and a little down | `BC943C` |
| Legs | Down | `BC0AB1` |
| Head | Towards the muzzle | `BC22E0` |
| Neck | Back and down | `BC6090` |

1. Change to **Vertex Paint**.
2. Write the color of the trunk and fill everything with `F3`, **Set Vertex Colors**.
3. Paint the legs with their color, from the side and from the front.
4. Paint the head and the neck.
5. Choose the **Blur** brush and go over the edges.

![Each color is a direction](../../assets/blender/clips/c44-comb.mp4)

**Why blur the edges?** Between two colors you get one in the middle, and that color is a direction in the middle. The hair turns little by little, as on a real animal.

**What if the color is not exact?** It does not matter. The shader only uses the direction, not the size. In chapter 46 you will comb with curves and it will be finer.

![On the right, the direction that the shader reads](../../assets/blender/quads-comb.jpg)

## With shaders: hair that does not exist

The horse has 30,000 triangles in its body and not a single hair. The shader draws it with two ideas.

**1. The strands.** It starts with a noise of small dots. Then each pixel looks at nine points along the direction of the hair and takes the average. Along the hair, neighbors share almost the same points and come out the same. Across it, they share none and come out different. The result is thin lines that follow the color you painted.

**2. The shine.** On a ball, light shines where the surface looks towards it. On a thread, it shines where light falls on its side. That is why the angle with the strand is used, and the shine comes out as a band.

| Data | Where it comes from | What for |
| --- | --- | --- |
| Red, green, blue color | You painted it | Direction of the hair |
| Alpha color | Baked | Shade between the legs |
| Second UV, horizontal | Piece number, plus a decimal | Which piece it is and how much it breathes |
| Second UV, vertical | You painted it | Dark and light markings |

Export it as `quads.glb` and create `Coat.cs`:

```csharp title="Coat.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace BlenderShaders;

public struct CoatSettings
{
    public float Turn;         // ui: 0..1 default 0.08
    public float Gloss;        // ui: 0..1 default 0.6
    public float Strands;      // ui: 0..1 default 0.6
    public float Breathing;    // ui: 0..1 default 0.5
    public float Dust;         // ui: 0..1 default 0.12
    public float ShowCombing;  // ui: 0..1 default 0
    public vec4 HorseColor;    // ui: color default 0.26,0.085,0.03
    public vec4 CatColor;      // ui: color default 0.36,0.185,0.07
}

public class Coat : Scene
{
    [uniform, layout(0, 1)]
    protected CoatSettings Settings;

    protected const float Meter = 0.61728f;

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

    // 1. The strands: nine looks along the hair, and the average of them all.
    protected static float Comb(vec3 point, vec3 strand)
    {
        vec3 q = point * 330f;
        float total = 0f;
        for (int i = 0; i < 9; i++)
        {
            float step_ = (i - 4f) * 0.8f;
            total += Patches(q + strand * step_);
        }
        return Saturate((total / 9f - 0.5f) * 2.6f + 0.5f);
    }

    // 2. The shine of a thread: highest when light falls on its side.
    protected static float ThreadShine(vec3 strand, vec3 halfway, float power)
    {
        float cross_ = dot(strand, halfway);
        return pow(sqrt(max(1f - cross_ * cross_, 0f)), power);
    }

    // 3. Darker or lighter than the color of the animal, depending on what you painted.
    protected static vec3 Markings(vec3 color, float tone)
    {
        float dark = Saturate(tone * 2f - 1f);
        float light_ = Saturate(1f - tone * 2f);
        vec3 withDark = mix(color, new vec3(0.016f, 0.012f, 0.011f), dark);
        vec3 cream = color * 0.4f + new vec3(0.34f, 0.28f, 0.2f);
        return mix(withDark, cream, light_);
    }

    // 4. The pupil of the horse is a lying slot. The one of a big cat is round.
    protected static vec3 PaintEye(vec3 n, float side, float isCat)
    {
        vec3 front = normalize(mix(new vec3(side, 0.05f, 0.35f), new vec3(side * 0.5f, 0.02f, 1f), isCat));
        vec3 right_ = normalize(cross(new vec3(0f, 1f, 0f), front));
        vec3 up_ = cross(front, right_);
        float x = dot(n, right_);
        float y = dot(n, up_);
        float r = sqrt(x * x + y * y);
        float slot = sqrt(x * x * 0.16f + y * y * 1.5f);
        float pupil = mix(smoothstep(0.17f, 0.23f, slot), smoothstep(0.2f, 0.27f, r), isCat);
        vec3 iris = mix(new vec3(0.075f, 0.03f, 0.012f), new vec3(0.62f, 0.34f, 0.05f), isCat);
        float edge = smoothstep(0.62f, 0.8f, r);
        vec3 color = iris * (1.25f - 0.8f * smoothstep(0.35f, 0.75f, r)) * pupil;
        return mix(color, new vec3(0.012f, 0.009f, 0.008f), edge);
    }

    [ShaderStage(Stage.Vertex)]
    public MeshPixel Vertex(MeshVertex vertex)
    {
        // 5. Breathing: the ribs go out and in. Only what you painted moves.
        float number = vertex.Uv1.X + 0.001f;
        float kind = floor(number);
        float ribs = (number - kind) * step(kind, 1.5f);
        float rhythm = mix(1.4f, 2.1f, kind);
        float breath = sin(Data.Time * rhythm) * 0.5f + 0.5f;
        vec3 place = vertex.Position + vertex.Normal * (ribs * breath * Settings.Breathing * 0.026f);

        vec4 world = Data.World * new vec4(place, 1f);
        MeshPixel pixel;
        pixel.Screen = Data.ViewProjection * world;
        pixel.Point = Three(world);
        pixel.Normal = Three(Data.World * new vec4(vertex.Normal, 0f));
        pixel.Uv = vertex.Uv;
        pixel.Color = vertex.Color;
        pixel.Sides = new vec2(number, 1f - vertex.Uv1.Y);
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

        // 6. Which piece it is: 0 horse, 1 cat, 2 hoof, 3 and 5 eyes, 4 mane, 6 whiskers, 7 ground.
        float kind = floor(pixel.Sides.X);
        float isCat = max(Is(kind, 1f), Is(kind, 5f));
        float isBody = step(kind, 1.5f);
        float isHoof = Is(kind, 2f);
        float isEye = max(Is(kind, 3f), Is(kind, 5f));
        float isMane = Is(kind, 4f);
        float isWhisker = Is(kind, 6f);
        float isGround = Is(kind, 7f);
        float tone = pixel.Sides.Y;
        float open = pixel.Color.W;
        vec3 meters = P / Meter;
        float height = meters.Y + 1.099f;

        // 7. The mane has missing strands at the sides and at the tips, as in chapter 40.
        vec2 strip = new vec2(pixel.Uv.X, 1f - pixel.Uv.Y);
        float lock_ = Patches(new vec3(strip.X * 14f, tone * 57f, strip.Y * 1.5f));
        float side = abs(strip.X - 0.5f) * 2f;
        float missing = max(smoothstep(0.45f, 1.05f, side), smoothstep(0.5f, 1.05f, strip.Y));
        if (isMane > 0.5f && lock_ < missing - 0.02f)
        {
            discard();
        }

        // 8. The direction of the hair comes in the color. A dot moves it a little, so that it is not perfect.
        vec3 n = normalize(pixel.Normal);
        float facing = mix(-1f, 1f, step(0f, dot(n, eye)));
        n = mix(n, n * facing, max(isMane, isWhisker));
        vec3 read_ = Three(pixel.Color) * 2f - new vec3(1f, 1f, 1.001f);
        vec3 strand = normalize(read_);
        float hair = mix(Comb(meters, strand), lock_, isMane);
        float withHair = max(isBody, isMane);
        vec3 moved = normalize(strand + n * ((hair - 0.5f) * 0.55f * Settings.Strands));

        // 9. The color: the one of the animal, its markings and the strands.
        vec3 coat = mix(Three(Settings.HorseColor), Three(Settings.CatColor), isCat);
        vec3 color = Markings(coat, tone);
        color = color * (0.88f + 0.24f * Patches(meters * 5f));
        color = mix(color, new vec3(0.02f, 0.015f, 0.014f), isMane);
        color = color * mix(1f, 0.62f + 0.76f * hair, Settings.Strands * withHair);
        float lines = Patches(new vec3(meters.X * 90f, height * 9f, meters.Z * 90f));
        vec3 hoof = new vec3(0.06f, 0.05f, 0.042f) * (0.6f + 0.7f * lines);
        color = mix(color, hoof, isHoof);
        float center = mix(-0.620f, 0.660f, isCat);
        float whichSide = mix(-1f, 1f, step(center, meters.X));
        color = mix(color, PaintEye(n, whichSide, isCat), isEye);
        color = mix(color, new vec3(0.75f, 0.73f, 0.68f), isWhisker);

        // 10. Dust: it goes up from the ground and stays where the surface looks up.
        float patches = Patches(meters * 9f) * 0.6f + Patches(meters * 31f) * 0.4f;
        float fromBelow = smoothstep(0.75f, 0f, height) * 1.25f + Saturate(n.Y) * 0.35f;
        float dust = smoothstep(1f - Settings.Dust, 1.5f - Settings.Dust, fromBelow * 0.62f + patches * 0.55f);
        dust = dust * (1f - isEye) * (1f - isWhisker) * (1f - isGround) * step(0.001f, Settings.Dust);
        vec3 soil = new vec3(0.36f, 0.27f, 0.18f);
        color = mix(color, soil * (0.8f + 0.3f * patches), dust * (0.8f - 0.25f * isHoof));
        color = mix(color, soil * (0.45f + 0.5f * patches), isGround);

        // 11. Light: soft on everything, and two thread shines on the hair. Dust turns them off.
        float look = Saturate((dot(n, light) + 0.15f) / 1.15f);
        float shade = 0.15f + 0.85f * open;
        vec3 direct = new vec3(1.25f, 1.2f, 1.1f) * (look * shade);
        vec3 sky = new vec3(0.27f, 0.31f, 0.4f) * ((0.6f + 0.4f * n.Y) * open * open);
        vec3 halfway = normalize(light + eye);
        float clean = (1f - dust) * Settings.Gloss * withHair * look * shade;
        float wide = ThreadShine(moved, halfway, 22f) * 0.55f;
        float thin = ThreadShine(normalize(moved + n * 0.12f), halfway, 130f) * 0.5f;
        float fromFront = pow(Saturate(dot(n, halfway)), 3f);
        vec3 tinted = color * 2.6f * wide + new vec3(0.5f, 0.47f, 0.42f) * (thin * 0.55f);
        float point = pow(Saturate(dot(n, halfway)), 300f) * 1.5f * isEye + pow(Saturate(dot(n, halfway)), 30f) * 0.06f * isHoof;
        float rim = pow(1f - Saturate(dot(n, eye)), 3f) * withHair;
        vec3 result = color * (direct + sky) + tinted * (clean * fromFront) + new vec3(point, point, point) * shade;
        result = result + (color + new vec3(0.05f, 0.05f, 0.06f)) * (rim * 0.45f * open);

        // 12. To check the combing: each direction is a color.
        vec3 combing = (strand * 0.5f + new vec3(0.5f, 0.5f, 0.5f)) * (0.35f + 0.65f * look);
        result = mix(result, combing * (0.4f + 0.9f * hair), Settings.ShowCombing * withHair);
        result = result * 1.35f / (result * 0.55f + new vec3(1f, 1f, 1f));
        return new vec4(pow(result, new vec3(0.4545f, 0.4545f, 0.4545f)), 1f);
    }
}
```

**Why does it breathe in the vertex?** Because it changes the shape, not the color. Each point of the ribs comes out a little along its normal. The decimal of the second UV says how much. An animal that stands still and breathes already looks alive.

**Why does dust go up from the ground?** Because it comes with the steps. It also stays on the back, where the surface looks up. With those two rules there is nothing to paint.

**Why are the eyes different?** The horse keeps watch: its pupil is a lying slot that sees almost the whole horizon. A big cat has a round pupil. The vertical slot belongs to small cats.

### Look at it

1. Choose **Coat** and drag `quads.glb`.
2. Raise **ShowCombing** to `1`. Which areas change direction suddenly?
3. Go back to `0` and move **Gloss** from `0` to `1`. At `0`, it looks like clay.
4. Lower **Strands** to `0` and move closer. Raise it again.
5. Raise **Breathing** to `1` and look at the ribs.
6. Raise **Dust** to `0.8`. The shine disappears where there is dust.
7. Change **HorseColor** to a very dark gray.

![Combing, shine, breathing and dust](../../assets/blender/en/see-quads.mp4)

![The heads up close](../../assets/blender/quads-heads.jpg)

![Clean, and after a long road](../../assets/blender/quads-dust.jpg)

## Common mistakes

| What you see | Why | How to fix it |
| --- | --- | --- |
| The back legs look like a person's | The heel touches the ground | Raise it: it is the corner at the back |
| It looks like a table | The legs are straight columns | Each joint bends to a different side |
| The horse looks like a big dog | The head is short or the legs are thick | Two and a half heads high, and thin lower legs |
| The shine goes across | The direction was exported in other axes | Look at **ShowCombing**: the trunk must be yellow |
| The hair changes suddenly | The edge between two colors is hard | Go over the edge with **Blur** |
| A gap opens when it breathes | Only one of the two pieces moves | The mask must be `0` where they meet |

## Challenges

1. Take the same thirteen points to a deer. Which three measures do you change?
2. Make a foal. Hint: the legs are almost as long as an adult's, but the body is not.
3. Give the horse white socks. Which part of the second UV do you change?
4. Make the cat breathe faster when you raise **Dust**, as if it had been running.
5. Change the noise of dots for a bigger one. When does it stop looking like short hair?

## Files

- [quads-start.blend](/assets/blender/files/quads-start.blend): the stick person, the two guides and the horse without muscles.
- [quads.blend](/assets/blender/files/quads.blend): the two finished animals.
- [quads.glb](/assets/blender/files/quads.glb): for the viewer.

## Explain it yourself

Someone tells you: "horses have their knees backwards". Explain where the knee and the heel are, using only your own leg. Then explain why a hair shines differently from a ball.
