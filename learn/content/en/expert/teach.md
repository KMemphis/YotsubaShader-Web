---
title: Now it is your turn to teach
summary: How to check that you have mastered shaders, a map to choose techniques and a way to analyze any effect.
order: 29
---

You have reached the end. This chapter adds no technique. It gives you three tools to use all the ones you have, and a way to check that you understand them.

## 1. A map to choose

Start with what you want, not with the technique:

| You want | Think of | Chapter |
| --- | --- | --- |
| A sharp shape at any size | 2D distances | 5 |
| Shapes that melt together or repeat without end | 3D distances | 6 and 7 |
| Something that does not flicker from far away | Derivatives and mipmaps | 4 and 8 |
| Comic lines, or effects that use the data of the scene | Several outputs | 10 |
| An object that blocks the light | Shadow map | 11 |
| Glass, smoke or fire | Blending, order or additions | 12 |
| Relief without more triangles | Parallax | 13 |
| Thousands of things that move | Compute | 14 to 16 |
| A point that depends on its neighbors and on time | Ping-pong | 17 and 21 |
| Counting, or choosing a few among many | Atomic operations and lists | 18 |
| Geometry that changes | Vertex pulling | 19 |
| A huge number of objects | Culling and indirect draw | 20 |
| Smoke that reacts | Advection and fluids | 22 |
| Something you can go inside | Volumes | 23 |
| More quality than fits in one frame | Accumulation | 24 |

## 2. How to analyze an effect you do not know

When you see something that amazes you, ask yourself these questions in order:

1. **What moves?** The shape, the color or the UVs?
2. **Does it have memory?** If it depends on what happened before, there is a texture or a buffer that remembers.
3. **Does it react to something?** To the distance, the angle, a hit, the depth.
4. **Where is it calculated?** Look at the borders. If the effect goes outside the silhouette of the model, it is a screen pass or there is more geometry.
5. **How is it blended?** If it only brightens, it is an addition. If it darkens, it is a mix.
6. **Which number goes from 0 to 1?** Almost every game effect has one, and someone moves it from the code.

Try it with one. A character turns into ash that flies in the wind:

| Question | Answer | Technique |
| --- | --- | --- |
| What moves? | The model disappears and particles are born | Cutting with noise, and compute |
| Does it have memory? | The particles do | A buffer |
| Where are they born? | Exactly where the model is cut | A list with an atomic counter |
| How do they fly? | With swirls | A field taken from the noise |
| How are they blended? | Ash darkens and embers brighten | Mix and addition |

You have never written that effect. And even so, you have just designed it.

## 3. The five ideas, once more

Techniques change over the years. The ideas behind them hardly do:

1. Many threads do the same thing at once.
2. A thread can only read what is already finished.
3. Pixels go in blocks of 2 × 2, and that is why they know their derivative.
4. The GPU drops work if you do not prevent it.
5. Calculating is fast and reading memory is slow.

When a new technique comes out, look for which of the five it uses. You will understand it in an afternoon.

## Check that you have mastered it

Cover the right column and answer out loud:

| Question | A good answer includes |
| --- | --- |
| Why does a blur need two passes? | A pixel cannot read what another one is calculating |
| How does the GPU know which mipmap to use? | The derivatives of the UVs |
| Why can `discard()` be expensive? | It prevents deciding the depth early |
| Why are there stains in a shadow map? | A pixel of the map stores a single distance for an area |
| Why does addition not need an order? | `a + b` is the same as `b + a` |
| Why do you need two buffers for the neighbors? | There is no order between threads |
| What does `atomicAdd` return? | The previous value: a free cell |
| Why an indirect draw? | The GPU is the one that knows the number |
| Why does the water store two heights? | The velocity needs two moments |
| Why does the randomness change on every frame? | So that the average gathers different samples |

If one of them is hard, go back to that chapter and do its **Explain it yourself** section.

## How to teach it

- **Start with the problem.** Nobody needs a shadow map until they try to make a shadow.
- **Use numbers.** A table with three rows explains more than a paragraph.
- **Show what fails.** Remove the margin of the shadows and let people see the stains.
- **Ask before you answer.** "What do you need for that?" is the most useful question there is.
- **Say when not to use it.** Someone who only knows the advantages does not know the technique yet.

## The last challenge

Create an effect that is not in any of the three tutorials. Then write a page that explains it, with these parts:

1. The problem.
2. The idea, divided into questions.
3. A table of numbers.
4. The shader.
5. What it costs and when not to use it.

Give it to someone who knows less than you. If they manage to change the effect and make something of their own, you will have finished the tutorial.
