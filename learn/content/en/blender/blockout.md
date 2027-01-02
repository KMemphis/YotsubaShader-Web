---
title: From a drawing to the big shapes
summary: Use a reference image and build a telescope starting with what you see most.
order: 4
part: Fundamentals
---

**The problem:** the lantern came from a list of numbers that was already made. When you invent your own objects, nobody will give you that list. You have to get it from a photo or a drawing.

You will make an old telescope from this image. Download it: [telescope-front.jpg](/assets/blender/telescope-front.jpg).

![The drawing of the telescope, with a ruler at the edge](../../assets/blender/telescope-front.jpg)

## Look before you model

Do not start with the rings or the screws. Make three lists:

| Size | What the telescope has | Can you see it from far away? |
| --- | --- | --- |
| Big | The tube and the three legs | Yes |
| Medium | The column, the center of the legs and the eyepiece | A little |
| Small | The rings and the tips | No |

**Why in this order?** Because a big mistake spoils everything you do later. If the legs are wrong, it does not matter how pretty the rings are. And changing a box takes a second, while changing a finished piece takes an hour.

This model made of simple shapes is called a **blockout**. In this chapter you do the big and the medium. The small comes in the next modeling chapter, number 6.

## Bring in the image

1. In a new file, delete everything. Press numpad `1` to look from the front.
2. Press `Shift + A`, write `reference` and press `Enter`.
3. Choose `telescope-front.jpg` and press the blue button.

![Add the reference image](../../assets/blender/clips/c04-ref.mp4)

### Give it its true size

**How big is the image?** Look for a measurement you know. This one brings a ruler that goes from 0 to 2 meters, so the whole image is 2 meters high. In a photo without a ruler, look for something whose size you know: a door, a chair or a hand.

1. With the image selected, open its tab in the properties: it is the last one, with the drawing of a photo.
2. In **Size**, write `2`.
3. In **Depth**, choose **Back**. This way it never covers the model.
4. Check **Opacity** and write `0.5`.
5. Press `G`, `Z`, `1` and `Enter`. The floor of the drawing is now on the floor of the scene.

![Give the image its size and its place](../../assets/blender/clips/c04-size.mp4)

## The tube

The tube of the drawing is four cylinders in a line. Measure them with the ruler:

| Piece | Thickness | Length | Center in X |
| --- | --- | --- | --- |
| Main tube | 0.11 | 0.7 | 0 |
| Front part | 0.14 | 0.25 | 0.475 |
| Back part | 0.064 | 0.2 | -0.45 |
| Eyepiece | 0.04 | 0.08 | -0.59 |

1. Add a `mesh cylinder`. In **Dimensions**, write `0.11`, `0.11` and `0.7`.
2. Press `R`, `Y`, `90` and `Enter` to lay it down. Press `G`, `Z`, `1.35` and `Enter` to raise it.
3. Press `Alt + Z`. It is **X-Ray**: the model becomes transparent and you see the drawing behind it.
4. Press `Shift + D`, `X`, `0.475` and `Enter`. Change its measurements to `0.14`, `0.14` and `0.25`.
5. Press `Shift + D`, `X`, `-0.925` and `Enter`. Measurements: `0.064`, `0.064` and `0.2`.
6. Press `Shift + D`, `X`, `-0.14` and `Enter`. Measurements: `0.04`, `0.04` and `0.08`.

![The four cylinders of the tube, over the drawing](../../assets/blender/clips/c04-tube.mp4)

When you duplicate a piece, the copy is already turned and at the correct height. You only change what is different.

## The column and one leg

1. Add another cylinder of `0.07`, `0.07` and `0.19`. Raise it 1.215.
2. Duplicate it, lower it 0.13 and give it `0.15`, `0.15` and `0.07`. It is the center where the legs come from.
3. Add a `mesh cube` of `0.045`, `0.035` and `1.12`.
4. In **Location**, write `0.275`, `0` and `0.565`. In **Rotation Y**, write `-23.6`.

![The column, the center and the first leg](../../assets/blender/clips/c04-stand.mp4)

**Where does 23.6 come from?** The leg goes from the center, 0.05 away from the axis, to the floor, 0.5 away. It opens 0.45 while it goes down 1.03. That is the angle of a triangle with those two sides. If you do not want to do the calculation, turn the leg with the mouse until it matches the drawing: the result is the same.

## The other two legs

A tripod has three equal legs, 120 degrees apart. Do not make the second one by hand: **turn a copy around the center**.

1. Press `.` and choose **3D Cursor**. The red and white point at the center of the scene becomes the center of the rotations.
2. Press `Shift + D` and, without confirming, `R`, `Z`, `120` and `Enter`.
3. Press `Shift + R`. Blender repeats the last action, and the third leg appears.
4. Press `Alt + Z` to remove the transparency and turn the view.

![The three legs, turned around the center](../../assets/blender/clips/c04-legs.mp4)

When you finish, press `.` and choose **Median Point** again, which is the normal option.

## Check the silhouette

**How do I know if it is going well?** Look only at the silhouette, without lights or details. If you can recognize the object that way, the big shapes are right.

In the top right corner of the 3D view, open the small arrow next to the four circles. In **Lighting**, choose **Flat**. Move away until the telescope looks small and ask yourself these questions:

- Is it clear what it is?
- Is there a part that looks too thick or too thin?
- Does it look stable, or does it look like it will fall?

Go back to **Studio** when you finish. Save the file as `telescope.blend`.

## Common mistakes

| What happens | Why | What to do |
| --- | --- | --- |
| The image appears crooked | You were not looking from the front when you added it | Delete it, press numpad `1` and repeat |
| You move the image by accident | It is an object like the others | Always select the model, and undo if it moves |
| It matches from the front, but not from the side | A drawing from the front does not say how deep things are | Look at another photo, or decide it yourself and check it by turning the view |

## Challenges

1. Make the blockout of a bicycle in ten minutes. Use a clock and stop when it rings.
2. Find a photo of an old chair and get its measurements from the height of the seat, which is 0.45 m.
3. Change the proportions of the telescope so that it looks like it belongs to a child. What did you change?

## Files

- [telescope-front.jpg](/assets/blender/telescope-front.jpg): the drawing.
- [telescope-blockout.blend](/assets/blender/files/telescope-blockout.blend): the telescope in big shapes.

## Explain it yourself

Explain why a telescope with perfect rings and badly measured legs looks worse than one without rings and with the right measurements.
