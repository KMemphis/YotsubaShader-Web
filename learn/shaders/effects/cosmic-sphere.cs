title: Cosmic Sphere | Esfera cósmica
model: orrery
loop: 6

== surface CosmicSphere | Cosmic orrery | Planetario cósmico
palette: #0d0b45 #2463f0 #a03cff #ffac26 #fff2c9
controls: Energy=0.7 Golden energy|Energía dorada, Galaxy=0.75 Galaxy glow|Brillo de la galaxia, Stars=0.7 Stars|Estrellas

float Lum(float2 uv)
{
    float4 c = BaseColor(uv);
    return c.X * 0.3f + c.Y * 0.59f + c.Z * 0.11f;
}

float Around(float2 uv, float s)
{
    float sum = Lum(uv + float2(s, 0f)) + Lum(uv - float2(s, 0f));
    sum = sum + Lum(uv + float2(0f, s)) + Lum(uv - float2(0f, s));
    return sum * 0.25f;
}

float StarField(float3 q, float scale, float t)
{
    float3 g = q * scale;
    float3 cell = float3(floor(g.X), floor(g.Y), floor(g.Z));
    float h = Hash(cell);
    float h2 = Hash(cell + float3(17f, 5f, 31f));
    float h3 = Hash(cell + float3(3f, 41f, 11f));
    float3 center = cell + float3(0.3f + 0.4f * h2, 0.3f + 0.4f * h3, 0.3f + 0.4f * h);
    float d = distance(g, center);
    float turns = 1f + floor(h3 * 3f);
    float twinkle = 0.5f + 0.5f * sin((t * turns + h2) * 6.2831853f);
    float spot = saturate(1f - d / 0.38f);
    return spot * spot * step(0.45f, h) * (0.2f + 1.8f * twinkle * twinkle);
}

float4 GalaxyColor(float3 q, float t)
{
    float3 axis = normalize(float3(0.4f, 0.1f, 0.9f));
    float3 side = normalize(cross(float3(0f, 1f, 0f), axis));
    float3 up = cross(axis, side);
    float x = dot(q, side);
    float y = dot(q, up);
    float z = dot(q, axis);
    float r = sqrt(x * x + y * y);
    float swirl = 2f * atan2(y, x + 0.00001f) + r * 5.5f - t * 6.2831853f;

    float3 m = float3(cos(swirl) * r, sin(swirl) * r, z);
    float cloud = Fbm3(m * 2.4f + float3(5f, 5f, 5f), 32f);
    float hue = Noise3(m * 1.7f + float3(11f, 9f, 3f), 32f);
    float wisps = Fbm3(m * 6f + float3(20f, 12f, 8f), 64f);
    float arm = 0.5f + 0.5f * sin(swirl + (cloud - 0.5f) * 4f);
    float gas = saturate(arm * 0.65f + (cloud - 0.4f) * 1.3f);
    float4 nebula = Ramp(lerp(0.2f, 0.5f, smoothstep(0.35f, 0.65f, hue)));
    float4 color = Mix(Ramp(0.04f), nebula, smoothstep(0.05f, 0.75f, gas));
    float filament = saturate(1f - abs(wisps - 0.5f) * 11f) * gas;
    color = color + nebula * (gas * gas * 0.5f + filament * 0.55f);
    float core = exp(-r * r * 13f);
    color = color + Mix(Ramp(0.5f), Ramp(1f), core) * (core * 0.95f);
    return color;
}

float4 Surface(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float4 skin = BaseColor(uv);
    float light = Light(n);
    float rim = Fresnel(p, n);

    float lum = Lum(uv);
    float fine = Around(uv, 0.0015f);
    float wide = Around(uv, 0.005f);
    float grooveFine = (fine - lum) / (fine + 0.04f);
    float grooveWide = (wide - lum) / (wide + 0.04f);
    float groove = saturate(max(grooveFine * 3.5f, grooveWide * 2.4f) - 0.12f);
    float relief = clamp(1f - grooveWide * 0.8f, 0.45f, 1.6f);

    float peak = max(skin.X, max(skin.Y, skin.Z));
    float warm = smoothstep(0.28f, 0.48f, (skin.X - skin.Z) / (peak + 0.02f));
    float top = step(0.6f, p.Y);
    float3 local = p - float3(0f, lerp(0.17f, 0.79f, top), 0f);
    float reach = length(local);
    float inside = 1f - smoothstep(lerp(0.41f, 0.09f, top), lerp(0.46f, 0.12f, top), reach);
    float globe = inside * (1f - warm);

    float angle = atan2(p.Z, p.X + 0.00001f);
    float wave = 0.5f + 0.5f * sin(angle * 3f + p.Y * 5f - t * 12.5663706f);
    float pulse = wave * wave * wave;
    float flow = Fbm3(float3(p.X * 5f, p.Y * 5f - t * 6f, p.Z * 5f), 6f);
    float vein = saturate(1f - abs(flow - 0.5f) * 9f);
    float stream = 0.3f + pulse * 0.9f + vein * 0.45f;
    float brass = smoothstep(-0.42f, -0.3f, p.Y);
    float sheen = lerp(0.1f, 0.42f, brass) * relief * stream;
    float cut = groove * lerp(1.3f, 1.1f, brass) * (0.35f + stream);
    float power = P.Energy * 1.4f;
    float4 metal = skin * (light * lerp(1f, 1.2f, brass * P.Energy));
    metal = metal + Ramp(0.75f) * (sheen * power);
    metal = metal + Ramp(0.78f + 0.2f * saturate(pulse * groove)) * (cut * power);
    metal = metal + Ramp(0.75f) * (rim * rim * 0.25f * power * brass);

    float3 q = local * (1f / max(reach, 0.001f));
    float4 space = GalaxyColor(q, t) * ((0.75f + 0.3f * light) * lerp(0.6f, 1.35f, P.Galaxy));
    space = space * lerp(1f, relief, 0.35f);
    space = space + Ramp(0.32f) * (rim * rim * 0.5f);
    float stars = StarField(q, 9f, t) + StarField(q + float3(2.3f, 1.7f, 3.1f), 17f, t) * 0.8f;
    space = space + Mix(Ramp(1f), float4(1f, 1f, 1f, 1f), 0.6f) * (stars * P.Stars * 1.6f);
    float4 orb = Mix(skin * light, space, saturate(P.Galaxy * 4f));

    float4 color = Mix(metal, orb, globe);
    color.W = 1f;
    return color;
}
