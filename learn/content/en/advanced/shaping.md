---
title: Functions that give shape
summary: What number goes into each function, what number comes out and what you see on the screen. Then, how to combine them to create new shapes.
order: 5
---

**What you want to achieve:** think of a shape and know which function draws it.

**What do you need?** To know six functions. You do not have to memorize formulas. For each one it is enough to know **what number goes in, what number comes out and what you see**.

## What a function does

A function receives a number and returns another one. The number it receives is the **input**. The number it returns is the **output**.

In `Workshop`, the output is shown as a gray: `0` is black, `1` is white and `0.5` is a medium gray.

`Fragment` runs once for each pixel. Each pixel has its own input, so each one gets its own output. **The shape you see is all those answers together.**

In this chapter the input will almost always be the height, `p.Y`:

| Place on the model | `p.Y` |
| --- | --- |
| At the very bottom | -1 |
| At the center | 0 |
| At the very top | 1 |

## How to read the graphs

Each function has a graph. You read it like this:

1. Find the input at the bottom, on the horizontal line.
2. Go up to the pink line.
3. Look to the left for the number at that height. That number is the output.

The white dots are the values that we will calculate by hand. The band of grays at the bottom is what you would see on the screen.

Open `Workshop` with the jar. Each section says which **Test** number you have to choose.

## ⟦step⟧: yes or no

A number goes **in**. `0` or `1` comes **out**, and never a value in between.

`step(limit, x)` asks a single question: has `x` reached the limit? If it has not, it returns `0`. If it has reached it or gone past it, it returns `1`.

![Graph of step: it is 0 up to the limit and 1 from there on](../../assets/advanced/en/step.svg)

With the limit at `0.3`:

| Height of the pixel | Has it reached 0.3? | Out | You see |
| --- | --- | --- | --- |
| -0.5 | No | 0 | Black |
| 0.3 | Yes, exactly | 1 | White |
| 0.8 | Yes | 1 | White |

All the pixels below `0.3` are black and all the others are white. That is why a cut appears.

**Try it.** Set **Test** to `3` and change **Move**. That value is the limit, so the cut goes up and down.

![Test at 3 and the changes on the jar](../../assets/advanced/en/see-step.mp4)

**Use it to** separate two areas with a hard edge.

## ⟦smoothstep⟧: a change little by little

A number goes **in**. A value between `0` and `1` that changes little by little comes **out**.

`step` has one limit. `smoothstep(a, b, x)` has two: `a` is where the change starts and `b` is where it ends.

- Before `a`, the output is `0`.
- After `b`, the output is `1`.
- Between the two, the output goes up from `0` to `1`.

![Graph of smoothstep: it goes up smoothly from 0 to 1 between the two limits](../../assets/advanced/en/smoothstep.svg)

With `a = -0.3` and `b = 0.3`:

| Height of the pixel | Where it is | Out | You see |
| --- | --- | --- | --- |
| -0.5 | Before `a` | 0 | Black |
| -0.15 | A quarter of the way | 0.16 | Very dark gray |
| 0 | Half of the way | 0.5 | Medium gray |
| 0.15 | Three quarters of the way | 0.84 | Light gray |
| 0.5 | After `b` | 1 | White |

Look at the second value: a quarter of the way gives `0.16`, and not `0.25`. The rise starts slowly, speeds up and slows down again. That is why you cannot notice where it starts or where it ends.

**Try it.** Set **Test** to `4`. **Move** changes the center of the change. **Width** separates the two limits: with a small value the edge is hard, and with a big one it is very soft.

![Test at 4 and the changes on the jar](../../assets/advanced/en/see-smoothstep.mp4)

**Use it for** soft edges and for things that appear little by little. It is almost always better than `step`, because a hard edge looks jagged.

> [!IMPORTANT]
> The first limit has to be smaller than the second one. If you need it to go down from `1` to `0`, write `1f - smoothstep(a, b, x)`.

## ⟦exp⟧: a line of light

A distance goes **in**. `1` comes **out** if the distance is zero, and a smaller and smaller number as the distance grows.

A line of light is very bright at its center and fades toward the sides. **What do I need to draw it?** Two things: the distance from each pixel to the line, and a function that goes down when that distance grows.

**First, the distance.** If the line is at height `0.2`, the subtraction `p.Y - 0.2f` says how far away it is:

- A pixel at height `0.2` gives `0`: it is on the line.
- A pixel at height `0.7` gives `0.5`: it is above.
- A pixel at height `-0.3` gives `-0.5`: it is below.

The last two are equally far, but one has a negative sign. `abs` removes the sign, and both are `0.5`. Now we have the distance.

**Then, the function that goes down.** `exp(-distance * 4f)` does that work. The minus sign is what makes it go down.

![Graph of exp: it is 1 at the center and goes down on both sides](../../assets/advanced/en/exp.svg)

| Distance | `exp(-distance * 4f)` | You see |
| --- | --- | --- |
| 0 | 1 | White |
| 0.25 | 0.37 | Dark gray |
| 0.5 | 0.14 | Almost black |
| 1 | 0.02 | Black |

It goes down fast at first and slowly at the end. That creates a very light center and a soft halo around it.

The `4` decides the thickness. With a bigger number, the output drops sooner and the line is thinner. With a smaller one, the line is thicker.

**Try it.** Set **Test** to `5`. **Move** changes the height of the line and **Width** changes its thickness.

![Test at 5 and the changes on the jar](../../assets/advanced/en/see-exp.mp4)

**Use it for** lines of light, halos, rings and waves. You only have to change the distance: the distance to a height draws a band, and the distance to a circle draws a ring.

![A cut with step, a gradual change with smoothstep and a line of light with exp, on the jar](../../assets/advanced/taller2.jpg)

## ⟦pow⟧: make the light area narrower

A number between `0` and `1` goes **in**. An equal or smaller number comes **out**.

`pow(x, 5f)` multiplies `x` by itself five times: `x * x * x * x * x`.

**Why does the result go down?** Because multiplying by a number smaller than `1` always gives less. Half of a half is a quarter: `0.5 * 0.5 = 0.25`. If you keep multiplying, less and less is left.

![Graph of pow with exponent 5: it stays near 0 and goes up at the end](../../assets/advanced/en/pow.svg)

| In | `pow(x, 2f)` | `pow(x, 5f)` |
| --- | --- | --- |
| 0 | 0 | 0 |
| 0.5 | 0.25 | 0.03 |
| 0.9 | 0.81 | 0.59 |
| 1 | 1 | 1 |

`0` is still `0` and `1` is still `1`. The values in the middle get darker. Only the part that was already very close to `1` stays light, and that is why the light area gets narrower.

**Try it.** Set **Test** to `6`. The input is `1f - front`: it is `1` on the rim of the model and `0` where the surface faces the camera. Lower **Width** and the rim gets thinner.

![Test at 6 and the changes on the jar](../../assets/advanced/en/see-pow.mp4)

**Use it for** small highlights and thin rims.

## ⟦fract⟧: repeat

Any number goes **in**. Only its decimals come **out**, so the output is always between `0` and `1`.

`fract(2.3f)` removes the `2` and leaves `0.3`.

![Graph of fract: it goes up from 0 to 1 and starts again at each whole number](../../assets/advanced/en/fract.svg)

| In | Out |
| --- | --- |
| 0.3 | 0.3 |
| 0.9 | 0.9 |
| 1 | 0 |
| 1.3 | 0.3 |
| 2.3 | 0.3 |

The numbers `0.3`, `1.3` and `2.3` give the same result. **That is why it repeats:** the output goes up from `0` to `1`, jumps to `0` and starts again at each whole number.

The height of the model only goes from `-1` to `1`, and two repetitions fit there. **How do I get more?** By multiplying the input. `p.Y * 4f` goes from `-4` to `4`, and eight fit there.

`floor` is its partner. It returns the whole part: `floor(2.3f)` is `2`. `fract` says at what point of the repetition you are, and `floor` says **in which one** of them.

**Try it.** Set **Test** to `7` and lower **Width** to see more repetitions.

![Test at 7 and the changes on the jar](../../assets/advanced/en/see-fract.mp4)

**Use it to** repeat a shape in space, or a movement in time: `fract(Data.Time)` goes from `0` to `1` once per second.

## ⟦sin⟧: go up and down without jumps

Any number goes **in**. A number that goes up and down again and again comes **out**.

`fract` jumps from `1` to `0`. `sin` does not jump: it goes up slowly, reaches the top, goes down and goes up again.

Its output goes from `-1` to `1`, and we want `0` to `1`. You fix it in two steps, the same ones you used to see the normals:

1. `* 0.5f`: `-1..1` becomes `-0.5..0.5`.
2. `+ 0.5f`: `-0.5..0.5` becomes `0..1`.

![Graph of sin taken to values between 0 and 1: it goes up and down without jumps](../../assets/advanced/en/sin.svg)

| In | `sin(x)` | `sin(x) * 0.5f + 0.5f` |
| --- | --- | --- |
| 0 | 0 | 0.5 |
| 1.57 | 1 | 1 |
| 3.14 | 0 | 0.5 |
| 4.71 | -1 | 0 |
| 6.28 | 0 | 0.5 |

At `6.28` it is the same again as at `0`, and everything repeats. That number is two times pi.

**Try it.** Set **Test** to `8` and change **Width**.

![Test at 8 and the changes on the jar](../../assets/advanced/en/see-sin.mp4)

**Use it for** waves and for lights that turn on and off smoothly.

![Repetition with fract, a wave with sin and noise, on the jar](../../assets/advanced/taller3.jpg)

The third image is noise. It has its own chapter later on.

## How to choose the function

Describe what you want to see and look for the closest sentence:

| I want… | Function |
| --- | --- |
| two areas with a cut between them | `step` |
| one area to become the other little by little | `smoothstep` |
| something to shine in one place and fade with distance | `exp(-abs(distance))` |
| a light area to be narrower | `pow` |
| something to repeat and start again suddenly | `fract` |
| something to go up and down without stopping | `sin` |

## Join two results

Each function gives a mask: a number between `0` and `1` for each pixel. To create a new shape you can join two masks with an operation.

Take a single pixel, where the first mask is `a = 0.8` and the second one is `b = 0.3`:

| I want | Operation | Calculation | Out |
| --- | --- | --- | --- |
| To see only where both are | `a * b` | 0.8 × 0.3 | 0.24 |
| To see where either of them is | `max(a, b)` | The bigger one | 0.8 |
| The opposite of `a` | `1f - a` | 1 − 0.8 | 0.2 |
| To take `b` out of `a` | `a * (1f - b)` | 0.8 × 0.7 | 0.56 |
| To add the two lights | `a + b` | 0.8 + 0.3 | 1.1 |

Multiplication is the one you will use the most. If one of the two is `0`, the result is `0`. In other words: **one mask decides where the other one can be seen.**

The sum can go above `1`. On the screen it looks white, but later we will use that extra light to create a glow.

### A complete example

**Idea:** "lines that climb, but only on the rim".

The sentence has two parts, so there are two masks.

**First mask: lines that climb.** They repeat, so start with `fract`:

```csharp
float ramp = fract(p.Y * 4f - Data.Time);
```

`p.Y * 4f` creates eight repetitions. Subtracting time moves them up. But `fract` gives wide gradients, and we want thin lines. The function that makes a light area narrower is `pow`:

```csharp
float lines = pow(ramp, 8f);
```

Where `ramp` was `0.5`, there is now `0.004`. Where it was `0.9`, there is `0.43`. Only the end of each gradient is left: a line.

**Second mask: the rim.** `front` is `1` where the surface faces the camera. We want the opposite, and narrower:

```csharp
float rim = pow(1f - front, 2f);
```

**Join the two.** "Only on the rim" means that both have to be there, so they are multiplied:

```csharp
float number = lines * rim;
```

Check the result with two pixels that are on the same line:

| Pixel | `lines` | `front` | `rim` | `number` |
| --- | --- | --- | --- | --- |
| Near the rim | 0.43 | 0.2 | 0.64 | 0.28 |
| At the center | 0.43 | 0.9 | 0.01 | 0.004 |

The line shows on the rim and disappears at the center. In a game, this effect marks an object that the player can use.

## Change what goes in

So far you have changed the output. You can also leave the function alone and change **the input**. This way the shape moves, changes size or gets warped.

We start with a band of light at the center of the model:

```csharp
float band = exp(-abs(p.Y) * 8f);
```

It shines where the input is `0`, and right now that happens at height `0`. To know what any change does, always ask yourself the same question: **where is the input 0 now?**

**Move it.** The input is `p.Y - 0.5f`. It is `0` when `p.Y` is `0.5`. The band goes up to height `0.5`.

**Make it climb by itself.** The input is `p.Y - Data.Time`. At second `0` it is `0` at height `0`. Half a second later, it is `0` at height `0.5`. The band climbs with time.

**Make it thinner.** The input is `p.Y * 3f`. It is still `0` at the center, so the band does not move. But at height `0.2` the input used to be `0.2`, and now it is `0.6`. The function receives a distance that is three times bigger and fades three times sooner.

**Make it wavy.** The input is this one:

```csharp
float bent = p.Y + sin(p.X * 10f) * 0.1f;
float band = exp(-abs(bent) * 8f);
```

Now the input also depends on `p.X`, which says how far the pixel is to one side or the other. Look at where it is `0`:

- Where `sin` is `0`, at height `0`.
- Where `sin` is `1`, the input is `p.Y + 0.1f`, and it is `0` at height `-0.1`.
- Where `sin` is `-1`, the input is `p.Y - 0.1f`, and it is `0` at height `0.1`.

At each place in `X`, the band is at a different height. That is why it stops being straight and becomes wavy.

This last change is the most useful one of the chapter. **Many complex effects are a simple shape with a warped input.** The energy veins that you will make later come from this idea.

## Summary

- A function receives a number and returns another one. Each pixel does that calculation with its own number.
- To choose a function, describe in words what you want to see.
- To join two shapes, use an operation. Multiplication leaves only what is in both.
- To move or warp a shape, change what goes in and ask where it is `0` now.

## Challenges

Do them in `Workshop`, adding an `if` with a new test number. Before you save, calculate the output of two pixels by hand.

1. **A band that climbs and starts again at the bottom.** Which function starts again? Hint: its output goes from `0` to `1`, and the height goes from `-1` to `1`.
2. **A ring** around the point `(0, 0.3, 0.5)`. Hint: `length(p - point) - radius` is `0` exactly on the ring.
3. **A ring that grows and starts again.** Which part of the input has to change with time?
4. **Slanted bands.** Hint: instead of `p.Y`, use `p.Y + p.X`. Where is that sum `0`?
5. Join the ring with the bands in three different ways, and explain in one sentence what each one does.
