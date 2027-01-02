---
title: Vertices, edges and faces
summary: Open a cube, change its parts and turn it into a lantern with four tools.
order: 3
part: Fundamentals
---

**The problem:** with whole boxes you can make a table, but not a lantern. A lantern has a sloping roof, a frame and glass that is set in. For that you need to change **parts** of a box.

![The finished lantern, made from one cube](../../assets/blender/lantern.jpg)

Look at the lantern and find the simple shapes inside it:

- **What shape is the base?** A very low box.
- **And the body?** A narrower box that comes out of the base.
- **And the roof?** A wide box whose upper part is smaller.
- **And the glass?** Faces of the body, pushed in a little.

Each piece comes out of a face of the previous one. That is why you can make the whole lantern without adding another object.

## What a model is made of

A 3D model is not solid. It is a surface made of three things:

| Part | What it is | Key |
| --- | --- | --- |
| **Vertex** | A point | `1` |
| **Edge** | A line between two points | `2` |
| **Face** | A surface closed by edges | `3` |

A cube has 8 vertices, 12 edges and 6 faces. They are the same vertices that the `Vertex` method of your shaders receives. When you move a vertex in Blender, you change the `Position` that reaches the shader.

Press `Tab` to enter **Edit Mode**. Now the keys act on the parts of the object. Press `Tab` again to leave.

![Select a vertex, an edge and a face](../../assets/blender/clips/c03-select.mp4)

`Shift` + click adds another part to the selection. `A` selects everything and `Alt + A` leaves nothing selected.

## Four tools

Most of the objects of this tutorial are made with these four:

| Key | Tool | What it does | When I need it |
| --- | --- | --- | --- |
| `E` | **Extrude** | Pulls out a face and creates walls around it | The piece continues in one direction |
| `I` | **Inset** | Creates a smaller face inside another | There is a frame, or the piece narrows at once |
| `Ctrl + B` | **Bevel** | Changes an edge into a strip | A corner is not perfect |
| `Ctrl + R` | **Loop Cut** | Divides the model all the way around | An edge is missing to be able to change something |

Before each step, ask yourself: **does the shape go outward, does it get smaller, does it soften or does it need a division?** The answer tells you the tool.

## The base and the body

Open a new file, delete everything and add a `mesh cube`.

1. In **Dimensions**, write `0.2`, `0.2` and `0.03`. In **Location Z**, write `0.015`. Apply the scale with `Ctrl + A`, **Scale**.
2. Press `Tab` and then `3`. Click the upper face.
3. Press `I`, write `0.03` and press `Enter`. A smaller square appears.
4. Press `E`, write `0.2` and press `Enter`. The body comes out.

![The base, the smaller face and the body](../../assets/blender/clips/c03-body.mp4)

**Why `I` before `E`?** If you extrude the whole face, the body is as wide as the base and you cannot see the base any more. `I` first creates the border that will stay below.

## The roof

The upper face is still selected, so you can continue without clicking:

| Step | Keys | What comes out |
| --- | --- | --- |
| 1 | `E`, `0.008`, `Enter` | A little more wall |
| 2 | `S`, `1.5`, `Enter` | That wall opens: it is the underside of the eaves |
| 3 | `E`, `0.02`, `Enter` | The edge of the eaves |
| 4 | `E`, `0.06`, `Enter` and `S`, `0.35`, `Enter` | The sloping roof |
| 5 | `E`, `0.025`, `Enter` | The piece at the top |

![The roof, made with only two keys](../../assets/blender/clips/c03-roof.mp4)

The sloping roof is the most useful idea of the chapter: **pulling out a face and then making it smaller** creates sloping walls. A tower, a bottle or the blade of a sword are made this way too.

## The glass

Each glass is further in than its frame. You need the four faces of the body at the same time.

1. Hold `Alt` and click a vertical edge of the body. The four faces around it are selected.
2. Press `I`, and then `I` again. The first one makes a single border for all of them. The second one gives each face its own. Write `0.018` and press `Enter`.
3. Press `F3`, write `extrude faces along` and press `Enter`. Write `-0.012` and press `Enter`. Each face goes in along its own direction.
4. Press `P` and choose **Selection**. The glass becomes another object.

![The frames, the glass set in and the edge of the roof](../../assets/blender/clips/c03-glass.mp4)

**Why separate the glass?** Because metal and glass behave differently with light. In chapter 5, the shader will need to know which part is which.

## The edge of the roof

In the real world no corner is perfect. Even an edge of metal has a very thin strip that catches the light. Without that strip, the object looks fake even if its shape is correct.

1. Press `2`, hold `Alt` and click the upper edge of the eaves. The whole loop is selected.
2. Press `Ctrl + B`, write `0.006` and press `Enter`.
3. Press `Tab` to leave.

Save the file as `lantern.blend`.

## The cut

The lantern did not need `Ctrl + R`, but you will use it in almost all the next pieces. Try it on another cube:

![Add a cut, move it and add several](../../assets/blender/clips/c03-loopcut.mp4)

1. Enter Edit Mode and put the mouse over an edge.
2. Press `Ctrl + R`. A yellow line shows where the cut will go.
3. Click, move the mouse to place it and click again.
4. To make several at once, turn the wheel before the first click. With `Esc`, the cuts stay in the center.

## Common mistakes

| What happens | Why | What to do |
| --- | --- | --- |
| There is a strange shadow on a face and it is hard to select | You pressed `E` and then `Esc`. The new face exists, in the same place as the old one | `Ctrl + Z`. If it is too late: `A`, `F3` and `merge by distance` |
| The strip of the bevel is wider on one side | You did not apply the scale | Leave with `Tab`, `Ctrl + A`, **Scale** |
| `Alt` + click selects another loop | The loop follows the direction of the edge you click | Click an edge that goes in the other direction |

## Challenges

1. Make a safe: a door that is set in, a frame and beveled corners.
2. Make a square bottle using only `E` and `S`.
3. Change the lantern so that it has two floors of glass. Which tool do you need?

## Files

- [lantern.blend](/assets/blender/files/lantern.blend): the finished lantern.

## Explain it yourself

Look at an object near you and say out loud the steps to make it: which box you would use at the start, which face you would pull out and where you would make a frame. Do not open Blender yet.
