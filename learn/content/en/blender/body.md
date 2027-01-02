---
title: Anatomy and age
summary: Measure a body in heads, make it with sticks and give it volume with Skin. Then change three measures to make it six years old. The shader goes over five people and shows their bones.
order: 35
part: Characters and creatures
---

**The problem:** you make an adult and it looks good. You need a child, so you scale the adult to half. The result is not a child: it is an adult very far away. What is missing?

A child is not a small adult. Their head is almost as big as yours, their legs are short and their shoulders, narrow. People are recognized by **the relation between the parts**, not by their size. Today you will measure that relation.

![Five people: six years old, eleven years old, a woman, a man and an old man](../../assets/blender/body-people.jpg)

## The head is the ruler

What do you measure a body with? Meters do not work, because each person has a different height. Use their own head.

| Person | Height | Heads tall |
| --- | --- | --- |
| Six years old | 1.12 m | 5.3 |
| Eleven years old | 1.42 m | 6.1 |
| Woman | 1.68 m | 7.1 |
| Man | 1.80 m | 7.4 |
| Old man | 1.70 m | 7 |

![Each band is one head](../../assets/blender/body-heads.jpg)

**What does the table show?** When someone grows, the body gets much longer and the head very little. The fewer heads someone measures, the younger they look.

With the same ruler you can place the rest. These measures are for an adult:

| Part | Where it falls |
| --- | --- |
| Chin | 1 head from the top |
| Middle of the chest | 2 |
| Belly button | 3 |
| Where the legs start | 4, almost half |
| Knees | 5.5 |
| Wrists, with the arms down | At the height of the hip |

## Make the ruler

1. Add a `mesh cube` of `0.18` × `0.2` × `0.24` meters, at a height of `1.68`. It is the head of a man of 1.80.
2. Press `Alt + D`, `Z`, `-0.24`.
3. Press `Shift + R` six times. It repeats the last step.

![Seven and a half heads down to the floor](../../assets/blender/clips/c35-ruler.mp4)

The last head sinks into the floor. That is why people say that an adult measures seven and a half heads.

## First, the sticks

Before giving volume, decide where the body bends: neck, shoulder, elbow, wrist, hip, knee and ankle.

1. Put the ruler behind and change its display to **Wire**, so that it does not cover anything.
2. Add a cube and call it `Body`. Go in with `Tab` and join everything with `M`, **At Center**. A single vertex is left.
3. Raise it with `G`, `Z`, `0.98`. It is the hip.
4. Press `E`, `Z` and these numbers, one each time: `0.2`, `0.24`, `0.1`, `0.08` and `0.16`. You reach the top of the head.
5. Go back to the hip and extrude the leg: hip, knee, ankle and tip of the foot.
6. From the chest, extrude the arm: shoulder, elbow, wrist and hand.
7. Go out and add a **Mirror** modifier.

![A vertex becomes a stick person](../../assets/blender/clips/c35-stick.mp4)

To write a movement on the three axes, press `E`, the first number, `Tab`, the second one, `Tab` and the third one.

**Why aren't the arms next to the body?** Because later they will have to move. With the arms halfway, the shoulder is in the middle between up and down, and it deforms less both ways.

**Why does the knee go a bit forward?** So that it is known which way it bends. In chapter 51 Blender will bend the leg by itself, and it needs that hint.

## Then, the volume

1. Add a **Skin** modifier. Each stick becomes a box.
2. Go in with `Tab`, select everything and press `Ctrl + A`, `0.32`. That shortcut changes the thickness.
3. Go out and press `Ctrl + 2`. Go in again.
4. Widen the chest: `Ctrl + A`, `X`, `2.1`. Then the hip, `1.7`, and the waist, `1.5`.
5. Give the head `1.5` and the neck `0.85`.
6. Give the thighs `1.4` and make elbows, wrists and hands thinner with `0.62`.

![The thickness of each vertex](../../assets/blender/clips/c35-skin.mp4)

**Why the chest only in X?** The chest is wide and flat. If you make it fatter on all the axes, a barrel comes out.

**Why not sculpt already?** Because here changing a proportion is moving one vertex. After sculpting, it is deforming thousands.

## The same person, six years old

1. Copy the body with `Shift + D`, `X`, `1.15`. Call it `Child`.
2. Press `S`, `0.62`. It is as tall as a child, but it looks like an adult far away.
3. Go in with `Tab`. Choose the two vertices of the head and make it bigger with `Ctrl + A`, `1.35`. Raise it `0.03`.
4. Choose the vertices of the hip and lower them `0.04`. The legs get shorter.
5. Choose the shoulder and bring it in with `G`, `X`, `-0.03`.

![Three changes and it is not an adult anymore](../../assets/blender/clips/c35-age.mp4)

| Change | What it tells |
| --- | --- |
| Bigger head | Young |
| Shorter legs | Young |
| Narrower shoulders | Young |
| Head forward | Old |
| Lower belly | Old |
| Dropped shoulders | Old or tired |

**And an old person?** Their skeleton is that of an adult. What changes is the posture: the neck goes forward and the back curves, so they lose a few centimeters.

## The muscles that show

There are more than six hundred muscles. How many do you have to sculpt? The ones that change the outline.

| Muscle | Where | How it looks |
| --- | --- | --- |
| Shoulder | On top of the arm | A drop that goes in between the muscles of the arm |
| Chest | From the center to the arm | A plate that ends **on the arm** |
| Back | From the armpit to the waist | It makes the V shape |
| Calf | Behind the leg | High, never in the middle |

1. Apply the modifiers and go to the **Sculpting** workspace, with the symmetry on X.
2. With `C`, make strokes from the center of the chest to the arm.
3. Make the shoulder and the front part of the arm.
4. With `Shift + C`, mark the line of the center and the one of the waist.
5. From behind, raise the back and the line that goes from the neck to the shoulder.
6. Make the calf and smooth with `Shift`.

![From the chest to the calf](../../assets/blender/clips/c35-muscle.mp4)

**Why do the strokes go diagonally?** A muscle pulls a bone. If you make the stroke from bone to bone, the bulge comes out in the right direction without thinking about it.

**And where is there no muscle?** On the elbow, the wrist, the knee and the ankle the bone is right under the skin. Those parts are hard. A body that is soft everywhere looks like rubber.

## With shaders: looking inside

To learn anatomy it helps to see the bone under the skin. In a game, the same effect works for a scanner or for a spell.

What must the model bring? Two meshes in the same place, the body and the skeleton, and this data:

| Data | What for |
| --- | --- |
| `U` equal to 1 | It is a bone |
| Red | The clothes: 0.5 is the edge |
| Green | How much sky it sees |
| Blue | Which person it is |

**Why is 0.5 the edge of the clothes?** If you paint 0 or 1, the edge comes out in zigzag, because it follows the vertices. Paint a wide gradient and cut at 0.5. The cut falls between two vertices and comes out straight.

Export as `people.glb` and create `Anatomy.cs`:

```csharp title="Anatomy.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Math;
using static YotsubaShader.GlslSyntax.Methods.Intrinsic;

namespace BlenderShaders;

public struct AnatomySettings
{
    public float Look;      // ui: 0..1 default 0.45
    public float Skin;      // ui: 0..1 default 0.35
    public float Heads;     // ui: 0..1 default 0
    public float Equalize;  // ui: 0..1 default 0
    public vec4 RayColor;   // ui: color default 0.25,0.85,1
}

public class Anatomy : Scene
{
    [uniform, layout(0, 1)]
    protected AnatomySettings Settings;

    // One meter in the viewer: 2 / 5.213.
    protected const float Meter = 0.38366f;

    // Each person: where they are, how tall they are and how many heads tall. The blue says who it is.
    protected static vec3 Person(float blue)
    {
        if (blue < 0.2f) { return new vec3(-2.05f, 1.12f, 5.3f); }
        if (blue < 0.4f) { return new vec3(-1.15f, 1.42f, 6.1f); }
        if (blue < 0.6f) { return new vec3(-0.1f, 1.68f, 7.1f); }
        if (blue < 0.8f) { return new vec3(1.05f, 1.8f, 7.4f); }
        return new vec3(2.2f, 1.7f, 7f);
    }

    // A direction of the viewer in the axes of Blender.
    protected static vec3 Axes(vec3 v)
    {
        return new vec3(v.X, -v.Z, v.Y);
    }

    protected static float Random(vec2 p)
    {
        return fract(sin(dot(p, new vec2(127.1f, 311.7f))) * 43758.5453f);
    }

    [ShaderStage(Stage.Vertex)]
    public Pixel Vertex(VertexIn vertex)
    {
        // 1. To compare: everybody grows from their feet until they are equally tall.
        VertexIn copy = vertex;
        vec3 who = Person(vertex.Color.Z);
        float scale = mix(1f, 1.8f / who.Y, Settings.Equalize);
        vec3 feet = new vec3(who.X - 0.189f, -0.898f, -0.027f) * Meter;
        copy.Position = feet + (vertex.Position - feet) * scale;
        return Place(copy);
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelIn pixel)
    {
        // 2. The point in meters and what you have painted.
        vec3 P = pixel.Point;
        vec3 q = Axes(P) / Meter + new vec3(0.189f, -0.027f, 0.898f);
        vec3 n = normalize(Axes(pixel.Normal));
        vec3 eye = Axes(ToCamera(P));
        vec3 light = Axes(ToLightSource());
        vec3 ray = Three(Settings.RayColor);
        float bone = step(0.5f, pixel.Uv.X);
        float open = pixel.Color.Y;
        float rim = 1f - Saturate(abs(dot(n, eye)));

        // 3. The ray goes down from the head to the feet. What is above has already been looked at.
        float height = mix(1.95f, -0.1f, Settings.Look);
        float seen = step(height, q.Z);
        float near = smoothstep(0.09f, 0f, abs(q.Z - height));

        // 4. The bones only exist above the ray. Of the skin, the outline is left.
        float grain = Random(floor(new vec2(q.X + q.Y * 0.7f, q.Z) * 420f));
        float left = pow(rim, 2.5f) * Settings.Skin * 2.2f;
        if (bone > 0.5f && seen < 0.5f)
        {
            discard();
        }
        if (bone < 0.5f && seen > 0.5f && left < grain)
        {
            discard();
        }

        // 5. The light: a soft sun and the sky, less in the corners.
        float facing = Saturate(dot(n, light) * 0.6f + 0.4f);
        float ambient = (0.55f + 0.45f * n.Z) * open;
        vec3 lights = new vec3(1.25f, 1.15f, 1f) * (facing * facing * (0.5f + 0.5f * open)) + new vec3(0.28f, 0.34f, 0.45f) * ambient;
        vec3 skin = new vec3(0.62f, 0.42f, 0.3f);
        vec3 suit = new vec3(0.09f, 0.16f, 0.24f);
        float cloth = smoothstep(0.46f, 0.54f, pixel.Color.X);
        float edge = smoothstep(0.08f, 0.03f, abs(pixel.Color.X - 0.56f));
        vec3 color = mix(skin, suit, cloth) + new vec3(0.25f, 0.28f, 0.3f) * (edge * cloth);
        vec3 ivory = new vec3(0.78f, 0.72f, 0.6f);
        color = mix(color, ivory, bone);

        // 6. The ruler: each head, one band.
        vec3 who = Person(pixel.Color.Z);
        float tall = mix(who.Y, 1.8f, Settings.Equalize);
        float count = (tall - q.Z) / (tall / who.Z);
        float band = step(0.5f, fract(count * 0.5f));
        float line = smoothstep(0.035f, 0.015f, min(fract(count), 1f - fract(count)));
        vec3 tint = mix(new vec3(1f, 0.45f, 0.62f), new vec3(0.35f, 0.5f, 0.95f), band);
        color = mix(color, tint * (0.35f + 0.25f * color), Settings.Heads * 0.75f);
        vec3 result = color * lights;
        result = mix(result, new vec3(1f, 0.95f, 0.85f), line * Settings.Heads * 0.85f);

        // 7. The outline that is left and the line of the ray glow.
        result = mix(result, ray * (0.25f + left), seen * (1f - bone) * 0.85f);
        result = result + ray * (near * near * 1.3f * step(0.002f, Settings.Look) + bone * pow(rim, 3f) * 0.25f);
        return new vec4(pow(result, new vec3(0.4545f, 0.4545f, 0.4545f)), 1f);
    }
}
```

| Part | What it does |
| --- | --- |
| 1 | Each person grows from their feet until they are equally tall |
| 3 | The ray is a height that goes down |
| 4 | `discard` erases the bone that has not been looked at yet and the skin that has already been looked at |
| 6 | It divides the height by what a head measures |
| 7 | The outline and the line of the ray glow |

**How can you see through the skin without transparency?** With dots. The shader erases almost all the pixels of the skin and leaves more on the outline, where the surface is sideways. That way nothing has to be sorted.

**Why is the ruler in the shader and not in a texture?** Because the height of each person is a number. If you change their height, the bands move by themselves.

![With the same height, the age shows in the head](../../assets/blender/body-same.jpg)

### Look at it

1. Choose **Anatomy** and drag `people.glb`.
2. Take `Look` from 0 to 1. The ray goes down.
3. Get close to a shoulder and to a knee. Where does the bone touch the skin?
4. Set `Look` to 0 and `Heads` to 1. Count the bands of the child and those of the man.
5. Raise `Equalize` to 1. Everybody is equally tall and the child still looks like a child.
6. With `Look` at 1, raise `Skin` and change `RayColor`.

![The ray goes down and the bands compare](../../assets/blender/en/see-body.mp4)

## Common mistakes

| What happens | Why | What to do |
| --- | --- | --- |
| The child looks like an adult far away | You only scaled it | Make the head bigger and the legs shorter |
| The legs look short | The hip is too low | Put it at half the height |
| **Skin** leaves a hole at the hip | Two vertices are almost in the same place | `M` and **By Distance** |
| The head comes out flat | It only has one vertex | Give it two: one below and one above |
| The arm comes out of the chest like a tube | The shoulder does not have its drop | Add volume on top of the union |
| It looks like rubber | There are no hard parts | Mark elbows, knees and ankles |

## Challenges

1. Make a 14-year-old teenager. How many heads do they measure?
2. Make a hero of eight heads and a funny character of three. What does each one say without moving?
3. Change the ray so that it goes up from the floor.
4. Measure yourself: a photo from the front and a line for each head.

## Files

- [body-sticks.blend](/assets/blender/files/body-sticks.blend): the sticks with **Skin**, the adult and the child.
- [people.blend](/assets/blender/files/people.blend): the five people with their skeleton.
- [people.glb](/assets/blender/files/people.glb): for the viewer.

## Explain it yourself

A drawing shows two people of the same height, next to each other. One is eight years old and the other, forty. Which three things do you look at to know which is which?
