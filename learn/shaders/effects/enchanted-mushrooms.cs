title: Enchanted Mushrooms | Setas encantadas
model: mushrooms
loop: 5

== surface EnchantedMushrooms | Enchanted forest | Bosque encantado
palette: #0a1032 #2c50a0 #19e6cf #ff8a1f #ffedac
controls: Intensity=0.8 Intensity|Intensidad, Night=0.75 Night|Noche, Fireflies=0.65 Fireflies|Luciérnagas

float Blob(float3 p, float3 center, float radius)
{
    return 1f - smoothstep(radius * 0.6f, radius, distance(p, center));
}

float Firefly(float3 p, float size, float shift, float t)
{
    float3 q = p * size + float3(shift, shift * 1.7f, shift * 0.6f);
    float3 cell = float3(floor(q.X), floor(q.Y), floor(q.Z));
    float3 f = q - cell;
    float h = Hash(cell + float3(7f, 3f, 7f));
    float k = Hash(cell + float3(11f, 7f, 5f));
    float a = (t + h) * 6.2831853f;
    float3 center = float3(0.5f + 0.2f * cos(a), 0.5f + 0.2f * sin(a + k * 6f), 0.5f + 0.2f * sin(a));
    float d = distance(f, center);
    float core = 1f - smoothstep(0.07f, 0.17f, d);
    float halo = saturate(1f - d / 0.3f);
    float blink = 0.55f + 0.45f * sin((t * 2f + k) * 6.2831853f);
    return (core + halo * halo * 0.6f) * blink * step(0.5f, k);
}

float4 Surface(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float power = P.Intensity;
    float4 skin = BaseColor(uv);
    float lum = skin.X * 0.3f + skin.Y * 0.55f + skin.Z * 0.15f;

    float4 dusk = Mix(Ramp(0f), Ramp(0.25f), saturate(lum * 1.9f)) * (0.45f + 0.75f * Light(n));
    dusk = Mix(dusk, skin * Ramp(0.25f) * 1.8f, 0.3f);
    float4 color = Mix(skin * Light(n), dusk, P.Night);
    color = color + Ramp(0.3f) * (pow(Fresnel(p, n), 2f) * 0.55f * P.Night);

    float red = smoothstep(0.5f, 0.68f, skin.X);
    float warm = 1f - smoothstep(0.42f, 0.55f, skin.Y / max(skin.X, 0.01f));
    float noBlue = 1f - smoothstep(0.25f, 0.4f, skin.Z);
    float cap = red * warm * noBlue;

    float breath = 0.5f + 0.5f * sin((t * 2f - p.Y * 1.3f - p.X * 0.3f) * 6.2831853f);
    float kind = smoothstep(0.48f, 0.52f, Noise3(p * 3.3f + float3(7f, 2f, 9f), 64f));
    float4 lamp = Mix(Ramp(0.75f), Ramp(0.5f), kind);
    float4 capColor = lamp * (0.45f + 0.25f * Light(n) + 0.75f * breath * power);
    capColor = capColor + Ramp(1f) * (breath * breath * 0.22f * power);
    color = Mix(color, capColor, cap * saturate(power * 1.6f));

    float3 lantern = float3(-0.14f, -0.34f, 0.27f);
    float flicker = 0.82f + 0.12f * sin(t * 43.9823f) + 0.06f * sin(t * 81.68141f);
    float near = saturate(1f - distance(p, lantern) / 0.55f);
    color = color + (skin * 0.6f + float4(0.25f, 0.25f, 0.25f, 0f)) * Ramp(0.75f) * (near * near * 1.3f * flicker * power);
    float glass = Blob(p, lantern, 0.14f) * smoothstep(0.55f, 0.75f, skin.X) * (1f - smoothstep(0.35f, 0.5f, skin.Z));
    float4 blaze = Mix(Ramp(0.75f), Ramp(1f), saturate(skin.Y * 1.2f)) * (1.25f * flicker);
    color = Mix(color, blaze, glass * saturate(power * 1.6f));

    float pale = smoothstep(0.3f, 0.48f, skin.Z);
    float face = Blob(p, float3(-0.04f, -0.09f, 0.22f), 0.27f);
    float spirit = face * saturate(pale + 0.5f * smoothstep(0.55f, 0.9f, p.Z + 0.6f));
    float hood = face * pale;
    float4 clear = skin * (0.6f + 0.45f * Light(n)) + Ramp(0.75f) * (0.08f * flicker * power);
    color = Mix(color, clear, max(hood, spirit * pale));

    float fly = Firefly(p, 6f, 0.3f, t) + Firefly(p, 8.5f, 4.1f, frac(t + 0.37f));
    fly = saturate(fly) * P.Fireflies * saturate(power * 1.5f) * (1f - face) * (1f - cap);
    color = Mix(color, Ramp(1f) * 1.2f, saturate(fly * 1.3f));
    color.W = 1f;
    return color;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float wave = sin((t * 2f - p.Y * 1.3f) * 6.2831853f);
    float still = smoothstep(0.2f, 0.45f, distance(p, float3(-0.04f, -0.09f, 0.22f)));
    return float3(p.X, 0f, p.Z) * (wave * 0.025f * still * P.Intensity);
}
