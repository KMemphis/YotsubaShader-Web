title: Abyssal Octopus | Pulpo abisal
model: kraken
loop: 4

== surface AbyssalOctopus | Abyssal glow | Luz abisal
palette: #01040f #0b2f72 #00f5ff #ff1fd1 #f0ffff
controls: Intensity=0.8 Intensity|Intensidad, Waves=0.5 Wave count|Cantidad de olas

float Pulse(float c)
{
    float f = frac(c);
    float head = smoothstep(0f, 0.12f, f);
    float tail = 1f - smoothstep(0.12f, 0.5f, f);
    return head * tail;
}

float4 Surface(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float4 skin = BaseColor(uv);
    float lum = dot(float3(skin.X, skin.Y, skin.Z), float3(0.3f, 0.59f, 0.11f));

    float lime = smoothstep(0.18f, 0.36f, skin.Y - skin.Z) * smoothstep(-0.04f, 0.05f, skin.Y - skin.X) * smoothstep(0.25f, 0.45f, skin.Y);

    float d = length(p - float3(0.1f, 0.4f, -0.35f));
    d = d + (Noise3(p * 4f, 16f) - 0.5f) * 0.12f;
    float c = d * lerp(1f, 2.6f, P.Waves) - t * 2f;
    float cyan = Pulse(-c);
    float magenta = Pulse(0.5f - c);

    float4 deep = Mix(P.Color0, P.Color1, saturate(lum * 1.35f));
    deep = deep * (0.45f + 0.65f * Light(n));

    float plate = 0.3f + 1.1f * smoothstep(0.1f, 0.65f, lum);
    float4 color = Mix(deep, P.Color2 * (0.45f + 0.75f * plate), saturate(cyan * 1.15f * plate));
    color = Mix(color, P.Color3 * (0.45f + 0.75f * plate), saturate(magenta * 1.15f * plate));

    float crest = pow(saturate(max(cyan, magenta)), 5f);
    color = Mix(color, P.Color4, saturate(crest * plate * 0.55f));

    float rim = pow(saturate(Fresnel(p, n)), 2f);
    float4 rimColor = Mix(P.Color2, P.Color3, saturate(magenta * 1.5f));
    color = color + rimColor * (rim * (0.2f + 0.4f * max(cyan, magenta)));

    float beat = 0.5f + 0.5f * sin(t * 25.13274f);
    float4 eyeColor = Mix(P.Color2, P.Color3, saturate(magenta * 2f));
    eyeColor = Mix(eyeColor, P.Color4, saturate(0.3f + 0.45f * beat + crest));
    color = Mix(color, eyeColor * (1.05f + 0.25f * beat), lime);

    color = Mix(skin * Light(n), color, saturate(P.Intensity * 1.5f));
    color.W = 1f;
    return color;
}
