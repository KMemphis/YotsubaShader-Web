---
title: Many different characters from a single base
summary: Mix faces with four numbers, make the hair follow them, and let the shader hand out the colors.
order: 43
part: Characters and creatures
---

**The problem:** your city needs people in the street. Making one person has taken you nine chapters. If you make fifty that way, you never finish. And if you copy the same one fifty times, it shows at once.

The solution is not to make people. You make **parts that combine**, and you combine them.

![Eight people with the same pieces](../../assets/blender/crowd-all.jpg)

## What makes two people look different?

Look at two strangers from far away. What do you notice first? Almost never the nose.

| From | What tells them apart | Who changes it |
| --- | --- | --- |
| Far away | Height, outline, colors | The clothes and the shader |
| A few meters | Hair, beard, age | Different pieces |
| Very close | Nose, jaw, eyes | The face |

That is why changing the face is not enough. And that is why each thing is solved in a different way.

**How many do you get?** With four features of the face and three values in each, you have 81 faces. With four hairstyles, 324. With three sets of clothes, 972. With six colors, 5832. The parts add up, but the people multiply.

## A face that keeps other faces

In chapter 41 you used a **Shape Key** to squeeze a waist. It keeps another position of the same vertices. A face can also keep another face.

There is one condition: the same vertices, in the same order. Vertex 200 has to be the tip of the nose in all of them. That is why our heads come from a single mesh, the one from chapter 38.

1. Open [faces-start.blend](/assets/blender/files/faces-start.blend). There are five heads: `Base` and another four.
2. Click the second one. With `Shift + click`, add the others. `Base` goes last: it is the one that receives.
3. In **Object Data Properties**, find **Shape Keys** and open the arrow on the right.
4. Choose **New from Objects**. Four keys appear with their names.
5. Delete the other four heads with `X`. They are no longer needed: `Base` keeps them inside.

![Four faces go into one](../../assets/blender/clips/c43-join.mp4)

**How are those four made?** Copy `Base`, enter **Sculpt Mode** and change the shape with **Grab**. Do not add or remove vertices: no **Remesh** and no **Dyntopo**.

## Mix

Each key has a **Value**. With `0`, it does nothing. With `1`, the face is the other one. In between, it is in between.

1. Choose `Child` and set **Value** to `1`. Then, to `0.35`.
2. Choose `Strong` and set `0.6`.
3. Choose `Nose` and set `0.45`.

![Three values make a new face](../../assets/blender/clips/c43-mix.mp4)

**What is it calculating?** For each vertex, it looks at how far the key is from the base. It multiplies that difference by the value and adds it. With several keys, it adds all the differences.

**And if I add too much?** Four keys at `1` are added whole, and the face breaks. A rule that works: the values should not go over `1.5` in total.

**Which keys are worth making?** The ones that change only one thing: nose, jaw, age. If a key changes everything at once, all the mixes look alike.

## The hair follows the head

Now the hair no longer fits. You could sculpt it for each face, but there is something better: **Surface Deform**. It ties each point of the hair to the part of the head that is closest to it.

1. Open [faces-keys.blend](/assets/blender/files/faces-keys.blend). It has the head with its keys and some hair.
2. Choose the hair and add the **Surface Deform** modifier.
3. Press the eyedropper of **Target** and click the head.
4. Press **Bind**.
5. Choose the head and move its values.

![The hair changes with the head](../../assets/blender/clips/c43-fit.mp4)

**When do you bind it?** With all the values at `0`. **Bind** keeps the distance there is at that moment. If you bind with the face changed, the hair will stay displaced forever.

**Does it work for clothes?** Yes. A collar, a hat or glasses are made once and tied. In our group, the girl's skirt is also the skirt of the two women.

## One copy, one person

1. With the head chosen, press `Shift + D`, `X` and type `0.26`.
2. Change its values.
3. Repeat with another one.

![Three people from the same base](../../assets/blender/clips/c43-copy.mp4)

**Why Shift + D and not Alt + D?** `Alt + D` makes a copy that shares the mesh, and the keys are in the mesh. If you change one face, all of them change.

**How do I choose the values?** Do not just pick them at random. First think of someone: "an older woman, short, who walks a lot". Then look for the numbers. Random is good for filling the background; the ones seen up close are decided by you.

## One number for each person

The color is missing. You could make one material per person, but that would be eight materials with eight textures. Instead, each vertex carries **one number** in the second UV:

| Number | Person | Piece |
| --- | --- | --- |
| `0` | 0 | Head |
| `6.5` | 0 | Skirt |
| `42` | 2 | Hair |
| `30.5` | 1 | Cape |

The sum is `person x 20 + piece`. The shader divides by 20: the whole part is the person, and what is left, the piece.

**How do you write that number?** As in chapter 39: in **UV Editing**, with the second map chosen, move the UVs of the whole person `20` to the right with `G`, `X`, `20`.

## With shaders: a die that remembers

The shader has one number and needs many answers: which skin?, which hair?, which skirt?

![The same number for everyone and one number for each](../../assets/blender/crowd-same.jpg)

**How do you get many answers from one number?** With `Dice(person, question)`. It mixes the two numbers and returns another one between 0 and 1. It looks random, but with the same person and the same question the result is always the same. Otherwise, people would change clothes in every frame.

**Can it choose any color?** No. If each piece takes just any color, the group looks like a bag of candy. Here there are three limits:

| Thing | Limit | Why |
| --- | --- | --- |
| Skin | One single number, the melanin | It moves red, green and blue at the same time, as in real skin |
| Hair | Depends on the skin and on the age | It avoids very strange mixes |
| Clothes | Six colors that go together | They look like they are from the same city |

Export as `crowd.glb` and create `People.cs`:

```csharp title="People.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Resources.Types;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace BlenderShaders;

public struct PeopleSettings
{
    public float Turn;       // ui: 0..1 default 0.1
    public float Seed;       // ui: 0..1 default 0.3
    public float Variety;    // ui: 0..1 default 1
    public float Vividness;  // ui: 0..1 default 0.55
    public float GrayHair;   // ui: 0..1 default 0.85
    public float Pattern;    // ui: 0..1 default 1
}

public class People : Scene
{
    [uniform, layout(0, 1)]
    protected PeopleSettings Settings;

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

    // It is 1 when the piece is of this kind and 0 in the others.
    protected static float Is(float kind, float number)
    {
        return step(abs(kind - number), 0.5f);
    }

    // The remainder of a division, always positive.
    protected static float Remainder(float a, float b)
    {
        return a - b * floor(a / b);
    }

    // The color of a thread by its number: 24 threads and it repeats.
    protected static vec3 CheckThread(float number, vec3 ground)
    {
        float i = Remainder(number, 24f);
        float dark = step(12f, i) * step(i, 19.5f);
        float line_ = step(5f, i) * step(i, 6.5f);
        vec3 color = mix(ground, ground * 0.22f, dark);
        return mix(color, new vec3(0.6f, 0.42f, 0.2f), line_);
    }

    // A direction written in the axes of the cloth (across, along, outwards), turned to the world.
    protected static vec3 FromClothToWorld(vec3 n, vec3 point, vec2 uv, vec3 local)
    {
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
        return (t * local.X + b * local.Y) * (signOf / size) + n * local.Z;
    }

    // The direction you baked, turned to the face that is being drawn.
    protected vec3 ReadNormal(vec3 n, vec3 point, vec2 uv)
    {
        vec3 map_ = Three(texture(NormalMap, uv)) * 2f - new vec3(1f, 1f, 1f);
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
        vec3 tilted = (t * map_.X - b * map_.Y) * (signOf / size);
        return normalize(tilted + n * map_.Z);
    }

    // A number between 0 and 1 for each person and each question. It is always the same one.
    protected float Dice(float person, float question)
    {
        float roll = floor(Settings.Seed * 20f + 0.5f);
        return Random(new vec3(person * 3.17f + 1f, question * 1.73f + 2f, roll * 0.61f + 3f));
    }

    // Six colors that go together. The number chooses one.
    protected static vec3 Palette(float number)
    {
        float i = floor(Saturate(number) * 5.99f);
        vec3 color = new vec3(0.05f, 0.15f, 0.19f);
        color = mix(color, new vec3(0.3f, 0.035f, 0.05f), Is(i, 1f));
        color = mix(color, new vec3(0.34f, 0.19f, 0.045f), Is(i, 2f));
        color = mix(color, new vec3(0.06f, 0.14f, 0.05f), Is(i, 3f));
        color = mix(color, new vec3(0.035f, 0.055f, 0.17f), Is(i, 4f));
        return mix(color, new vec3(0.17f, 0.045f, 0.14f), Is(i, 5f));
    }

    // Near 0, the color gets close to gray. At 1, it stays as it is.
    protected vec3 Vivid(vec3 color)
    {
        float gray = color.X * 0.3f + color.Y * 0.59f + color.Z * 0.11f;
        return mix(new vec3(gray, gray, gray), color * 1.25f, 0.25f + 0.75f * Settings.Vividness);
    }

    // 1. Skin: a single number, the melanin, moves the three channels at once.
    protected static vec3 SkinTone(float melanin)
    {
        return new vec3(pow(0.86f, 1f + melanin * 2.4f), pow(0.64f, 1f + melanin * 1.25f), pow(0.52f, 1f + melanin * 1.1f));
    }

    // 2. Hair depends on the skin: with a lot of melanin, it is almost always dark. With age, it loses its color.
    protected vec3 HairTone(float person, float melanin, float older, float lock_)
    {
        float light_ = Dice(person, 4f) * Saturate(1f - melanin * 0.5f);
        vec3 color = mix(new vec3(0.016f, 0.011f, 0.009f), new vec3(0.1f, 0.042f, 0.016f), smoothstep(0f, 0.35f, light_));
        color = mix(color, new vec3(0.42f, 0.24f, 0.09f), smoothstep(0.45f, 0.9f, light_));
        vec3 reddish = new vec3(0.33f, 0.075f, 0.018f);
        color = mix(color, reddish, step(0.8f, Dice(person, 5f)) * step(melanin, 1f));
        float faded = color.X * 0.4f + color.Y * 0.6f;
        color = mix(color, new vec3(faded, faded, faded), older * 0.8f);
        float grayLock = step(1f - Settings.GrayHair * older, lock_ * 0.98f + 0.01f);
        return mix(color, new vec3(0.4f, 0.39f, 0.375f), grayLock);
    }

    // 3. Clothes: each piece asks its own question. What is worn together shares the number.
    protected vec3 ClothesTone(float kind, float person)
    {
        vec3 main_ = Palette(Dice(person, 1f));
        vec3 accent = Palette(fract(Dice(person, 1f) + 0.17f + 0.66f * Dice(person, 2f)));
        vec3 shirt = mix(new vec3(0.72f, 0.68f, 0.6f), accent * 2.2f + new vec3(0.15f, 0.15f, 0.15f), step(0.55f, Dice(person, 3f)) * 0.5f);
        vec3 trousers = mix(new vec3(0.085f, 0.075f, 0.07f), new vec3(0.2f, 0.15f, 0.1f), Dice(person, 6f));
        vec3 leather = mix(new vec3(0.035f, 0.022f, 0.016f), new vec3(0.17f, 0.075f, 0.03f), Dice(person, 7f));
        vec3 color = Vivid(shirt);
        color = mix(color, Vivid(main_), max(Is(kind, 6f), Is(kind, 10f)));
        color = mix(color, Vivid(accent), max(max(Is(kind, 7f), Is(kind, 9f)), Is(kind, 4f)));
        color = mix(color, trousers, Is(kind, 8f));
        color = mix(color, leather * 0.8f + new vec3(0.02f, 0.02f, 0.025f), Is(kind, 11f));
        color = mix(color, leather, Is(kind, 12f));
        return mix(color, new vec3(0.8f, 0.5f, 0.18f), Is(kind, 13f));
    }

    // The ground: slabs with dark joints.
    protected static vec3 Slabs(vec3 P)
    {
        float row = floor(P.Z * 7f);
        float x = P.X * 5f + Remainder(row, 2f) * 0.5f;
        float sideX = abs(fract(x) - 0.5f);
        float sideY = abs(fract(P.Z * 7f) - 0.5f);
        float joint = smoothstep(0.455f, 0.485f, max(sideX, sideY));
        float stone = Random(new vec3(floor(x), row, 5f));
        vec3 color = new vec3(0.25f, 0.235f, 0.22f) * (0.7f + 0.35f * stone + 0.35f * Patches(P * 24f));
        return color * (1f - 0.65f * joint);
    }

    // The eye looks forward. The color of the iris also comes from a die.
    protected vec3 PaintEye(vec3 n, float person, float melanin)
    {
        float r = sqrt(n.X * n.X + n.Y * n.Y) / 0.5f;
        float light_ = Dice(person, 8f) * Saturate(1.1f - melanin * 0.55f);
        vec3 iris = mix(new vec3(0.07f, 0.03f, 0.014f), new vec3(0.1f, 0.2f, 0.25f), smoothstep(0.35f, 0.7f, light_));
        iris = iris * (1.5f - 0.9f * smoothstep(0.5f, 1f, r)) * smoothstep(0.36f, 0.44f, r);
        float edge = max(smoothstep(0.92f, 1.06f, r), step(n.Z, 0f));
        return mix(iris, new vec3(0.66f, 0.62f, 0.59f), edge);
    }

    [ShaderStage(Stage.Vertex)]
    public MeshPixel Vertex(MeshVertex vertex)
    {
        vec4 world = Data.World * new vec4(vertex.Position, 1f);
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
        vec3 eye = ToCamera(P);
        vec3 n = normalize(pixel.Normal);
        float turnAngle = Settings.Turn * 6.2832f;
        vec3 light = normalize(new vec3(sin(turnAngle), 0.6f, cos(turnAngle)));

        // 4. A single number says who it is and which piece it is: 20 per person, plus the kind.
        float number = pixel.Sides.X + 0.001f;
        float who = floor(number / 20f);
        float kind = floor(number - who * 20f);
        float person = who * Settings.Variety;
        float older = step(5.5f, who);
        float isHead = Is(kind, 0f);
        float isEye = Is(kind, 1f);
        float isHair = Is(kind, 2f);
        float isSkin = max(isHead, Is(kind, 3f));
        float isGround = Is(kind, 14f);

        // 5. The hair has missing strands at the sides and at the tips, as in chapter 40.
        vec2 strip = new vec2(pixel.Uv.X, 1f - pixel.Uv.Y);
        float lock_ = pixel.Sides.Y;
        float chance = Patches(new vec3(strip.X * 22f, lock_ * 57f, strip.Y * 1.5f));
        float side = abs(strip.X - 0.5f) * 2f * step(strip.X, 1.01f);
        float missing = max(smoothstep(0.35f, 1.05f, side), smoothstep(0.45f, 1.05f, strip.Y));
        if (isHair > 0.5f && chance < missing - 0.02f)
        {
            discard();
        }

        // 6. The relief of the map is only for the heads.
        vec3 fine = ReadNormal(n, P, pixel.Uv);
        vec3 twoSided = n * mix(-1f, 1f, step(0f, dot(n, eye)));
        n = normalize(mix(twoSided, fine, isHead));
        float open = mix(pixel.Color.Y, pixel.Color.W, isHair);

        float melanin = 0.35f + 2.9f * Dice(person, 0f);
        vec3 skin = SkinTone(melanin);
        vec3 blush = new vec3(skin.X * 0.98f, skin.Y * 0.5f, skin.Z * 0.5f);
        vec3 lip = new vec3(skin.X * 0.8f, skin.Y * 0.38f, skin.Z * 0.44f);
        vec3 face = mix(skin, blush, pixel.Color.X * 0.55f);
        face = mix(face, lip, pixel.Color.W * 0.75f);
        skin = mix(skin, face, isHead);

        // 7. The cloth: checks on the skirt, and stripes or squares on the rest, with each person's color.
        vec2 threads = new vec2(pixel.Uv.X, 1f - pixel.Uv.Y) / 0.0042f;
        vec2 which = floor(threads);
        vec3 cloth = ClothesTone(kind, person);
        vec3 checkX = CheckThread(which.X, cloth);
        vec3 checkY = CheckThread(which.Y, cloth);
        vec3 checks = (checkX + checkY) * 0.5f;
        float withChecks = Is(kind, 6f) * step(0.35f, Dice(person, 9f));
        float withStripes = Is(kind, 8f) * step(0.5f, Dice(person, 10f)) * step(10.5f, Remainder(which.X, 12f));
        float withSquares = Is(kind, 9f) * step(0.5f, Remainder(floor(which.X / 8f) + floor(which.Y / 8f), 2f)) * step(0.5f, Dice(person, 11f));
        cloth = mix(cloth, checks, withChecks * Settings.Pattern);
        cloth = mix(cloth, cloth * 1.7f + new vec3(0.04f, 0.04f, 0.04f), withStripes * Settings.Pattern);
        cloth = mix(cloth, cloth * 0.6f, withSquares * Settings.Pattern);

        vec3 color = mix(cloth, skin, isSkin);
        color = mix(color, PaintEye(n, person, melanin), isEye);
        vec3 hair = HairTone(person, melanin, older, lock_) * (0.75f + 0.6f * chance);
        color = mix(color, hair, isHair);
        color = mix(color, Slabs(P), isGround);

        // 8. The same light for everything. Skin lets red pass into the shade, and hair shines in a band.
        float facing = dot(n, light);
        float soft_ = Saturate((facing + 0.2f) / 1.2f);
        float red = Saturate((facing + 0.38f) / 1.38f);
        float shade = 0.2f + 0.8f * open;
        vec3 direct = mix(new vec3(soft_, soft_, soft_), new vec3(red, soft_, soft_), isSkin) * shade * 1.2f;
        vec3 sky = new vec3(0.26f, 0.28f, 0.35f) * ((0.65f + 0.35f * n.Y) * open * open);
        vec3 halfway = normalize(light + eye);
        float front = Saturate(dot(n, halfway));
        vec3 strand = normalize(Three(pixel.Color) * 2f - new vec3(1f, 1f, 1.001f));
        float cross_ = dot(strand, halfway);
        float band = pow(sqrt(max(1f - cross_ * cross_, 0f)), 45f) * isHair * open;
        float hard = max(Is(kind, 12f), Is(kind, 13f));
        float shine = pow(front, 40f) * (0.25f * hard + 0.07f * isSkin) + pow(front, 400f) * 1.6f * isEye;
        float rim = pow(1f - Saturate(dot(n, eye)), 3f) * (1f - isEye) * (1f - isGround);
        vec3 result = color * (direct + sky) + (color * 1.5f + new vec3(0.06f, 0.06f, 0.06f)) * (band + rim * 0.5f * shade * soft_) + new vec3(1f, 0.96f, 0.9f) * (shine * shade);
        result = result * 1.35f / (result * 0.55f + new vec3(1f, 1f, 1f));
        return new vec4(pow(result, new vec3(0.4545f, 0.4545f, 0.4545f)), 1f);
    }
}
```

**Why are the waistcoat and the gloves the same?** They ask the same question. People dress like that: they repeat a color. Two pieces that share the number look chosen.

**How much does it cost?** The whole group is a single shader and a single texture. In a game, besides, each piece is stored once and drawn many times. You will do it in chapter 63.

![The same people with another two seeds](../../assets/blender/crowd-seeds.jpg)

### Look at it

1. Choose **People** and drag `crowd.glb`.
2. Lower **Variety** to `0`. Everyone gets the same rolls. What still tells them apart?
3. Go back to `1` and move **Seed**. Each value is another group.
4. Lower **Vividness** to `0`. It looks like a gray day.
5. Lower **GrayHair** to `0` and look at the older ones.
6. Lower **Pattern** to `0`. With no checks or stripes, the clothes look more alike.

![Variety, seed and vividness](../../assets/blender/en/see-crowd.mp4)

![The faces up close](../../assets/blender/crowd-near.jpg)

## Common mistakes

| What you see | Why | How to fix it |
| --- | --- | --- |
| **New from Objects** does not create the key | The meshes do not have the same vertices | Always start from a copy of the base |
| The face explodes into spikes | Same number of vertices, another order | The same: copy the base and only move it |
| The hair stays far from the head | You bound it with the face changed | **Unbind**, values at `0`, **Bind** |
| You change one face and all of them change | You copied with `Alt + D` | **Object** ▸ **Relations** ▸ **Make Single User** |
| They all look like siblings | Only the face changes | First change the height, the hair and the clothes |
| The group looks like a rainbow | The palette is too free | Fewer colors, and pieces that share a number |

## Challenges

1. Make a key that changes only the ears. How much do you notice it from far away?
2. Change the palette: a city of fishermen. Which six colors would they wear?
3. Add a die that decides whether the trousers have a color. Hint: another question, another number.
4. Make two people dress the same because they are sisters, without changing their faces.
5. Invent someone with one sentence and look for their four values.

## Files

- [faces-start.blend](/assets/blender/files/faces-start.blend): the five heads.
- [faces-keys.blend](/assets/blender/files/faces-keys.blend): the head with its keys and the hair.
- [crowd.blend](/assets/blender/files/crowd.blend): the eight people.
- [crowd.glb](/assets/blender/files/crowd.glb): for the viewer.

## Explain it yourself

You have to make a forest with a hundred different trees. Which parts would you make? What would you decide with a number, and what would you not? Explain what would make the copy show.
