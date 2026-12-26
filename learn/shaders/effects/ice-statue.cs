title: Ice Statue | Estatua de hielo
model: santa-summer
loop: 4

== surface IceStatue | Ice | Hielo
palette: #06204a #12529c #3f9bdc #a6def8 #f4fdff
controls: Intensity=0.95 Ice|Hielo, Frost=0.6 Frost|Escarcha, Sparkle=0.7 Sparkles|Destellos

float Shard(float3 p)
{
    float3 q = p * 11f;
    float3 cell = float3(floor(q.X), floor(q.Y), floor(q.Z));
    float near = 8f;
    float next = 8f;
    for (int i = 0; i < 27; i++)
    {
        int layer = i / 9;
        int row = (i - layer * 9) / 3;
        float x = i - layer * 9 - row * 3 - 1f;
        float y = row - 1f;
        float z = layer - 1f;
        float3 c = cell + float3(x, y, z);
        float3 seed = c + float3(Hash(c), Hash(c + float3(17f, 3f, 5f)), Hash(c + float3(5f, 29f, 11f)));
        float d = distance(q, seed);
        if (d < near)
        {
            next = near;
            near = d;
        }
        else if (d < next)
        {
            next = d;
        }
    }
    return next - near;
}

float Glint(float3 p, float t)
{
    float3 q = p * 13f;
    float3 cell = float3(floor(q.X), floor(q.Y), floor(q.Z));
    float3 local = q - cell - float3(0.5f, 0.5f, 0.5f);
    float pick = Hash(cell + float3(41f, 7f, 13f));
    float blink = pow(saturate(sin((t * 2f + Hash(cell)) * 6.2831853f)), 4f);
    float core = saturate(1f - length(local) * 2.2f);
    return core * core * blink * step(0.55f, pick) * 3f;
}

float4 Surface(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float4 skin = BaseColor(uv);
    float lum = saturate(skin.X * 0.35f + skin.Y * 0.5f + skin.Z * 0.15f);

    float depth = Fbm3(p * 3.5f, 32f);
    float tone = saturate(pow(lum, 0.7f) * 0.95f + (depth - 0.5f) * 0.3f + 0.04f);
    float4 ice = Ramp(tone) * (0.55f + 0.55f * Light(n));

    float rim = Fresnel(p, n);
    ice = ice + Ramp(0.55f) * (depth * depth * 0.3f);
    ice = Mix(ice, Ramp(0.8f), saturate(rim * rim * 0.75f));
    float shine = pow(saturate(dot(n, normalize(float3(0.4f, 0.6f, 0.7f)))), 24f);
    float side = pow(saturate(dot(n, normalize(float3(-0.7f, 0.2f, 0.5f)))), 40f);
    ice = ice + Ramp(1f) * (shine * 0.55f + side * 0.4f);

    float edge = 1f - smoothstep(0.02f, 0.12f, Shard(p));
    float patchy = smoothstep(0.35f, 0.7f, Noise3(p * 4f, 32f) + saturate(n.Y) * 0.35f);
    float frost = saturate(edge * patchy * P.Frost * 1.3f);
    ice = Mix(ice, Ramp(0.92f), frost * 0.8f);
    float dust = smoothstep(0.55f, 0.95f, n.Y) * smoothstep(0.35f, 0.75f, Noise3(p * 18f, 64f));
    ice = Mix(ice, Ramp(1f), dust * P.Frost * 0.7f);

    float wave = abs(frac(p.Y * 0.45f + p.X * 0.25f - t) - 0.5f);
    float band = saturate(1f - wave * 6f);
    ice = ice + Ramp(0.75f) * (band * band * (0.3f + frost * 0.6f) * P.Sparkle);
    float glint = Glint(p, t) * (0.4f + band * 1.6f) * P.Sparkle;
    ice = ice + Ramp(1f) * glint;

    float4 color = Mix(skin * Light(n), ice, P.Intensity);
    color.W = 1f;
    return color;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    float spike = pow(saturate(Noise3(p * 10f, 64f) * 1.25f - 0.15f), 3f);
    return normalize(p) * (spike * 0.045f * P.Frost * P.Intensity);
}
