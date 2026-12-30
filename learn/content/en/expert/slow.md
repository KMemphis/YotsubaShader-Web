---
title: What is slow and what to use instead
summary: The causes that slow down a shader, sorted by importance, and an alternative for each one.
order: 27
---

There are thousands of tips to speed up shaders. Almost all of them come from the five ideas in chapter 2. Here they are sorted: **the first ones save a lot and the last ones, a little.** Always start from the top.

## 1. Calculate fewer pixels

The fastest pixel is the one you do not calculate.

| Slow | Instead |
| --- | --- |
| Drawing what will be covered later | From near to far, without `discard()` (chapter 9) |
| A soft effect at full size | At half the size: four times fewer pixels |
| Huge, almost transparent particles | Fewer particles, cut to their shape |
| A whole pass for an effect in one corner | A rectangle that covers only that area |

**Half resolution** is the easiest saving there is. Use it for everything blurry: glow, smoke, fog, soft shadows. Do not use it for sharp edges or text.

## 2. Read less memory

Compare two ways to blur an image with radius 12.

**Slow:** reading all the neighbors in a square. That is `25 × 25 = 625` reads per pixel.

**Fast:** a horizontal blur and then a vertical one. The result is the same, because the weight of each neighbor is a multiplication: `weight(x) × weight(y)`. You can do one part first and the other one after.

Also, each read is placed **between** two pixels. The sampler returns both already mixed for the price of one.

| Way | Reads per pixel | Measured |
| --- | --- | --- |
| Square | 625 | 12.4 ms |
| Two lines, reading two by two | 26 | 2.8 ms |
| Two lines, at half the size | 26, in a quarter of the pixels | 2.2 ms |

These are measurements on a Mac at 1348 × 684. Both shaders are in `Blur.cs`, from chapter 25, so that you can check it.

![The square and the two lines give the same image with very different times](../../assets/expert/en/see-slow.mp4)

Other ways to read less:

| Slow | Instead |
| --- | --- |
| Three textures with a single channel each | One texture with the three channels |
| A large texture without mipmaps | With mipmaps |
| Uncompressed texture | Compressed format: BC on desktop, ASTC on phones |
| `RGBA32F` for everything | The smallest format that works: `RG16F`, `R8` |
| Reading scattered places | Reading neighbors together |

## 3. Leave early

An expensive loop almost always has pixels that do not need it.

- **Stop when nothing changes any more.** In the clouds, if `passing` is less than `0.01`, what is behind is not seen.
- **Ask the cheap question first.** If the shape says there is no cloud here, do not calculate the noise.
- **Start where the object starts.** Calculate where the ray enters and where it leaves, and take no steps in empty space.

Remember the first idea of chapter 2: leaving early helps when the **neighboring** pixels leave too.

## 4. Move the work somewhere else

Sort the places by how many times they run:

| Place | Times per frame |
| --- | --- |
| C#, sent in the ⟦uniform⟧ | 1 |
| ⟦Vertex⟧ | Thousands |
| ⟦Fragment⟧ | Millions |

Each calculation should be **as high in this table as possible**. If a value is the same for every pixel, such as `sin(Time)` or an already multiplied matrix, calculate it in C#. If it changes slowly over the model, calculate it in ⟦Vertex⟧.

There is a fourth place: **before the game starts**. Noise that does not change can be a texture.

## 5. Decisions

"Never use `if`" is old advice, and today it is wrong. It depends on who decides:

| The condition depends on | Cost |
| --- | --- |
| A ⟦uniform⟧: they all decide the same | Almost nothing |
| A large area of the image | Little, and it can save a lot |
| Each pixel on its own | Both parts are run |

Replacing an `if` with `mix` is not free either: `mix` **always** calculates both sides. It is worth it if they are cheap.

## 6. Small calculations

This comes last, and you only notice it inside long loops.

| Instead of | Write | Why |
| --- | --- | --- |
| `pow(x, 2f)` | `x * x` | One multiplication |
| `length(a) < length(b)` | `dot(a, a) < dot(b, b)` | No roots |
| `x / 5f` inside a loop | `x * 0.2f` | Dividing is slower |
| `matrix * vector * number` | `matrix * (vector * number)` | Fewer multiplications |
| `atan` to rotate | A matrix with `sin` and `cos` already calculated | `sin`, `cos` and `atan` are expensive |

The compiler already does some of them. That is why they come last: **write clear code first** and change only what you have measured.

On phones, 16-bit numbers can be twice as fast and use less battery. They are enough for colors, but not for positions.

## 7. Compute

| Slow | Instead |
| --- | --- |
| Groups of `1` | Groups of `64` |
| One counter shared by everyone | Each one writes in its own cell |
| Many barriers in a row | Launch together the work that does not depend on each other |
| Bringing data to the processor on every frame | Leaving the data on the GPU |

## What you should never do

- **Optimize without measuring.** You can make the code harder and gain nothing.
- **Change three things at once.** You will not know which one worked.
- **Lose quality that people notice.** Compare both images at real size and in motion.

## Reason before you go on

1. A shader calculates `normalize(LightDirection)` at each pixel. Where should it be?
2. A glow takes 5 ms. Which two changes do you try first?
3. An `if` saves a shadow calculation in the areas that face away from the light. Is it worth it?

Answers: in C#, because it is the same for every pixel; two lines instead of a square, and half resolution; yes, because they are large areas and shadows are expensive.

## Explain it yourself

Explain why calculating at half resolution saves four times and not two.
