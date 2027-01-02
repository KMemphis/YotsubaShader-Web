---
title: Get to know Blender
summary: Move around the scene, look from any side and find everything in the window.
order: 1
part: Fundamentals
---

**The problem:** you see a flat image on the screen, but the model has three dimensions. If you cannot turn around it, you cannot know whether something is near or far, or whether two pieces touch.

In this chapter you will not model anything. You will learn to look, which is what you do most in Blender.

Open Blender. If a welcome window appears, click outside it. In front of you there is a scene with a cube, a camera and a light.

## The parts of the window

| Part | Where it is | What it is for |
| --- | --- | --- |
| **3D Viewport** | The center | Here you see and change the models |
| **Outliner** | Top right | The list of everything in the scene |
| **Properties** | Bottom right | The numbers and settings of the selected object |
| **Timeline** | Bottom | The animations. You will not use it until level 4 |

The first three show the same thing in different ways. If you select the cube in the 3D view, it is marked in the list and its numbers appear in the properties.

![Select an object, change a number and undo](../../assets/blender/clips/c01-panels.mp4)

Try it:

1. Click the cube. Its border turns orange: it is **selected**.
2. Click `Camera` in the list. Now the camera is the selected one.
3. In the properties, double-click `Location Y`, write another number and press `Enter`. The camera moves.
4. Press `Ctrl + Z` to **undo**. Use it without fear: almost everything can be undone.

## Move around the scene

There are only three movements, and all three use the middle button of the mouse, which is the wheel when you press it:

| I want to | Mouse | Trackpad |
| --- | --- | --- |
| **Turn** around | Middle button and drag | Two fingers |
| **Slide** the view | `Shift` + middle button and drag | `Shift` + two fingers |
| **Move closer** or away | Wheel | Pinch with two fingers |

![Turn, slide and zoom the view](../../assets/blender/clips/c01-nav.mp4)

Notice that the cube does not move. Your point of view moves. The numbers of `Location` are still zero.

### What if I get lost?

It happens to everyone at first: you go too close and the screen turns gray. Select an object in the list, put the mouse over the 3D view and press the `.` key of the numeric keypad. The view goes to the selected object.

If your keyboard has no numbers on the right, press `F3`, write `frame selected` and press `Enter`.

> `F3` finds any action of Blender by its name. If you forget a key, look for it there: the list also tells you which key it is.

## Look from the front, the side and the top

**Why are these views needed?** Because when you look diagonally you cannot compare sizes: what is near looks bigger. From the front and without that difference, two equal things look equal.

In the top right corner of the 3D view there is a drawing with three colors, called the **gizmo**. They are the three axes:

| Axis | Color | Direction |
| --- | --- | --- |
| X | Red | To the right |
| Y | Green | To the back |
| Z | Blue | Up |

Click the letter `Z` and you will see the scene from the top. With the numeric keypad it is faster:

| Key | View |
| --- | --- |
| Numpad `1` | From the front |
| Numpad `3` | From the right |
| Numpad `7` | From the top |
| Numpad `5` | Changes between the two ways of seeing |

![The view from the top, from the front and diagonal again](../../assets/blender/clips/c01-views.mp4)

The `5` key needs an explanation. In the **Perspective** view, distant things look small, as in a photo. In the **Orthographic** view, distance does not change the size. Use the first one to see how things look and the second one to measure.

## Save your work

Press `Ctrl + S`, choose a folder and write a name. Blender keeps everything in a `.blend` file.

Now create a folder for this tutorial. You will save one file for each piece in it, and you will use them again later.

## Common mistakes

| What happens | Why | What to do |
| --- | --- | --- |
| You press a key and nothing happens | The mouse is over another part of the window | Put the mouse over the 3D view and repeat |
| The wheel does not get any closer | The view reached its center | Select the object and press numpad `.` |
| Something disappeared | You pressed `H`, which hides | Press `Alt + H` |

## Challenges

1. Look at the cube from below and go back to the front view without using the gizmo.
2. Select the light in the list and make the view go to it.
3. Set the view from the top. Which axis color can you not see, and why?

## Explain it yourself

Explain in your own words the difference between moving an object and moving the view. How can you check which of the two changed?
