---
title: Mixed creatures and beings of wood and water
summary: A faun, a wooden guardian and a being of water. How to join two bodies without a visible seam and how to make a material look alive.
order: 47
part: Characters and creatures
---

**The problem:** you have a person and you have a goat. You want a faun. You stick the two halves together and it looks like a broken doll: you see the edge, the waist does not fit and the fur starts suddenly, like a pair of trousers.

A being that does not exist is only believable if each part answers a question that does have an answer. In this chapter you make three: one of two animals, one of wood and one of water.

![A faun, a guardian and a being of water](../../assets/blender/mixed-three.jpg)

## Four questions before you mix

| Question | Faun | Guardian | Being of water |
| --- | --- | --- | --- |
| Which two things does it join? | Person and goat | Person and tree | Person and wave |
| Where does one change into the other? | At the waist | Nowhere: it is all wood | From the hips down |
| What holds it up? | Two goat legs | Roots | The pond |
| What is left of the person? | Face, chest and hands | The pose and the eyes | The outline |

**Why decide where it changes?** Because the place tells how it moves. If the faun changed at the knees, it would walk like a person in boots. It changes at the waist, and that is why it jumps like a goat.

**Why keep something of a person?** The player looks for a face and hands to understand what the character feels. The stranger the body is, the clearer the gesture has to be.

## The faun: join two halves

The legs are the ones of chapter 44, standing on two. The heel is halfway up the leg and the knee looks forward.

1. Open [mixed-start.blend](/assets/blender/files/mixed-start.blend). It is in the `Halves` collection.
2. Choose `Person` and lower it with `G`, `Z`, `-0.24`. The two halves have to go a few centimeters into each other.
3. Add `Goat` with `Shift + click` and join them with `Ctrl + J`.
4. In **Object Data Properties**, open **Remesh**. Set **Voxel Size** to `0.007` and press **Voxel Remesh**.
5. Change to **Sculpt Mode**. Hold `Shift` and move the brush along the waist.
6. Turn around and repeat it at the back.

![From two halves to one body](../../assets/blender/clips/c47-join.mp4)

**What does Ctrl + J do?** It puts them in the same object, but they are still two meshes that cross each other. The **Remesh** deletes what is inside and leaves a single skin outside.

**And if the widths do not match?** Fix it before you join. The hips of the goat have to measure almost the same as the waist of the person. Smoothing works for a step of one centimeter, not of five.

## Where does the fur start?

The shape is already one. Now the skin is missing. You need a number that says how much animal there is at each point: `0` is person and `1` is goat.

1. Show the `Mask` collection and choose `Faun`. Change to **Weight Paint**.
2. Press `F3` and search for **Weight Gradient**.
3. Drag from the hips to just above the waist. It is red below and blue above.
4. The hands have turned red too, because they hang at the same height. Set **Weight** to `0` and erase them.

![A gradient from the hips to the waist](../../assets/blender/clips/c47-mask.mp4)

**Why a gradient and not a line?** No animal has a line where its hair starts. First there is short, sparse hair, then it gets longer and thicker. The number in between keeps that area.

**And the ears?** They are goat ears, but they come out of a human face. They have `0` next to the head and `0.3` in the rest. That gives them short hair.

**How does it get to the shader?** Like the hair length of chapter 46. Here it goes in the first UV, because the skin of the faun does not use any image.

## The guardian: a body of branches

This one is not joined: it grows. You start with a stick person and you add branches where a tree would have them.

1. Show the `Guardian` collection. Add the **Skin** and **Subdivision Surface** modifiers.
2. Press `Tab` and then `A`. With `Ctrl + A` and `0.28`, the sticks get thinner.
3. Make the trunk wider: choose a point of the back, `Ctrl + A` and a number larger than `1`.
4. Choose a foot and press `E` to pull out a root. Do it twice, in different directions.
5. Pull two fingers out of each hand.
6. Turn off **Clipping** in **Mirror**. Now you can pull branches out of the head to the sides.
7. Make each tip thinner with `Ctrl + A`.

![From sticks to guardian](../../assets/blender/clips/c47-sticks.mp4)

**Why turn off Clipping?** It holds everything that touches the center. That is useful in the trunk, but it does not let a branch go from the head to one side.

**When does it look like a tree and not a painted person?** When nothing is fully symmetrical, the tips split and the feet do not have toes but roots. In the finished model, the beard is made of roots too.

**And the bark?** It is made of grooves that go down the trunk. You sculpt them with **Crease Sharp**. The number that says how deep each point is gets saved for the shader: that is where it is dark, and that is where the sap will shine.

## The being of water: balls that melt together

Water has no skeleton and no edges. For that there is an object that is not a mesh: **Metaball** (a ball that melts into others).

1. Add a `metaball ball`.
2. In its properties, lower **Resolution Viewport** to `0.08`.
3. Copy it with `Shift + D`, raise it with `Z` and make it smaller with `S`. It sticks to the first one.
4. Repeat: one more for the head and two for an arm.
5. Copy one more and move it away. When it is close, it pulls the other one. When it goes away, it lets go: it is a drop.

![Close, they join; far, they let go](../../assets/blender/clips/c47-drops.mp4)

**How does it know when to join?** Each ball has a strength that goes down with the distance. Blender adds the strengths of all of them and puts the skin where the sum reaches **Influence Threshold**. Between two close balls, the sum gets there sooner.

**And to sculpt the details?** With the menu **Object** ▸ **Convert** ▸ **Mesh**, you turn it into a mesh. The three streams that climb the body are tubes made with curves, joined with **Remesh**.

**Why does it not have a full face?** Water moves and would erase the details. Two hollows for the eyes and the bump of the nose are enough.

## With shaders: three living materials

| Being | What makes it alive | Which data it uses |
| --- | --- | --- |
| Faun | The hair starts little by little | How much animal there is |
| Guardian | The leaves sprout and the sap beats | The turn of each leaf, how deep |
| Water | The surface flows down and lets you see through | The thickness |

**How do you break the line of the fur?** Add a noise to the number before you compare it. Where the noise is high, the fur climbs a little. Where it is low, you see the skin. You get locks, not a border.

**How does a leaf sprout?** Each one has a turn: low near the shoulders, high at the top. The control goes through the turns. When it reaches its own, the leaf grows from its stem.

**How do you make water without transparency?** The shader cannot see what is behind. What it does is imagine it. It bends the view with `refract` and asks which color the sky or the ground has in that direction. Then it tints it.

**Why does thickness matter?** A glass of water is transparent and a lake is blue. A finger of the being of water lets almost everything through. The chest, almost nothing. Blender measured it inwards, as in the skin of chapter 39.

Export as `mixed.glb` and create `Creatures.cs`:

```csharp title="Creatures.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace BlenderShaders;

public struct CreatureSettings
{
    public float Turn;        // ui: 0..1 default 0.08
    public float Blend;       // ui: 0..1 default 0.5
    public float HairLength;  // ui: 0..1 default 0.5
    public float Sprout;      // ui: 0..1 default 1
    public float Moss;        // ui: 0..1 default 0.45
    public float Sap;         // ui: 0..1 default 0.25
    public float Flow;        // ui: 0..1 default 0.5
    public float Clearness;   // ui: 0..1 default 0.6
    public vec4 FurColor;     // ui: color default 0.2,0.105,0.05
    public vec4 LeafColor;    // ui: color default 0.16,0.34,0.05
    public vec4 WaterColor;   // ui: color default 0.02,0.22,0.3
}

public class Creatures : Scene
{
    [uniform, layout(0, 1)]
    protected CreatureSettings Settings;

    protected const float Meter = 0.50000f;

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

    // 1. How much animal there is here. Blender saved a smooth number; a noise made of locks breaks the line.
    protected float HowMuchAnimal(float painted, vec3 meters)
    {
        float locks = Patches(new vec3(meters.X * 46f, meters.Y * 46f, meters.Z * 13f));
        float wide = 0.02f + 0.55f * Settings.Blend;
        float edge = painted + (locks - 0.5f) * wide;
        return smoothstep(0.24f - 0.2f * Settings.Blend, 0.3f + 0.25f * Settings.Blend, edge) * step(0.005f, painted);
    }

    // 2. The layers of chapter 46. The length comes from the same number: where there is little animal, the hair is short.
    protected vec3 MoveOut(vec3 normal, vec3 strand, vec3 point, float hairLength, float layer)
    {
        float meters = hairLength * 0.03f * (0.2f + 1.6f * Settings.HairLength);
        float wave = sin(Data.Time * 2f + point.X * 9f) * 0.12f;
        vec3 bend = strand * (0.85f * layer) + new vec3(wave, 0f, wave) * layer;
        return (normal * 0.5f + bend) * (meters * layer * Meter);
    }

    protected static float HasHair(vec3 root, float layer)
    {
        vec3 p = root * 360f;
        vec3 cell = floor(p);
        float random = Random(cell);
        vec3 center = new vec3(0.3f + 0.4f * random, 0.3f + 0.4f * fract(random * 7.7f), 0.3f + 0.4f * fract(random * 13.3f));
        float reach = 0.45f + 0.55f * fract(random * 31.7f);
        float thick = 0.62f * (1f - 0.75f * layer / reach);
        return step(length(fract(p) - center), thick) * step(layer, reach);
    }

    // 3. The surface of the water: waves that go down. It returns how much a point rises or falls.
    protected float Waves(vec3 meters)
    {
        float down = Data.Time * (0.1f + 0.9f * Settings.Flow);
        float turnAngle = atan(meters.Z - 0.200f, meters.X - 1.050f);
        float long_ = sin(turnAngle * 3f + meters.Y * 15f + down * 4f);
        float short_ = sin(meters.X * 31f + meters.Y * 12f + down * 5f) * sin(meters.Z * 27f - meters.Y * 17f - down * 3f);
        return long_ * 0.35f + short_ * 0.4f;
    }

    // 4. What the water reflects: a light sky above, the ground below and a band of light in between.
    protected static vec3 Around(vec3 towards)
    {
        float high = towards.Y * 0.5f + 0.5f;
        vec3 ground = new vec3(0.06f, 0.075f, 0.05f);
        vec3 sky = mix(new vec3(0.62f, 0.72f, 0.8f), new vec3(0.1f, 0.24f, 0.5f), smoothstep(0.5f, 1f, high));
        return mix(ground, sky, smoothstep(0.42f, 0.54f, high));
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
        float isBody = Is(kind, 0f);
        float isLeaf = Is(kind, 7f);
        float isWater = Is(kind, 8f);
        vec2 uv = new vec2(vertex.Uv.X, 1f - vertex.Uv.Y);
        vec3 read_ = Three(vertex.Color) * 2f - new vec3(1f, 1f, 1.001f);
        vec3 strand = normalize(read_);

        vec3 place = vertex.Position;
        place = place + MoveOut(vertex.Normal, strand, place, (number - kind) / 0.9f, other) * isBody;

        // 5. The leaves come out from bottom to top. Each one waits for its turn and grows from its stem.
        float turn = other * 0.75f + (number - 7f) * 0.15f;
        float grow = smoothstep(turn, turn + 0.14f, Settings.Sprout * 1.05f);
        place = place - strand * (uv.Y * 0.1f * (1f - grow) * Meter * isLeaf);
        float sway = sin(Data.Time * 1.9f + place.X * 7f + number * 40f) * 0.008f * uv.Y * isLeaf;
        place = place + new vec3(sway, sway * 0.4f, 0f) * Meter;

        // 6. The water really moves: the mesh goes up and down with the waves. Near the ground it moves more.
        float wave = Waves(place / Meter) * 0.016f * Settings.Flow * (1f - 0.6f * uv.Y);
        place = place + vertex.Normal * (wave * Meter * isWater);

        vec4 world = Data.World * new vec4(place, 1f);
        MeshPixel pixel;
        pixel.Screen = Data.ViewProjection * world;
        pixel.Point = Three(world);
        pixel.Normal = Three(Data.World * new vec4(vertex.Normal, 0f));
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
        float rest = Saturate((pixel.Sides.X - kind) / 0.9f);
        float other = pixel.Sides.Y;
        vec2 uv = pixel.Uv;
        float open = pixel.Color.W;
        float isBody = Is(kind, 0f);
        float isHair = Is(kind, 2f);
        float isWood = Is(kind, 6f);
        float isLeaf = Is(kind, 7f);
        float isWater = Is(kind, 8f);
        vec3 meters = P / Meter;
        vec3 n = normalize(pixel.Normal);
        vec3 read_ = Three(pixel.Color) * 2f - new vec3(1f, 1f, 1.001f);
        vec3 strand = normalize(read_);

        // 7. From human to goat: the skin layer stays whole and the ones above lose what is not hair.
        float layer = other * isBody;
        vec3 root = (P - MoveOut(n, strand, P, rest, layer)) / Meter;
        float animal = HowMuchAnimal(uv.X, root);
        float missing = step(HasHair(root, layer), 0.5f) + step(animal, layer * 0.9f + 0.05f);
        float lock_ = Patches(new vec3(uv.X * 11f, other * 57f, uv.Y * 1.5f));
        float side = abs(uv.X - 0.5f) * 2f;
        float tip = max(smoothstep(0.55f, 1.05f, side), smoothstep(0.55f, 1.05f, uv.Y));
        float grow = smoothstep(other * 0.75f + rest * 0.135f, other * 0.75f + rest * 0.135f + 0.14f, Settings.Sprout * 1.05f);
        if ((isBody > 0.5f && layer > 0.01f && missing > 0.5f) || (isHair > 0.5f && lock_ < tip - 0.02f) || (isLeaf > 0.5f && grow < 0.04f))
        {
            discard();
        }

        float facing = mix(-1f, 1f, step(0f, dot(n, eye)));
        n = mix(n, n * facing, max(isHair, isLeaf));

        // 8. Skin and hair. Where the hair starts, the skin gets a bit darker: that way it does not look like trousers.
        vec3 hairTone = Three(Settings.FurColor);
        float cell = Random(floor(root * 360f));
        vec3 skin = new vec3(0.5f, 0.285f, 0.19f) * (0.92f + 0.16f * Patches(meters * 24f));
        float fuzz = smoothstep(0.0f, 0.3f, uv.X) * 0.45f;
        skin = mix(skin, hairTone * 1.4f, fuzz);
        vec3 fur = hairTone * ((0.4f + 0.95f * layer) * (0.75f + 0.5f * cell) * (0.8f + 0.5f * Patches(root * 7f)));
        vec3 body = mix(skin, fur, animal);
        vec3 curl = hairTone * ((0.3f + 0.7f * uv.Y) * (0.7f + 0.6f * lock_) * 0.75f);

        // 9. The clothes: two threads that cross.
        float weave = (sin(meters.X * 900f) * 0.5f + 0.5f) * 0.3f + (sin(meters.Y * 900f) * 0.5f + 0.5f) * 0.3f + 0.6f;
        vec3 cloth = mix(new vec3(0.07f, 0.14f, 0.1f), new vec3(0.42f, 0.085f, 0.05f), smoothstep(0.4f, 0.6f, rest)) * weave;
        vec3 horn = mix(new vec3(0.05f, 0.04f, 0.035f), new vec3(0.3f, 0.24f, 0.17f), smoothstep(0.4f, 0.6f, rest) * (1f - 0.7f * uv.X));

        // 10. The wood: dark bark in the grooves, moss where the surface looks up and sap inside the cracks.
        float groove = smoothstep(0.42f, 0.85f, uv.X);
        float grain = Patches(new vec3(meters.X * 60f, meters.Y * 8f, meters.Z * 60f));
        vec3 bark = new vec3(0.2f, 0.13f, 0.08f) * (0.55f + 0.9f * grain) * (1f - 0.72f * groove);
        float damp = n.Y * 0.55f + 0.5f * Patches(meters * 8f) + 0.25f * (1f - uv.Y);
        float moss = smoothstep(0.95f - 0.75f * Settings.Moss, 1.1f - 0.75f * Settings.Moss, damp) * step(0.01f, Settings.Moss);
        vec3 green = new vec3(0.1f, 0.17f, 0.025f) * (0.6f + 0.8f * Patches(meters * 70f));
        vec3 wood = mix(bark, green, moss);
        float pulse = 0.5f + 0.5f * sin(meters.Y * 7f - Data.Time * 2.2f);
        vec3 sap = new vec3(1f, 0.55f, 0.1f) * (smoothstep(0.66f, 0.95f, uv.X) * pulse * pulse * Settings.Sap * 3f * isWood);

        // 11. The leaf: a light vein, and another color if it is young.
        float vein = smoothstep(0.1f, 0.03f, side) + 0.35f * smoothstep(0.75f, 1f, sin(uv.Y * 40f - side * 9f));
        vec3 leaf = Three(Settings.LeafColor) * (0.65f + 0.6f * rest + 0.5f * vein);
        leaf = mix(new vec3(0.5f, 0.42f, 0.09f), leaf, smoothstep(0.3f, 1f, grow));

        // 12. The water. First the normal: it leans as the waves change on each side.
        float step_ = 0.006f;
        float here = Waves(meters);
        vec3 change = new vec3(Waves(meters + new vec3(step_, 0f, 0f)) - here, Waves(meters + new vec3(0f, step_, 0f)) - here, Waves(meters + new vec3(0f, 0f, step_)) - here);
        vec3 ripple = normalize(n - change * (1.6f * (0.25f + Settings.Flow)));
        float front = Saturate(dot(ripple, eye));
        float reflection = 0.03f + 0.97f * pow(1f - front, 4f);
        vec3 mirrored = reflect(eye * -1f, ripple);
        vec3 bent = refract(eye * -1f, ripple, 0.75f);

        // 13. What you see through it: the bent background, tinted by how thick the water is there.
        float thickness = 1f - uv.X;
        thickness = mix(thickness, 0.45f, Is(kind, 8f) * step(0.9f, rest));
        vec3 tint = Three(Settings.WaterColor) * 1.5f + new vec3(0.02f, 0.03f, 0.03f);
        float through = exp(-thickness * (4.5f - 4f * Settings.Clearness));
        vec3 inside = mix(tint, Around(bent) * (tint * 1.2f + new vec3(0.35f, 0.4f, 0.4f)), through);
        vec3 water = mix(inside, Around(mirrored), reflection);
        float foam = smoothstep(0.1f, 0.0f, meters.Y + 1.1841f - 0.045f) * smoothstep(0.45f, 0.7f, Patches(new vec3(meters.X * 38f, Data.Time * 0.8f, meters.Z * 38f)));
        water = mix(water, new vec3(0.75f, 0.83f, 0.85f), foam * 0.8f);

        float soil = Patches(meters * 7f) * 0.6f + Patches(meters * 29f) * 0.4f;
        vec3 ground = mix(new vec3(0.12f, 0.15f, 0.045f), new vec3(0.24f, 0.18f, 0.1f), smoothstep(0.35f, 0.65f, soil)) * (0.6f + 0.6f * soil);
        ground = mix(ground, new vec3(0.3f, 0.29f, 0.27f) * (0.6f + 0.6f * soil), smoothstep(0.4f, 0.6f, rest));

        vec3 color = body * isBody + curl * isHair + cloth * Is(kind, 3f) + horn * Is(kind, 5f) + wood * isWood + leaf * isLeaf + ground * Is(kind, 9f);
        float sideSign = other * 2f - 1f;
        vec3 looks = normalize(new vec3(sideSign * 0.12f, 0.03f, 1f));
        color = color + PaintEye(n, looks, new vec3(0.55f, 0.3f, 0.06f), 0.3f) * Is(kind, 1f);
        vec3 ember = new vec3(1.6f, 1f, 0.25f) * (smoothstep(0.2f, 0.9f, dot(n, eye)) * (0.5f + 2f * Settings.Sap) * Is(kind, 10f));

        // 14. The light of what is not water. Skin and leaves let a little through.
        float softness = isBody * (1f - animal) * 0.25f + isLeaf * 0.35f + 0.1f;
        float light_ = Saturate((dot(n, light) + softness) / (1f + softness));
        float shade = 0.15f + 0.85f * open;
        vec3 direct = new vec3(1.25f, 1.2f, 1.1f) * (light_ * shade);
        vec3 ambient = new vec3(0.27f, 0.31f, 0.38f) * ((0.6f + 0.4f * n.Y) * open);
        vec3 halfway = normalize(light + eye);
        float cross_ = dot(normalize(strand + n * (0.3f * (cell - 0.5f))), halfway);
        float thread_ = pow(sqrt(max(1f - cross_ * cross_, 0f)), 24f) * light_ * (isHair * 0.7f + isBody * animal * layer * 0.45f);
        float polish = pow(Saturate(dot(n, halfway)), 30f) * (Is(kind, 5f) * 0.25f + isLeaf * 0.15f + isBody * (1f - animal) * 0.08f) + pow(Saturate(dot(n, halfway)), 260f) * Is(kind, 1f);
        vec3 result = color * (direct + ambient) + (color * 1.6f + new vec3(0.02f, 0.02f, 0.02f)) * thread_ + new vec3(polish, polish, polish) * shade;
        result = result + sap + ember;

        // 15. Water has no shade of its own: it only reflects, lets you see through and shines.
        float sparkle = pow(Saturate(dot(ripple, halfway)), 180f) * 2.2f;
        vec3 wet = water * (0.75f + 0.25f * open) + new vec3(sparkle, sparkle, sparkle);
        result = mix(result, wet, isWater);
        result = result * 1.35f / (result * 0.55f + new vec3(1f, 1f, 1f));
        return new vec4(pow(result, new vec3(0.4545f, 0.4545f, 0.4545f)), 1f);
    }
}
```

**Why does the edge of the water reflect more?** Look at a lake: at your feet you see the bottom and far away you see the sky. The more you look from the side, the more it reflects. On a figure, that happens along the whole edge.

**Why does the skin get darker before the fur?** In the area in between there are hairs so short that you do not see them one by one. You only notice that the skin changes its tone. Without that step, the fur looks glued on.

![The waist and the ears: skin that turns into fur](../../assets/blender/mixed-faun.jpg)

### Look at it

1. Choose **Creatures** and drag `mixed.glb`.
2. Get close to the waist of the faun. Set **Blend** to `0` and then to `1`.
3. Go to the guardian. Lower **Sprout** to `0` and raise it slowly. Which leaves come out first?
4. Lower **Moss** to `0` and raise **Sap** to `1`. Now it looks dangerous.
5. Go to the being of water. Raise **Flow** to `1` and look at the chest.
6. Move **Clearness**. Which part changes the most?
7. Change **WaterColor** to a dark green. Which place does it come from?

![Fur, leaves, sap and water](../../assets/blender/en/see-mixed.mp4)

![The same guardian, in winter and in spring](../../assets/blender/mixed-wood.jpg)

![Dense water and clear water](../../assets/blender/mixed-water.jpg)

## Common mistakes

| What you see | Why | How to fix it |
| --- | --- | --- |
| A step at the waist | The widths do not match | Adjust the hips before you join |
| The halves are still separate | They do not cross | Push them in further and repeat the **Remesh** |
| The hands have fur | The gradient touches them too | **Weight** `0` and erase them |
| The branches go straight up | **Clipping** holds them | Turn it off in **Mirror** |
| The metaball has big faces | The resolution is low | Lower **Resolution Viewport** |
| The water looks like blue plastic | There is no reflection at the edge | Use the view and the normal to mix |

## Challenges

1. Make a mermaid: where does the body change and with which data?
2. Join the torso of the person with the horse of chapter 44.
3. Make a stone guardian. What changes in the shape and what in the shader?
4. Add **Autumn**: the leaves turn orange and the last ones fall.
5. Turn the being of water into one of fire. Which way do the waves go?

## Files

- [mixed-start.blend](/assets/blender/files/mixed-start.blend): the two halves, the faun to paint and the sticks of the guardian.
- [mixed.blend](/assets/blender/files/mixed.blend): the three finished beings.
- [mixed.glb](/assets/blender/files/mixed.glb): for the viewer.

## Explain it yourself

Invent a being that joins a person with something that is not an animal. Answer the four questions from the beginning. Then explain which number you would save on each vertex and what the shader would do with it.
