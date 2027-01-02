---
title: Move, rotate and measure
summary: Place objects with exact numbers, in meters, and make your first piece of furniture.
order: 2
part: Fundamentals
---

**The problem:** if you make a table by eye, it can end up as big as a house. On its own it looks fine, but when you put a chair or a person beside it, nothing will fit.

You will make a desk with real measurements. It is the first piece of furniture of the study, and you will use it again in chapter 16.

![The finished desk, with its measurements](../../assets/blender/desk.jpg)

Before you start, look at a table in your home and think of it as boxes:

- **How many boxes do I need?** One for the top and four for the legs.
- **How big is each one?** Measure it, do not guess.
- **Where does each one go?** The legs, at the corners, and the top above them.

| Piece | Width (X) | Depth (Y) | Height (Z) |
| --- | --- | --- | --- |
| Top | 1.4 m | 0.7 m | 0.05 m |
| Leg | 0.06 m | 0.06 m | 0.7 m |

The whole table is 0.75 m high: 0.7 from the leg and 0.05 from the top. That is the normal height of a desk.

## The three actions

Everything you can do with a whole object fits in three actions:

| Key | Action | Example |
| --- | --- | --- |
| `G` | **Move** | `G`, `Z`, `1`, `Enter`: goes up 1 meter |
| `R` | **Rotate** | `R`, `Z`, `90`, `Enter`: turns 90 degrees |
| `S` | **Scale** | `S`, `2`, `Enter`: twice as big |

After the key you can write an axis and a number. Without an axis, the object moves in the direction of your mouse. Without a number, the mouse decides how much. `Enter` or a click confirm, and `Esc` cancels.

## The top

Start with the cube that Blender brings. Delete the camera and the light: select them, press `X` and confirm.

1. Select the cube and press `N` over the 3D view. A panel with its numbers opens.
2. Double-click the first number of **Dimensions**. Write `1.4` and press `Tab`, `0.7` and `Tab`, `0.05` and `Enter`.
3. Press `G`, `Z`, write `0.725` and press `Enter`.
4. Press `Ctrl + A` and choose **Scale**.

![Give the top its measurements and raise it](../../assets/blender/clips/c02-desk.mp4)

**Why 0.725 and not 0.7?** Because the number of `Location` is the center of the top. The top is 0.05 high, so there is 0.025 from its center to its lower edge. 0.7 from the leg plus 0.025 is 0.725.

### Why you have to apply the scale

Look at the panel before and after step 4:

| | Scale X | Scale Y | Scale Z | Dimensions |
| --- | --- | --- | --- | --- |
| Before | 0.7 | 0.35 | 0.025 | 1.4 × 0.7 × 0.05 |
| After | 1 | 1 | 1 | 1.4 × 0.7 × 0.05 |

The top measures the same. What changes is how Blender stores it. Before, it was a flattened cube of 2 meters, and after, it is a box with its true size.

If you do not apply it, everything you do later is also flattened: a rounded edge of 1 cm would measure 0.7 cm across and 0.025 cm up. **Apply the scale whenever you change the size of an object.**

## The legs

1. Press `Shift + A`, write `mesh cube` and press `Enter`. A new cube appears.
2. In **Dimensions**, write `0.06`, `0.06` and `0.7`.
3. In **Location**, write `0.64`, `0.29` and `0.35`.
4. Press `Shift + D` to **duplicate**. Then, `X`, `-1.28` and `Enter`. Now there are two legs.
5. Hold `Shift` and click the first leg, to select both.
6. Press `Shift + D`, `Y`, `-0.58` and `Enter`. Now there are four.

![Make one leg and duplicate it](../../assets/blender/clips/c02-legs.mp4)

The numbers come from the measurements. The top is 1.4 wide, so its edge is 0.7 from the center. You subtract 0.03, which is half a leg, and another 0.03 so that the leg is a little further in: 0.64. The other leg is at the same number but negative, so the distance between them is 1.28.

> In the search of `Shift + A`, write `mesh cube` and not just `cube`. There is another similar object, made of balls that join together, which is no use for modeling.

## The origin

Every object has an orange dot, called the **Origin**. It is the point that is placed at `Location`, and the object turns around it.

**Where do I need it?** Think about how you will use the object. A piece of furniture stands on the floor, so its origin should be at the bottom, in the center. A door turns on its hinge, so its origin should be at the hinge.

1. Press `A` to select everything.
2. Hold `Shift` and click the top. Its border becomes lighter: it is the **active** object.
3. Press `Ctrl + J`. The five boxes are joined into one object.
4. Press `F3`, write `origin to 3d` and press `Enter`. The origin goes to the center of the scene, which is on the floor.
5. Press `Ctrl + A` and choose **All Transforms**.
6. Press `F2` and name it `Desk`.

![Join the pieces and put the origin on the floor](../../assets/blender/clips/c02-origin.mp4)

Check it: press `R`, `Z`, `30` and `Enter`. The desk turns around its center, without leaving the floor. Undo it with `Ctrl + Z`.

Save the file with the name `desk.blend`.

## Common mistakes

| What happens | Why | What to do |
| --- | --- | --- |
| The object turns around a distant point | Its origin is not where you think | `F3`, `origin to geometry`, and place it again |
| `Shift + D` and `Esc` leave two objects in the same place | `Esc` cancels the movement, but the copy already exists | `Ctrl + Z` until it disappears |
| The wrong piece moves | Something else was selected | Look at the list before you press `G` |

## Challenges

1. Make a chair with boxes. Measure a real one: the seat is almost always 0.45 m from the floor.
2. Make a shelf 1.8 m high with five boards at the same distance. What calculation gives you that distance?
3. Put the chair next to the desk. Do the legs of a person fit?

## Files

- [desk.blend](/assets/blender/files/desk.blend): the finished desk.

## Explain it yourself

Explain what the origin is to someone who has never used Blender. Say where you would put it in a door, in a ceiling lamp and in a sword, and why.
