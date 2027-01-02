---
title: The head
summary: Sculpt a face in order, from big to small, and change its age with the same pieces. The shader moves the light, shows the planes of the face and makes the eyes follow you.
order: 36
part: Characters and creatures
---

**The problem:** you start a face with the eyes, because that is what you look at. They come out very well. Then you make the rest and the eyes are too high, too close or too big. Now you have to erase them.

A face is made in order: first the skull, then the sockets and at the end the details. Each step rests on the one before.

![From the mass to the face, in six steps](../../assets/blender/head-stages.jpg)

## Where each thing goes

The face has fixed measures. Look at the head from the front and divide its height in ten parts, from the chin.

| Part | Height |
| --- | --- |
| Mouth | 2 |
| Base of the nose | A bit more than 3 |
| Center of the eyes | 5, half |
| Eyebrows | A bit more than 6 |
| Top of the head | 10 |

![The same lines at four ages](../../assets/blender/head-guides.jpg)

**The eyes at half? Don't they go higher?** Almost everybody puts them high, because the face interests us and the forehead does not. Measure it in a photo: above the eyes there is as much as below.

Across, the head measures five eyes. Between one eye and the other there is room for one more.

## The mass

1. Add a `mesh uv sphere` of `0.15` × `0.19` × `0.17` meters, at a height of `0.334`. It is the skull.
2. Add another one of `0.12` × `0.115` × `0.15`, lower and forward. It is the face.
3. Add a small one for the chin.
4. Add a cylinder tilted `-12` degrees. It is the neck.
5. Join everything with `Ctrl + J`, smooth and apply, as in chapter 34.
6. In **Sculpting**, set the voxel to `0.003` and press `Ctrl + R`. Smooth the unions with `Shift`.

![Skull, face, chin and neck](../../assets/blender/clips/c36-blocks.mp4)

**Why is the skull longer than wide?** Look at yourself from the side: the ear is in the center, and behind it there is as much head as in front. If you make a perfect sphere, the hair will never look right.

**Why is the neck tilted?** It comes out of the back, not of the chest. A vertical neck looks like a post.

## The eye sockets

1. With `V` and `Ctrl` held, sink the two sockets at half the height.
2. Above, make strokes for the eyebrows. Below, for the cheekbones.
3. Smooth.
4. Go out to **Object Mode** and add a sphere. Scale it to `0.0137` and place it inside the socket.
5. Copy the sphere to the other side with `Alt + D`, `X`, `0.063`.

![First the socket, then the eye](../../assets/blender/clips/c36-sockets.mp4)

**Why a whole sphere, if only a part is seen?** Because the eyelid is skin **on top of a ball**. With the ball in front, the eyelid comes out curved without thinking about it. Besides, the eye will have to turn.

**How big is a real eye?** About 24 millimeters, in a child and in an adult almost the same. This character is stylized and has them a bit bigger.

## The nose

With the brush, a nose comes out crooked almost always. Make it with pieces, like the mass.

1. Hide the eyes with `H`.
2. Add a long sphere of `0.017` × `0.026` × `0.076`, turned `-25` degrees in X. It is the bridge.
3. Add a sphere of `0.022` for the tip.
4. Add another smaller one for a wing. Copy it to the other side with `Shift + D`, `X`, `0.022`.
5. Press `A` and then `Shift` and click on the head. Join with `Ctrl + J` and show the eyes with `Alt + H`.
6. In **Sculpting**, set the voxel to `0.0016` and press `Ctrl + R`. Smooth the unions with `Shift`.

![Bridge, tip and wings](../../assets/blender/clips/c36-nose.mp4)

**Why is the head chosen last?** When you join, everything becomes part of the last object chosen. That way the head keeps its name and its center.

**How do you know if it is right?** Look at it from the side. From the front, the nose has almost no outline. You only see its shadow. The profile is where it is decided.

## The eyelids

The eyelid has the shape of the eye, a bit bigger. So take it out of the eye.

1. Copy the sphere of the eye with `Shift + D` and `Enter`. Scale it with `S`, `1.2`.
2. Turn it with `R`, `Z`, `90`. Now its faces make bands from one corner of the eye to the other.
3. Go in with `Tab`, press `3` and choose five bands of the middle with `Alt` and click. To add, `Shift + Alt` and click. Delete them.
4. Go out and add a **Solidify** modifier of `0.003`. Apply it.
5. Copy it to the other side, `X`, `0.063`.
6. Hide the eyes, join the eyelids to the head and do the **Remesh** with a voxel of `0.0012`.
7. Smooth the union. With `Shift + C`, mark the fold above.

![A copy of the eye, open in the middle](../../assets/blender/clips/c36-lids.mp4)

**Why turn the sphere?** The bands of a sphere meet at its two poles. With the poles at the corners of the eye, removing bands leaves a pointed opening, like the one of an eye.

| Measure | What changes |
| --- | --- |
| The upper eyelid covers the iris a little | Calm |
| White is seen above the iris | Scared |
| The eyelid covers half | Tired |
| The outer corner, a bit higher | Awake look |

## The mouth

The mouth is not on a wall. It is over the teeth, which make an arc.

1. With `V` and a big brush, raise the whole area of the mouth. Smooth.
2. With a small one, make the two lips.
3. With `Shift + C`, mark the line of the mouth, from the center to the corner.
4. Smooth the lips, not the line.
5. Mark the hollow between the lip and the chin.

![First the mound, then the lips](../../assets/blender/clips/c36-mouth.mp4)

**Where does the mouth end?** Below the center of each eye, more or less. And the corners go **backwards**, following the arc of the teeth. If you leave them in the same plane as the center, the mouth looks like a sticker.

## The ear

1. In **Object Mode**, add a sphere of `0.012` × `0.034` × `0.058` meters. Call it `Ear`.
2. Place it behind the middle of the head, between the eyebrow and the base of the nose.
3. Add a **Mirror** with the head as **Mirror Object** and apply it.
4. Press `Ctrl + A`, **All Transforms**.
5. In **Sculpting**, set the voxel to `0.0011` and press `Ctrl + R`.
6. With `V` and `Ctrl` held, sink the bowl. Then raise the inner rim.

![A disc, a bowl and a rim](../../assets/blender/clips/c36-ear.mp4)

**Why apart?** Because it is thin and needs very small voxels. If the whole head used them, it would have millions of vertices.

## One face, four ages

The four heads come from the same pieces. Only the measures change.

| Piece | In a child | In an old person |
| --- | --- | --- |
| Eyes | They look big and are lower | More closed |
| Nose | Short, with a low bridge | Longer |
| Eyebrows | Almost no bone | Marked |
| Cheeks | Full | Sunken |
| Lips | Full | Thin |
| Ears | They look big | Longer |

**Where do the wrinkles go?** Where the skin folds many times: the forehead when the eyebrows go up, the corners of the eyes and the line that goes from the nose to the mouth. A wrinkle in another place looks like a cut.

## With shaders: a studio to look at the face

How do you know if a face is right? With a single light, many mistakes do not show. Today's shader is a work tool: it moves the light, simplifies the face and draws the measures.

| Data | What for |
| --- | --- |
| `U` equal to 1 | It is an eye |
| `V` | The height on the face: 0 at the chin and 1 at the top |
| Red | 0.5 is the center of the face |
| Green | How much sky it sees |
| Blue | Where there is more blood: nose, cheeks, lips and ears |

Export as `heads.glb` and create `Bust.cs`:

```csharp title="Bust.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace BlenderShaders;

public struct BustSettings
{
    public float Turn;      // ui: 0..1 default 0.16
    public float Height;    // ui: -1..1 default 0.55
    public float Planes;    // ui: 0..1 default 0
    public float Guides;    // ui: 0..1 default 0
    public float Zones;     // ui: 0..1 default 0.5
    public float Follow;    // ui: 0..1 default 1
    public vec4 LightTint;  // ui: color default 1,0.86,0.68
}

public class Bust : Scene
{
    [uniform, layout(0, 1)]
    protected BustSettings Settings;

    // A thin line at a height of the face. The face goes from 0, the chin, to 1, the top of the head.
    protected static float Line(float where, float height)
    {
        return smoothstep(0.005f, 0.0025f, abs(where - height));
    }

    [ShaderStage(Stage.Vertex)]
    public Pixel Vertex(VertexIn vertex)
    {
        return Place(vertex);
    }

    [ShaderStage(Stage.Fragment)]
    [return: location(0)]
    public vec4 Fragment(PixelIn pixel)
    {
        vec3 P = pixel.Point;
        vec3 n = normalize(pixel.Normal);
        vec3 eye = ToCamera(P);
        float isEye = step(0.5f, pixel.Uv.X);
        float open = pixel.Color.Y;
        float face = 1f - pixel.Uv.Y;

        // 1. The planes: the normal can only look in a few directions.
        float yaw = atan(n.X, n.Z);
        float pitch = atan(n.Y, length(new vec2(n.X, n.Z)));
        float yawStep = floor(yaw / 0.62f + 0.5f) * 0.62f;
        float pitchStep = floor(pitch / 0.5f + 0.5f) * 0.5f;
        vec3 plane = new vec3(sin(yawStep) * cos(pitchStep), sin(pitchStep), cos(yawStep) * cos(pitchStep));
        float amount = Settings.Planes * (1f - isEye);
        n = normalize(mix(n, plane, amount));

        // 2. The main light goes around the head. Behind there is another one, colder.
        float round = Settings.Turn * 6.2832f;
        vec3 light = normalize(new vec3(sin(round), Settings.Height * 1.3f, cos(round)));
        vec3 behind = normalize(new vec3(-sin(round) * 0.8f, 0.35f, -0.7f));
        float direct = Saturate(dot(n, light)) * smoothstep(0.1f, 0.6f, open);
        float cold = Saturate(dot(n, behind)) * open;

        // 3. The color of the face: yellow forehead, red center, gray jaw.
        vec3 clay = new vec3(0.5f, 0.4f, 0.33f);
        vec3 forehead = new vec3(0.66f, 0.47f, 0.3f);
        vec3 center = new vec3(0.66f, 0.33f, 0.25f);
        vec3 jaw = new vec3(0.5f, 0.39f, 0.36f);
        vec3 zone = mix(center, forehead, smoothstep(0.52f, 0.64f, face));
        zone = mix(jaw, zone, smoothstep(0.2f, 0.34f, face));
        vec3 blood = new vec3(0.68f, 0.2f, 0.16f);
        zone = mix(zone, blood, pixel.Color.Z * 0.65f);
        vec3 color = mix(clay, zone, Settings.Zones);

        // 4. The eye: the iris is where the sphere faces you.
        vec3 forward = new vec3(0f, 0f, 1f);
        float limit = step(0.35f, eye.Z);
        vec3 gaze = normalize(mix(forward, eye, Settings.Follow * limit));
        float away = acos(clamp(dot(normalize(pixel.Normal), gaze), -1f, 1f));
        float iris = smoothstep(0.5f, 0.46f, away);
        float pupil = smoothstep(0.23f, 0.19f, away);
        float rim = smoothstep(0.36f, 0.5f, away);
        vec3 white = new vec3(0.72f, 0.68f, 0.64f);
        vec3 irisTone = new vec3(0.2f, 0.3f, 0.34f) * (1f - 0.7f * rim);
        vec3 ball = mix(white, irisTone, iris);
        ball = ball * (1f - 0.95f * pupil);
        color = mix(color, ball, isEye);

        // 5. Everything together, with a small shine. On the eye it is harder.
        vec3 tone = Three(Settings.LightTint);
        vec3 sky = new vec3(0.1f, 0.12f, 0.17f) * ((0.6f + 0.4f * n.Y) * open);
        vec3 halfway = normalize(light + eye);
        float hardness = mix(28f, 260f, isEye);
        float shine = pow(Saturate(dot(n, halfway)), hardness) * mix(0.1f, 1.4f, isEye) * direct;
        vec3 lights = tone * (direct * 1.9f) + new vec3(0.22f, 0.34f, 0.6f) * cold + sky;
        vec3 result = color * lights + tone * shine;

        // 6. The guides: eyebrows, middle of the eyes, nose, mouth and the center.
        float lines = Line(face, 0.5f) + Line(face, 0.62f) + Line(face, 0.325f) + Line(face, 0.2f) + Line(face, 0.03f);
        float axis = smoothstep(0.006f, 0.003f, abs(pixel.Color.X - 0.5f));
        float front = smoothstep(0f, 0.2f, pixel.Normal.Z) * (1f - isEye);
        float guide = Saturate(lines + axis) * front * Settings.Guides;
        vec3 pink = new vec3(1f, 0.35f, 0.55f);
        result = mix(result, pink, guide * 0.9f);
        return new vec4(pow(result, new vec3(0.4545f, 0.4545f, 0.4545f)), 1f);
    }
}
```

| Part | What it does |
| --- | --- |
| 1 | It turns the normal into two angles and rounds them |
| 2 | The light goes around. `Height` raises or lowers it |
| 3 | Three colors by height, and red where there is blood |
| 4 | It paints the iris on the part of the sphere that faces you |
| 6 | It draws a line at each measure |

**What are the planes?** A face has areas that look the same way: the forehead, the side of the nose, under the eyebrow. When the angles are rounded, everything that looks almost the same way gets the same light. If those areas are clear, the face is understood from far away.

![The same face, with the normals rounded](../../assets/blender/head-planes.jpg)

**How does the eye follow the camera?** On a sphere, the normal of each point looks outwards. The point that faces you is the one whose normal points at the camera. The iris goes there. Nothing has to be turned.

**Why does the face have three colors?** In the forehead there is little blood and a lot of bone. In the center there is a lot. On the jaw, the skin is grayer. It is a small difference. Without it, the skin looks like plastic.

![Light from the side and light from below](../../assets/blender/head-light.jpg)

### Look at it

1. Choose **Bust** and drag `heads.glb`.
2. Move `Turn` slowly. Look for bumps that you did not expect.
3. Lower `Height` to -1. With the light from below, the same face is scary.
4. Raise `Planes` to 1. Is each face understood?
5. Raise `Guides` to 1 and compare the girl with the man.
6. Raise `Zones` and go around the model. The eyes follow you as far as they can.

![The light, the planes and the measures](../../assets/blender/en/see-head.mp4)

## Common mistakes

| What happens | Why | What to do |
| --- | --- | --- |
| The forehead is very short | The eyes are too high | Lower them to half |
| The face is flat | You made it only from the front | Turn every few strokes |
| The eye looks glued on | There is no eyelid over it | Take the eyelid out of a copy of the eye |
| The mouth looks like a sticker | The corners do not go backwards | Push them with `G` from the side |
| The child looks older | The bridge of the nose is high | Lower it and fill the cheeks |
| Blender stops when you press `Ctrl + R` | The piece was scaled and it created millions of vertices | `Ctrl + A`, **All Transforms**, before sculpting |
| The face has lumps | You added detail too soon | Smooth and go back to the planes |

## Challenges

1. Make a scared face by moving only the eyelids.
2. Change `0.62f` and `0.5f` in part 1. With how many planes is it no longer understood?
3. Make the eyes follow the light instead of the camera.
4. Make your character 20 years older, without adding wrinkles.

## Files

- [head-start.blend](/assets/blender/files/head-start.blend): the mass, ready to sculpt.
- [head.blend](/assets/blender/files/head.blend): the face before the ears.
- [heads.blend](/assets/blender/files/heads.blend): the four heads.
- [heads.glb](/assets/blender/files/heads.glb): for the viewer.

## Explain it yourself

Someone shows you a face they have sculpted. The eyes, the nose and the mouth are very good, but something fails. Which three things would you check, and in which order?
