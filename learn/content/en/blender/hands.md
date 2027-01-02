---
title: Hands and feet
summary: Make a hand from a box, bend its fingers where they really bend and store how thick the flesh is. The shader makes light pass through the fingers.
order: 37
part: Characters and creatures
---

**The problem:** your character has a good face and hands that look like gloves. The fingers are all the same, they start in a straight line and the thumb is stuck to the side.

A hand has many pieces, but all of them follow a few measures. Today you use them to make a hand, a foot and a light that goes through the fingers.

![The same hand in four poses](../../assets/blender/hands-poses.jpg)

## The measures of a hand

Put your hand in front of your face. Measure from the chin to the forehead, almost up to the hair.

| Part | Measure |
| --- | --- |
| Whole hand | Like the face, about 19 cm in an adult |
| Palm | Half of the hand |
| Middle finger | The other half |
| Each piece of the finger | About two thirds of the piece before it |
| Little finger | Reaches the last joint of the ring finger |

**Why don't the fingers start in a straight line?** Look at your fist from the front. The knuckles make an arc: the one of the middle finger is the highest and the one of the little finger, the lowest. That arc is what makes a hand look like a hand.

**And the thumb?** It does not start at the top edge, like the others. It starts below, near the wrist, and it faces another way. That is why it can touch the rest.

## A hand from a box

In the last chapter you put masses together and sculpted them. Here another way is better: fingers are thin and very close, and a box with cuts keeps them apart from the start.

1. Add a `mesh cube` of `0.076` × `0.024` × `0.09` meters, at a height of `0.045`. Call it `Hand`.
2. Press `Ctrl + A`, **All Transforms**.
3. Go in with `Tab`. Make three upright cuts with `Ctrl + R` and the wheel. Now there are four columns, one for each finger.
4. Make two cuts across.
5. Press `3` and choose the top face of a column. Press `I`, `0.0015`, to leave a border.
6. Extrude three times with `E`. After each one, make it smaller with `S`.
7. Repeat on the other three columns.
8. Choose the tip of the little finger, press `Ctrl + Numpad +` four times and lower it with `G`, `Z`, `-0.008`.
9. For the thumb, choose the lowest face on the side. Extrude, rotate with `R`, `Y`, `-38`, and extrude two more times.
10. Go out and press `Ctrl + 2`.

![Four columns, four fingers and a thumb](../../assets/blender/clips/c37-palm.mp4)

| Finger | First piece | Second | Third |
| --- | --- | --- | --- |
| Little | 0.031 | 0.021 | 0.017 |
| Ring | 0.042 | 0.028 | 0.021 |
| Middle | 0.046 | 0.030 | 0.022 |
| Index | 0.042 | 0.026 | 0.020 |

**What is the border of `0.0015` for?** Without it, two neighbor fingers share the same line and come out stuck together. With it, each finger has its own base and there is a gap between the two.

**What does `Ctrl + Numpad +` do?** It adds the faces next to the selection. From the tip, each press goes down one piece of the finger. If your keyboard has no separate numbers, look for `select more` with `F3`.

## Bending a finger

A finger does not curve like a rope. It is three straight pieces that turn in three places.

1. Press `.` and choose **3D Cursor**. Now everything turns around the cursor.
2. Press `2` and choose the ring of the knuckle with `Alt` and a click.
3. Look for `cursor to selected` with `F3`. The cursor jumps to the center of the knuckle.
4. Press `3`, choose the tip and press `Ctrl + Numpad +` three times. You have the whole finger.
5. Rotate with `R`, `X`, `34`.
6. Repeat on the second joint with `38` degrees and on the last one with `24`.

![The cursor is the axis of each turn](../../assets/blender/clips/c37-curl.mp4)

**Why not rotate without moving the cursor?** The finger would turn around its own center. The base would come out of the hand.

**How much does each one bend?** The second one bends the most. The last one almost never bends alone: it follows the second.

| Pose | Knuckle | Second | Last |
| --- | --- | --- | --- |
| Relaxed hand | 15 | 20 | 10 |
| Holding a ball | 35 | 40 | 25 |
| Fist | 85 | 100 | 65 |

**Are all the fingers bent the same?** Never, in a relaxed hand. The index is almost straight and the little finger closes the most. When you copy the same angle to the four, the hand looks like a rake.

## Creases and pads

Open [hand-start.blend](/assets/blender/files/hand-start.blend): it is a smooth hand with many more vertices. Now it is time to sculpt.

1. With `V`, raise the three pads: the one of the thumb, the one on the side of the little finger and the one below the fingers.
2. With `Shift + C`, mark the line that goes around the thumb.
3. Mark the two lines that cross the palm.
4. On each finger, mark a crease at each joint.
5. Turn the hand around. With a thin brush, raise a tendon from each knuckle to the wrist.

![The lines are where the hand bends](../../assets/blender/clips/c37-lines.mp4)

**How do you know where a line goes?** Close your hand slowly and look at it. The skin always folds in the same place, and the mark stays there. The line of the thumb appears when the thumb crosses the palm.

**Why do fingers look longer from behind?** In front, the skin between the fingers covers almost half of the first piece. Behind, the finger starts at the knuckle.

## The nails

1. Add a `mesh cube` of `0.0125` × `0.003` × `0.016` meters. Put it at the tip of the finger, with the same tilt.
2. Press `Ctrl + A`, **Scale**.
3. Go in with `Tab` and look for `subdivide` twice.
4. Go out and add a **Simple Deform** modifier. Choose **Bend**, the `Z` axis and `-75` degrees.
5. Press `Ctrl + 2` to round the corners.
6. Copy the nail to the other fingers.

![A small plate, bent over the finger](../../assets/blender/clips/c37-nail.mp4)

**Why subdivide before bending?** A modifier only moves vertices. A box has eight, all at the corners. Without vertices in the middle, there is nothing to bend.

**Why not just paint the nail?** From far away, painting it is enough. Up close, the nail has an edge, sticks out a little and shines in another way.

## The foot

A foot is a wedge: high at the ankle and low at the toes. On the inside it has an arch that does not touch the ground.

1. Add a `mesh cube` of `0.09` × `0.2` × `0.06` meters and apply it with `Ctrl + A`.
2. Make four cuts along it and three across.
3. Move the long cuts toward the outer side. The column of the big toe has to be the widest.
4. Lower the front: choose its five faces, press `S`, `Z`, `0.45`, and move them down.
5. Choose the top faces, at the back, and extrude twice. That is the ankle.
6. Extrude the five toes, from the small one to the big one.
7. Go out and press `Ctrl + 2`.

![A wedge, an ankle and five toes](../../assets/blender/clips/c37-foot.mp4)

| Measure | How much |
| --- | --- |
| Length of the foot | Like the forearm, from the elbow to the wrist |
| Inner ankle | Higher than the outer one |
| Toes | Their line goes down toward the small one |
| Heel | Sticks out behind the leg |

**Do you always have to make the feet?** No. If your character wears boots, make the boots and delete the foot. Nobody is going to see it, and those are triangles you can spend on the face.

## With shaders: light between the fingers

Put a flashlight behind your hand, in the dark. The fingers look red and the palm does not. Light goes into the flesh, spreads and loses almost all its color except red. Where there is little flesh, it comes out on the other side.

The shader needs to know how much flesh there is at each point. It can't measure it while it draws, but Blender can, just once.

### Storing the thickness

1. Prepare the bake of chapter 23, with a color attribute and a material with **Emission**.
2. In **Shading**, add an **Ambient Occlusion** node. Tick **Inside** and set **Distance** to `0.03`.
3. Add **Invert Color**. Connect **AO** to its **Color**, and its output to the **Color** of **Emission**.
4. In **Layout**, choose **Active Color Attribute** as the target and press **Bake**.

![White where the flesh is thin](../../assets/blender/clips/c37-thick.mp4)

**What does Inside do?** The node sends rays from each point and checks if they hit something. Normally it sends them outward. With **Inside**, it sends them into the model. If they hit the other wall soon, the flesh is thin.

**Why `0.03`?** It is the longest distance, in meters. A finger is less than 2 centimeters thick and the palm, a little more. With 3 centimeters, the node can tell them apart. With one meter, the whole hand would come out the same.

![The light from the palm and from the back](../../assets/blender/hands-light.jpg)

| Data | What for |
| --- | --- |
| `U` equal to 0, 1 or 2 | Skin, nail or ball of fire |
| Red | How thin the flesh is |
| Green | How much sky it sees |
| Blue | Where there is more blood: knuckles and fingertips |

Export as `hands.glb` and create `Hands.cs`:

```csharp title="Hands.cs"
using YotsubaShader.GlslSyntax;
using YotsubaShader.GlslSyntax.Resources;
using YotsubaShader.GlslSyntax.Types;
using YotsubaShader.Language;
using static YotsubaShader.GlslSyntax.Methods.Math;

namespace BlenderShaders;

public struct HandSettings
{
    public float Fire;       // ui: 0..1 default 0.7
    public float Backlight;  // ui: 0..1 default 0.25
    public float Through;    // ui: 0..1 default 0.7
    public float Blood;      // ui: 0..1 default 0.6
    public float Thickness;  // ui: 0..1 default 0
    public vec4 FireColor;   // ui: color default 1,0.62,0.24
}

public class Hands : Scene
{
    [uniform, layout(0, 1)]
    protected HandSettings Settings;

    // One meter in the viewer.
    protected const float Meter = 3.10130f;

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
        vec3 fire = Three(Settings.FireColor);
        float thin = pixel.Color.X;
        float open = pixel.Color.Y;
        float edge = 1f - Saturate(dot(n, eye));

        // 1. The fire of the ball flickers a little. It is a sum of waves that don't match.
        float t = Data.Time;
        float flicker = 0.86f + 0.08f * sin(t * 7.3f) + 0.06f * sin(t * 11.9f + 1.7f);
        float power = Settings.Fire * flicker;

        // 2. The ball: lighter in the center than at the edge.
        if (pixel.Uv.X > 1.5f)
        {
            vec3 rim = fire * 0.9f;
            vec3 heart = new vec3(1f, 0.93f, 0.78f);
            vec3 ball = mix(heart, rim, smoothstep(0.1f, 0.9f, edge));
            vec3 unlit = new vec3(0.1f, 0.09f, 0.1f);
            return new vec4(mix(unlit, ball, smoothstep(0f, 0.25f, power)), 1f);
        }

        // 3. The color of the skin: redder on the knuckles and the fingertips. The nails, lighter.
        float nail = step(0.5f, pixel.Uv.X);
        vec3 skin = new vec3(0.62f, 0.41f, 0.3f);
        vec3 red = new vec3(0.66f, 0.27f, 0.21f);
        vec3 nailTone = new vec3(0.72f, 0.48f, 0.42f);
        vec3 color = mix(skin, red, pixel.Color.Z * Settings.Blood);
        color = mix(color, nailTone, nail);

        // 4. The soft sun and the sky.
        vec3 light = ToLightSource();
        float sun = Saturate(dot(n, light) * 0.75f + 0.25f) * open;
        float sky = (0.6f + 0.4f * n.Y) * open;
        vec3 lights = new vec3(0.42f, 0.38f, 0.36f) * sun + new vec3(0.07f, 0.1f, 0.17f) * sky;

        // 5. The ball lights what faces it. From far away, less.
        vec3 place = new vec3(-0.0540f, -0.0103f, -0.0641f) * Meter;
        vec3 toBall = place - P;
        float away = length(toBall) / Meter;
        vec3 dir = toBall / max(length(toBall), 0.0001f);
        float fall = power * 0.0042f / (away * away + 0.0006f);
        float facing = Saturate(dot(n, dir) * 0.85f + 0.15f) * open;
        lights = lights + fire * (facing * fall);

        // 6. The light that enters from the other side: it passes where the flesh is thin and comes out red.
        vec3 flesh = new vec3(1f, 0.16f, 0.06f);
        float behind = Saturate(0.35f - dot(n, dir));
        float passes = pow(thin, 1.4f) * Settings.Through;
        vec3 inside = flesh * fire * (behind * passes * fall * 5f);
        vec3 back = normalize(new vec3(-0.35f, 0.3f, -1f));
        float gaze = pow(Saturate(dot(-eye, back)), 2f);
        float leaves = Saturate(0.6f + dot(n, back)) * passes * Settings.Backlight;
        vec3 fromBehind = flesh * (leaves * (0.9f + 2.2f * gaze));
        float outline = pow(edge, 3f) * Saturate(dot(n, back) + 0.5f) * Settings.Backlight;

        // 7. Everything together. The shine is wide on the skin and narrow on the nail.
        vec3 halfway = normalize(light + eye);
        float shine = pow(Saturate(dot(n, halfway)), mix(22f, 90f, nail)) * mix(0.09f, 0.35f, nail) * open;
        vec3 result = color * lights + inside + fromBehind + new vec3(1f, 0.8f, 0.65f) * (outline * 0.9f) + shine;
        vec3 measure = mix(new vec3(0.01f, 0.015f, 0.09f), new vec3(1f, 0.55f, 0.05f), thin * thin);
        result = mix(result, measure, Settings.Thickness);
        return new vec4(pow(result, new vec3(0.4545f, 0.4545f, 0.4545f)), 1f);
    }
}
```

| Part | What it does |
| --- | --- |
| 1 | The fire flickers with two waves that don't match |
| 3 | The color of the skin and of the nails |
| 5 | The light of the ball on the faces that look at it |
| 6 | The light that goes through: only where the flesh is thin |

**How does it know which side is behind?** The normal points outward. If it points away from the ball, `dot(n, dir)` is negative. That point gets no light from the front, so the light that reaches it has crossed the flesh.

**Why divide by the distance squared?** As it moves away, the same light spreads over more surface. At twice the distance, a quarter arrives. The small number that is added avoids dividing by zero.

**Is this how light works in skin?** Not completely. In reality, light bounces many times inside. This is an approximation, and it costs very little. In chapter 39 you will make the complete skin.

### Look at it

1. Choose **Hands** and drag in `hands.glb`.
2. Turn the model until you see the ball from behind the hand.
3. Lower `Through` to 0. The hand goes dark and looks like wood.
4. Raise `Thickness` to 1. Blue is a lot of flesh and orange is little.
5. Lower `Fire` to 0 and raise `Backlight`. Now the light comes from behind the scene.
6. Change `FireColor` to blue. Why does almost no light pass now?

![The ball, the thickness and the light from behind](../../assets/blender/en/see-hands.mp4)

## Common mistakes

| What happens | Why | What to do |
| --- | --- | --- |
| The hand looks like a glove | The fingers start on a straight line | Lower the little finger and raise the middle one |
| The hand looks like a rake | The four fingers have the same angle | Bend the little finger more and the index less |
| The finger comes off when it turns | The turn is not at the joint | **Cursor to Selected** and **3D Cursor** |
| The fingers come out stuck together | The border at the base is missing | `I`, `0.0015`, before extruding |
| The nail does not bend | The box has no vertices in the middle | `subdivide` before the modifier |
| The whole hand has the same gray | **Distance** is too big | `0.03`, and check the scale |

## Challenges

1. Make a hand that holds a cup. Which finger does not touch it?
2. Make the hand of a child: thicker palm and shorter fingers.
3. Change the red of part 6 to green. What creature could it belong to?
4. Make the ball go off and on every three seconds.

## Files

- [hand-box.blend](/assets/blender/files/hand-box.blend): the hand made from a box.
- [hand-start.blend](/assets/blender/files/hand-start.blend): the smooth hand, ready to sculpt.
- [foot-box.blend](/assets/blender/files/foot-box.blend): the foot made from a box.
- [hands.blend](/assets/blender/files/hands.blend): the three hands, the foot and the ball.
- [hands.glb](/assets/blender/files/hands.glb): for the viewer.

## Explain it yourself

You have made a tree leaf and you want sunlight to go through it. Which data of the hand are useful, which are not, and what color would you change?
