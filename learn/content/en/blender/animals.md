---
title: "Other animals: elephant, birds, dogs and rodents"
summary: Four very different bodies with the same questions, and a shader that gives them spots, stripes or patches.
order: 45
part: Characters and creatures
---

**The problem:** you already have a horse and a big cat. Your valley needs twenty more animals. If each one costs you a whole chapter, the valley stays empty.

What you need are questions that work for any animal. And a way to give them color without painting each hair.

![Four animals and a single shader](../../assets/blender/animals-four.jpg)

## Four questions for any animal

Before you open Blender, look at a photo of the animal and answer:

| Question | Elephant | Crane | Dog | Squirrel |
| --- | --- | --- | --- | --- |
| How heavy is it? | Very: legs like columns | Almost nothing: legs like sticks | A little | Almost nothing |
| Where is the heel? | Close to the ground | Halfway up the leg | A hand up | On the ground, when it sits |
| Which part is huge? | The trunk and the ears | The neck and the legs | The muzzle | The tail and the eyes |
| What does it do with its mouth? | Nothing: it uses the trunk | Pecks | Bites | Gnaws |

**Why start with the weight?** Because it decides the legs. A heavy animal keeps them straight, under its body. If it bent them, it would have to push all the time. A light one can bend them and run away.

**And the huge part?** It is the one you recognize from far away. Make it first, and a bit bigger than in the photo.

## The elephant: a trunk with a curve

The trunk is a tube that bends and gets thinner. In chapter 7 you already made tubes with curves.

1. Open [animals-start.blend](/assets/blender/files/animals-start.blend). The elephant has no trunk.
2. Look from the side with `3`. Add a `curve bezier` and delete its points.
3. With `Ctrl + right click`, place eight points from the forehead to the ground. The last two go up.
4. Press `A`, `V` and choose **Automatic**. The curve becomes smooth.
5. In **Geometry**, raise **Depth** to `0.1` and turn on **Fill Caps**.
6. Choose each point and change its radius with `Alt + S`: from `0.87` near the forehead to `0.25` at the tip.

![Eight points and eight thicknesses](../../assets/blender/clips/c45-trunk.mp4)

**Why a curve instead of sculpting?** Because you can still move it. Change a point, and the trunk picks up an apple. Turn it into a mesh only when you like the pose.

**How does it join the face?** With the menu **Object** ▸ **Convert** ▸ **Mesh**, and then a **Remesh**. The wrinkles go at the end, with **Crease Polish**: lines that go around the tube, closer together where it bends.

## The bird: the hands are wings

A bird looks like the strangest animal of all. Check that it is not: use the stick person.

1. Show the `Bird` collection and choose `Body`.
2. Take the head up. The neck stretches a lot.
3. Put the heel halfway up the leg. The knee stays hidden among the feathers.
4. Bring together the rump, the hip and the back: the trunk is small and tilted.
5. Now the arm. The hand goes back, as far as the tail: it is the tip of the folded wing.
6. Divide the neck with `F3`, **Subdivide**, and move the new point to make an S.

![A bent arm is a closed wing](../../assets/blender/clips/c45-bird.mp4)

**So a bird's knee does not bend backwards?** No. What you see bending is the heel, as in the horse.

**And the open wing?** It is the same arm, stretched. You will make it in chapter 48, feather by feather.

## The dog: one shape and many breeds

A dog is almost a cat with a long muzzle and less bent legs. The hard part is not the first one, but the other ten. For that there is a new object: **Lattice** (a cage of points). You move the cage and everything inside changes shape.

1. Show the `Dog` collection. Add a `lattice` and call it `Cage`.
2. Scale it until the dog fits inside.
3. In its properties, write `2`, `3` and `4` in **Resolution**.
4. Choose the dog, add the **Lattice** modifier and write `Cage` in **Object**.
5. Choose the cage and go into **Edit Mode**. Mark the bottom row with `B`.
6. Raise it with `G`, `Z`, `0.24`. The legs get shorter.
7. Choose everything with `A` and make it longer with `S`, `Y`, `1.3`.

![From shepherd to sausage dog](../../assets/blender/clips/c45-breed.mp4)

**Why not scale the legs?** When you scale a part, an edge appears where the change begins. The cage shares the change among all the nearby points, and you do not notice where it begins.

**Why so few points?** With few, the shape changes smoothly. With many, you are moving vertices one by one again.

## The rodent: the head is in charge

A sitting squirrel is three balls: hip, chest and head. The tail is a fourth one, as big as the body.

| Part | On a dog | On a squirrel |
| --- | --- | --- |
| Head | One of four parts | Almost a third |
| Eyes | Small, forward | Big, on the sides |
| Arms | Long, on the ground | Short, folded |
| Thigh | Long | Round, against the belly |

**Why are the eyes on the sides?** The squirrel is food. It needs to see who comes from behind. The dog and the cat hunt, and they look forward. Move the eyes of an invented animal, and it changes from scary to sweet.

## Where do the markings come from?

Look at a zebra. The stripes cross its back, but on the legs they lie flat, like rings. A tiger does the same. Stripes always cross the part of the body they are on.

So the shader needs to know which part of the body it is on. Three numbers are enough:

| Number | It is 0 | It is 1 |
| --- | --- | --- |
| Along | At the muzzle | At the tail |
| Height | On the ground | At the highest point |
| Tip | On the trunk | On the legs, the tail and the ears |

The first two are made in a single step:

1. Look at the animal from the side with `3`. It has to be an orthographic view.
2. Go to **UV Editing**, choose everything with `A` and press `U`.
3. Choose **Project from View (Bounds)**.

![The whole outline fits in the square](../../assets/blender/clips/c45-map.mp4)

**What does Bounds do?** It stretches the projection until it fills the square. That way, the muzzle is always `0` and the tail always `1`, on an elephant and on a squirrel.

**And the third number?** Paint it, as you painted the weight of the wind in chapter 31: `1` on the feet, going down little by little towards the trunk. It goes in the second UV, together with the number of each animal.

![Red along, green the height, blue the tips](../../assets/blender/animals-map.jpg)

## With shaders: four patterns for everyone

Each pattern comes from a different calculation:

| Pattern | The calculation | Animal |
| --- | --- | --- |
| Spots | The distance to the closest point | Dalmatian |
| Rosettes | The same distance, but only near the edge | Leopard |
| Stripes | A number that grows along the body and repeats | Zebra, tiger |
| Patches | A big noise, cut in half | Cow |

**How are the spots spread out?** Divide space into cubes and put a random point in each one. A pixel looks at its cube and at the 26 around it, and keeps the closest. Chance avoids rows, and the cubes avoid two points falling together.

**How do stripes cross a leg?** On the trunk, the shader uses the number along the body. On the tips, it uses the height. In between, it mixes both. A noise bends them so that they do not look made with a ruler.

**Why does the size of the animal divide the position?** Because a squirrel with the spots of an elephant would have only one. When you divide, both wear the same amount.

Export it as `animals.glb` and create `Animals.cs`:

```csharp title="Animals.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace BlenderShaders;

public struct AnimalSettings
{
    public float Turn;         // ui: 0..1 default 0.08
    public float Pattern;      // ui: 0..4 default 0
    public float PatternSize;  // ui: 0..1 default 0.5
    public float Contrast;     // ui: 0..1 default 0.9
    public float Belly;        // ui: 0..1 default 0.6
    public float Detail;       // ui: 0..1 default 0.7
    public float ShowBody;     // ui: 0..1 default 0
    public vec4 PaleColor;     // ui: color default 0.42,0.24,0.1
    public vec4 DarkColor;     // ui: color default 0.03,0.02,0.016
}

public class Animals : Scene
{
    [uniform, layout(0, 1)]
    protected AnimalSettings Settings;

    protected const float Meter = 0.67304f;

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

    // 1. The strands of chapter 44: the average of nine points along the hair.
    protected static float Comb(vec3 point, vec3 strand, float thin)
    {
        vec3 q = point * thin;
        float total = 0f;
        for (int i = 0; i < 9; i++)
        {
            float step_ = (i - 4f) * 0.8f;
            total += Patches(q + strand * step_);
        }
        return Saturate((total / 9f - 0.5f) * 2.6f + 0.5f);
    }

    // 2. Spots: each cube of space keeps one point. It returns the distance to the closest one, measured in radiuses.
    protected static float Spot(vec3 p)
    {
        vec3 cell = floor(p);
        float closest = 9f;
        for (int i = 0; i < 27; i++)
        {
            float x = i - 3f * floor(i / 3f) - 1f;
            float y = floor(i / 3f) - 3f * floor(i / 9f) - 1f;
            float z = floor(i / 9f) - 1f;
            vec3 other = cell + new vec3(x, y, z);
            float a = Random(other);
            float b = Random(other + new vec3(17f, 3f, 5f));
            float c = Random(other + new vec3(7f, 29f, 11f));
            vec3 center = other + new vec3(0.2f + 0.6f * a, 0.2f + 0.6f * b, 0.2f + 0.6f * c);
            float radius = 0.24f + 0.26f * fract(a * 7.3f + b);
            closest = min(closest, length(p - center) / radius);
        }
        return closest;
    }

    // 3. Stripes: bands that cross the body. A noise bends them, and they get thinner near the belly.
    protected static float Stripes(float along, float height, vec3 point)
    {
        float bent = along + (Patches(point * 0.9f) - 0.5f) * 1.5f + (Patches(point * 2.6f) - 0.5f) * 0.45f;
        float band = abs(fract(bent) - 0.5f) * 2f;
        float wide = 0.3f + 0.28f * smoothstep(0.3f, 0.95f, height);
        return smoothstep(wide + 0.07f, wide - 0.07f, band);
    }

    // 4. Patches: a big noise, cut in half.
    protected static float BigPatches(vec3 point)
    {
        float shape = Patches(point) * 0.75f + Patches(point * 2.7f) * 0.25f;
        return smoothstep(0.47f, 0.5f, shape);
    }

    // 5. Feathers: rows of round tips. Each row covers the beginning of the next one.
    protected static float Feathers(vec2 q)
    {
        float light = 0f;
        float row = floor(q.X);
        float shift = 0.5f * (row - 2f * floor(row * 0.5f));
        float x = fract(q.X);
        float y = fract(q.Y + shift) - 0.5f;
        float tip = 0.95f - 1.5f * y * y;
        float inside = step(x, tip);
        float edge = smoothstep(0.16f, 0f, abs(x - tip));
        float shaft = smoothstep(0.05f, 0.01f, abs(y)) * inside;
        light = mix(0.45f, 0.62f + 0.3f * x, inside);
        return light + edge * 0.22f - shaft * 0.14f;
    }

    // 6. Elephant skin: the lines where a noise crosses its middle point.
    protected static float Wrinkles(vec3 point)
    {
        float big = abs(Patches(point * new vec3(30f, 46f, 30f)) - 0.5f);
        float small = abs(Patches(point * new vec3(95f, 130f, 95f)) - 0.5f);
        return smoothstep(0f, 0.09f, big) * 0.45f + smoothstep(0f, 0.2f, small) * 0.55f;
    }

    [ShaderStage(Stage.Vertex)]
    public MeshPixel Vertex(MeshVertex vertex)
    {
        vec4 world = Data.World * new vec4(vertex.Position, 1f);
        MeshPixel pixel;
        pixel.Screen = Data.ViewProjection * world;
        pixel.Point = Three(world);
        pixel.Normal = Three(Data.World * new vec4(vertex.Normal, 0f));
        pixel.Uv = new vec2(vertex.Uv.X, 1f - vertex.Uv.Y);
        pixel.Color = vertex.Color;
        pixel.Sides = new vec2(vertex.Uv1.X + 0.001f, 1f - vertex.Uv1.Y);
        return pixel;
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(MeshPixelIn pixel)
    {
        vec3 P = pixel.Point;
        vec3 eye = ToCamera(P);
        vec3 n = normalize(pixel.Normal);
        float turnAngle = Settings.Turn * 6.2832f;
        vec3 light = normalize(new vec3(sin(turnAngle), 0.75f, cos(turnAngle)));

        // 7. The coordinates of the body: how far from the muzzle, how far from the ground and whether it is a tip.
        float kind = floor(pixel.Sides.X);
        float tip = Saturate((pixel.Sides.X - kind) / 0.9f);
        float along = pixel.Uv.X;
        float height = pixel.Uv.Y;
        float tone = pixel.Sides.Y;
        float open = pixel.Color.W;
        float isElephant = Is(kind, 0f);
        float isDog = Is(kind, 1f);
        float isCrane = Is(kind, 2f);
        float isSquirrel = Is(kind, 3f);
        float isEye = Is(kind, 4f);
        float isStump = Is(kind, 5f);
        float isGround = Is(kind, 6f);
        float isAnimal = step(kind, 3.5f);
        vec3 meters = P / Meter;

        // 8. A small animal needs small patterns: its size in meters divides the position.
        float bodySize = 1.5f * isElephant + 0.85f * isDog + 0.7f * isCrane + 0.26f * isSquirrel + 1f - isAnimal;
        vec3 place = meters / bodySize;
        float amount = mix(16f, 5f, Settings.PatternSize);

        // 9. The color each one has of its own.
        float blurry = (Patches(place * 7f) - 0.5f) * 0.12f + (Patches(place * 24f) - 0.5f) * 0.07f;
        float saddle = smoothstep(0.50f, 0.56f, height + blurry) * step(along, 0.86f) * smoothstep(0.24f, 0.34f, along + blurry);
        vec3 dog = mix(new vec3(0.34f, 0.17f, 0.065f), new vec3(0.03f, 0.022f, 0.018f), saddle);
        vec3 elephant = new vec3(0.2f, 0.18f, 0.17f) * (0.8f + 0.4f * Patches(place * 6f));
        float freckles = smoothstep(0.52f, 0.66f, Patches(meters * 38f)) * tip * step(0.35f, height);
        elephant = mix(elephant, new vec3(0.44f, 0.25f, 0.2f), freckles * 0.55f);
        float blackWing = tip * step(0.35f, height) * step(0.4f, along);
        vec3 crane = mix(new vec3(0.42f, 0.44f, 0.47f), new vec3(0.05f, 0.05f, 0.06f), max(blackWing, step(height, 0.43f) * tip * 0.8f));
        vec3 squirrel = new vec3(0.38f, 0.12f, 0.035f) * (1f - 0.45f * tip * step(0.5f, along) * Patches(place * 9f));
        vec3 own = elephant * isElephant + dog * isDog + crane * isCrane + squirrel * isSquirrel;

        // 10. The patterns you can give to anyone.
        float pattern = floor(Settings.Pattern + 0.5f);
        float spot = Spot(place * amount);
        float dots = smoothstep(1.06f, 0.94f, spot);
        float ring_ = smoothstep(0.3f, 0.16f, abs(spot - 0.95f)) * step(0.3f, Patches(place * amount * 2.2f));
        float inside = smoothstep(1f, 0.8f, spot) * 0.35f;
        float rosette = mix(max(ring_, inside), dots, smoothstep(0.35f, 0.75f, tip));
        float axis = mix(along * 1.5f, height, smoothstep(0.25f, 0.6f, tip));
        float stripes = Stripes(axis * amount * 1.3f, mix(height, 0.8f, tip), place * amount * 0.55f);
        float patch = BigPatches(place * amount * 0.42f);
        float drawing = dots * Is(pattern, 1f) + rosette * Is(pattern, 2f) + stripes * Is(pattern, 3f) + patch * Is(pattern, 4f);
        vec3 painted = mix(Three(Settings.PaleColor), Three(Settings.DarkColor), drawing * Settings.Contrast);
        vec3 color = mix(own, painted, step(0.5f, pattern));

        // 11. The light belly: it depends on the height and on whether the surface faces down.
        float below = smoothstep(0.1f, -0.65f, n.Y) * step(0.2f, height) * (1f - 0.8f * isElephant) * (1f - isCrane);
        float chest = isSquirrel * smoothstep(0.25f, -0.2f, along - 0.2f) * smoothstep(0.66f, 0.55f, height) * (1f - tip);
        color = mix(color, color * 0.3f + new vec3(0.42f, 0.37f, 0.3f), Saturate(max(below, chest)) * Settings.Belly);

        // 12. What you painted by hand goes on top: nose, beak and tusks.
        color = mix(color, new vec3(0.016f, 0.012f, 0.011f), Saturate(tone * 2f - 1f));
        color = mix(color, new vec3(0.55f, 0.48f, 0.36f), Saturate(1f - tone * 2f));
        float crown = isCrane * smoothstep(0.945f, 0.955f, height) * step(along, 0.34f) * step(0.16f, along);
        color = mix(color, new vec3(0.45f, 0.03f, 0.02f), crown);

        // 13. The fine detail: hair, wrinkles or feathers.
        vec3 read_ = Three(pixel.Color) * 2f - new vec3(1f, 1f, 1.001f);
        vec3 strand = normalize(read_);
        float hair = Comb(meters, strand, 260f / (0.35f + 0.65f * bodySize));
        float feathers = Feathers(new vec2(along * 15f, height * 44f));
        float neckMask = step(0.64f, height);
        feathers = mix(feathers, 0.5f + 0.5f * hair, max(neckMask, step(height, 0.43f)));
        float detail = mix(0.6f + 0.8f * hair, 0.35f + 0.8f * Wrinkles(meters), isElephant);
        detail = mix(detail, 0.3f + 1.05f * feathers, isCrane);
        color = color * mix(1f, detail, Settings.Detail * isAnimal);

        // 14. The eyes, the stump and the ground.
        float who = floor(tip * 5f);
        vec3 iris = mix(new vec3(0.03f, 0.016f, 0.01f), new vec3(0.5f, 0.1f, 0.02f), Is(who, 2f));
        float looks = Saturate(dot(n, normalize(new vec3(sign(n.X), 0f, 0.5f))));
        color = mix(color, iris * smoothstep(0.97f, 0.9f, looks), isEye);
        float bark = Patches(new vec3(meters.X * 55f, meters.Y * 7f, meters.Z * 55f));
        vec3 wood = new vec3(0.13f, 0.085f, 0.055f) * (0.45f + 1.1f * bark);
        vec2 toCenter = new vec2(meters.X + 0.480f, meters.Z - 0.926f);
        float rings = 0.75f + 0.25f * sin(length(toCenter) * 420f + Patches(meters * 30f) * 4f);
        wood = mix(wood, new vec3(0.42f, 0.28f, 0.15f) * rings, smoothstep(0.7f, 0.9f, n.Y) * step(length(toCenter), 0.152f));
        color = mix(color, wood, isStump);
        float soil = Patches(meters * 9f) * 0.6f + Patches(meters * 31f) * 0.4f;
        color = mix(color, new vec3(0.2f, 0.19f, 0.12f) * (0.5f + 0.7f * soil), isGround);

        // 15. Light, with the thread shine of chapter 44 on the ones with hair.
        float facing = Saturate((dot(n, light) + 0.15f) / 1.15f);
        float shade = 0.12f + 0.88f * open;
        vec3 direct = new vec3(1.25f, 1.2f, 1.1f) * (facing * shade);
        vec3 sky = new vec3(0.27f, 0.31f, 0.4f) * ((0.6f + 0.4f * n.Y) * open * open);
        vec3 halfway = normalize(light + eye);
        vec3 moved = normalize(strand + n * ((hair - 0.5f) * 0.5f));
        float cross_ = dot(moved, halfway);
        float withHair = isDog + isSquirrel;
        float thread_ = pow(sqrt(max(1f - cross_ * cross_, 0f)), 24f) * withHair * facing * shade * pow(Saturate(dot(n, halfway)), 3f);
        float shine = pow(Saturate(dot(n, halfway)), 300f) * 1.5f * isEye + pow(Saturate(dot(n, halfway)), 14f) * 0.05f * isElephant;
        float rim = pow(1f - Saturate(dot(n, eye)), 3f) * isAnimal;
        vec3 result = color * (direct + sky) + (color * 1.4f + new vec3(0.03f, 0.03f, 0.03f)) * (thread_ * 0.6f);
        result = result + new vec3(shine, shine, shine) * shade + (color + new vec3(0.05f, 0.05f, 0.06f)) * (rim * 0.4f * open);

        // 16. To check the coordinates: red along, green upwards, blue on the tips.
        vec3 map_ = new vec3(along, height, tip) * (0.35f + 0.65f * facing);
        result = mix(result, map_, Settings.ShowBody * isAnimal);
        result = result * 1.35f / (result * 0.55f + new vec3(1f, 1f, 1f));
        return new vec4(pow(result, new vec3(0.4545f, 0.4545f, 0.4545f)), 1f);
    }
}
```

**Why do almost all of them have a light belly?** Light comes from above: the back shines and the belly is in the shade. A light belly makes up for it, and the animal looks flat, harder to find. The shader does it with two pieces of data: the normal facing down and the height.

**Why do hair, feathers and wrinkles use no texture?** They come from the position and from the map of the body. The same shader works for the next animal without painting another image.

![Spots, rosettes, stripes and patches](../../assets/blender/animals-patterns.jpg)

### Look at it

1. Choose **Animals** and drag `animals.glb`.
2. Raise **ShowBody** to `1`. Look for where it is blue.
3. Go back to `0`. Set **Pattern** to `1`, `2`, `3` and `4`.
4. With the stripes, move **PatternSize**. How many does a tiger need? And a zebra?
5. Change **PaleColor** to white and **DarkColor** to black.
6. Go back to **Pattern** `0` and lower **Belly** to `0`. Look at the dog.
7. Lower **Detail** to `0`. Without hair or wrinkles, they look like plastic.

![The map, the four patterns and the belly](../../assets/blender/en/see-animals.mp4)

![Up close: hair, wrinkles and feathers](../../assets/blender/animals-near.jpg)

## Common mistakes

| What you see | Why | How to fix it |
| --- | --- | --- |
| The elephant looks like rubber | The legs are bent | Make them straight, under the body |
| The trunk has corners | The handles are not automatic | `V` ▸ **Automatic** |
| The dog does not follow the cage | The modifier has no object | Write `Cage` in **Object** |
| A part escapes when it changes shape | It is outside the cage | Make the cage bigger before you tie it |
| The stripes go down the legs | The tips are not painted | `1` on the feet, `0` on the trunk |
| The map comes out crooked | The view was not from the side | `3`, and check that it says **Orthographic** |

## Challenges

1. Make a dog with long legs and a short body with the same cage.
2. Turn the squirrel into a mouse. Which two parts do you change?
3. Make a zebra with the horse from chapter 44 and this shader.
4. Add a fifth pattern: a single dark stripe on the back. Hint: use the height.
5. Invent an animal that lives in a cave. Answer the four questions first.

## Files

- [animals-start.blend](/assets/blender/files/animals-start.blend): the elephant without a trunk, the sticks with the bird as a guide, and the dog.
- [animals.blend](/assets/blender/files/animals.blend): the four finished animals.
- [animals.glb](/assets/blender/files/animals.glb): for the viewer.

## Explain it yourself

Explain why the stripes of a zebra change direction when they reach the legs. Which number does the shader use in each place? Then think of a fish: which of the three numbers would it not need?
