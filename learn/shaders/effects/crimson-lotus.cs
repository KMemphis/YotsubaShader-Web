title: Crimson Lotus | Loto carmesí
model: dancer
loop: 5

== surface CrimsonLotus | Fire silk | Seda de fuego
palette: #1c0208 #9a0a1c #ff3a1e #ffb347 #fff3cf
controls: Intensity=0.8 Intensity|Intensidad, Fire=0.6 Fire|Fuego, Gold=0.65 Gold|Oro

float Lum(float2 uv)
{
    float4 c = BaseColor(uv);
    return c.X * 0.3f + c.Y * 0.59f + c.Z * 0.11f;
}

float Edge(float2 uv, float w)
{
    float a = Lum(uv + float2(w, 0f)) - Lum(uv - float2(w, 0f));
    float b = Lum(uv + float2(0f, w)) - Lum(uv - float2(0f, w));
    return sqrt(a * a + b * b);
}

float3 Eye(float3 p)
{
    return normalize(float3(P.CameraPos.X - p.X, P.CameraPos.Y - p.Y, P.CameraPos.Z - p.Z));
}

float3 Carve(float3 n, float2 uv, float amount)
{
    float w = 0.0012f;
    float a = Lum(uv + float2(w, 0f)) - Lum(uv - float2(w, 0f));
    float b = Lum(uv + float2(0f, w)) - Lum(uv - float2(0f, w));
    float3 side = normalize(cross(n, float3(0.13f, 0.98f, 0.17f)));
    float3 up = cross(side, n);
    return normalize(n - side * (a * amount) + up * (b * amount));
}

float RoomLight(float3 r)
{
    float sky = 0.10f + 0.28f * smoothstep(-0.3f, 0.9f, r.Y);
    float key = smoothstep(0.62f, 0.86f, dot(r, normalize(float3(0.55f, 0.65f, 0.62f))));
    float strip = smoothstep(0.17f, 0.05f, abs(r.X + 0.62f)) * smoothstep(-0.5f, 0.1f, r.Y);
    float low = smoothstep(0.12f, 0.02f, abs(r.Y + 0.32f)) * 0.28f;
    return sky + key * 0.95f + strip * 0.6f + low;
}

float3 Voro(float3 q)
{
    float3 c = floor(q);
    float3 f = q - c;
    float near = 9f;
    float next = 9f;
    float id = 0f;
    for (int i = 0; i < 27; i++)
    {
        int zi = i / 9;
        int yi = (i - zi * 9) / 3;
        int xi = i - zi * 9 - yi * 3;
        float3 o = float3(xi - 1f, yi - 1f, zi - 1f);
        float3 k = c + o;
        float h = Hash(k);
        float3 d = o + float3(h, frac(h * 57.31f), frac(h * 113.7f)) * 0.86f + float3(0.07f, 0.07f, 0.07f) - f;
        float dist = dot(d, d);
        if (dist < near)
        {
            next = near;
            near = dist;
            id = frac(h * 91.17f);
        }
        else if (dist < next) next = dist;
    }
    near = sqrt(near);
    return float3(near, sqrt(next) - near, id);
}

float Skin(float4 c)
{
    float warm = smoothstep(0.015f, 0.07f, c.X - c.Z) * smoothstep(-0.005f, 0.03f, c.X - c.Y);
    float light = smoothstep(0.32f, 0.5f, c.X) * smoothstep(0.62f, 0.45f, (c.X - c.Z) / max(c.X, 0.01f));
    return warm * light;
}

float4 Tint(float4 c, float light)
{
    return float4(c.X * light, c.Y * light, c.Z * light, 1f);
}

float4 Surface(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float4 tex = BaseColor(uv);
    float lum = Lum(uv);
    float warm = saturate((tex.X - tex.Z) * 5f);
    float metal = smoothstep(0.25f, 0.6f, warm * 0.8f + smoothstep(0.35f, 0.6f, lum) * 0.6f);

    float warp = Noise3(float3(p.X * 5f, p.Y * 4f - t * 3f, p.Z * 5f), 3f);
    float fire = Fbm3(float3(p.X * 7f + warp * 2f, p.Y * 5f - t * 5f, p.Z * 7f), 5f);
    float rise = smoothstep(0.55f, -0.75f, p.Y);
    float burn = smoothstep(0.42f, 0.8f, fire + rise * 0.25f * P.Fire * 1.6f);
    float4 silk = Ramp(0.1f + lum * 0.5f) * (0.35f + 1.05f * Light(n)) + Ramp(0.35f + burn * 0.35f) * (burn * P.Fire * 0.95f);

    float3 cell = Voro(p * float3(6f, 5f, 6f));
    float open = 0.5f + 0.5f * sin((t + cell.Z * 2f) * 6.2831853f);
    float petal = pow(0.5f + 0.5f * sin(cell.X * 38f - open * 4f), 4f) * smoothstep(0.42f, 0.12f, cell.X) * step(0.4f, cell.Z);
    silk = silk + Ramp(0.66f) * (petal * (0.12f + open * 0.4f));

    float shine = RoomLight(reflect(-Eye(p), Carve(n, uv, 1.8f)));
    float4 gold = Ramp(0.52f + shine * 0.3f) * (0.24f + shine * 1.05f);
    float line = smoothstep(0.1f, 0.3f, Edge(uv, 0.0013f));
    float flow = pow(0.5f + 0.5f * sin((p.Y * 1.1f - t) * 6.2831853f), 5f);
    float4 color = Mix(silk, gold, metal * lerp(0.6f, 1f, P.Gold)) + Ramp(0.78f) * (line * (0.12f + flow) * P.Gold * 0.85f);
    float skin = Skin(tex) * smoothstep(0.5f, 0.6f, p.Y);
    float4 face = tex * float4(1.16f, 1f, 0.94f, 1f) * (Light(n) * 1.5f) + Ramp(0.55f) * (pow(1f - saturate(abs(dot(n, Eye(p)))), 2.5f) * 0.35f);
    color = color + Ramp(0.5f) * (pow(1f - saturate(abs(dot(n, Eye(p)))), 2.6f) * 0.6f);

    float4 made = Mix(color, face, skin);
    float4 plain = Tint(BaseColor(uv), Light(n));
    made = Mix(plain, Tint(saturate(made), 1f), saturate(P.Intensity * 1.25f));
    made.W = BaseColor(uv).W;
    return made;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float hem = smoothstep(0.1f, -0.5f, p.Y) * smoothstep(-0.95f, -0.6f, p.Y);
    float sway = sin((t + p.Y * 0.8f) * 6.2831853f) * 0.016f + sin((t * 2f + p.X * 1.6f) * 6.2831853f) * 0.006f;
    return float3(sway, 0f, sway * 0.6f) * (hem * P.Intensity);
}

== shell CrimsonLotusFlames add all | Flames | Llamas
palette: #240204 #b8160a #ff5a18 #ffbe48 #fff4cc
controls: Intensity=0.8 Intensity|Intensidad, Height=0.6 Height|Altura

float3 Eye(float3 p)
{
    return normalize(float3(P.CameraPos.X - p.X, P.CameraPos.Y - p.Y, P.CameraPos.Z - p.Z));
}

float4 Surface(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float warp = Noise3(float3(p.X * 5.4f, p.Y * 4.5f - t * 6f, p.Z * 5.4f), 6f);
    float f = Fbm3(float3(p.X * 9f + warp * 1.3f, p.Y * 5.4f - t * 6f, p.Z * 9f + warp), 6f);
    float side = 1f - 0.55f * saturate(abs(dot(n, Eye(p))));
    float a = smoothstep(0.46f, 0.72f, f) * smoothstep(0.15f, -0.55f, p.Y) * side;
    float4 c = Ramp(0.22f + a * 0.45f);
    c.W = saturate(a * 0.9f) * P.Intensity;
    return c;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float w = Noise3(float3(p.X * 5f, p.Y * 4f - t * 6f, p.Z * 5f), 6f);
    return n * 0.025f + float3(0.02f * sin((p.Y * 1.5f - t) * 6.2831853f), 0.17f * w * w, 0f) * (0.4f + P.Height);
}

== shell CrimsonLotusBurningPetals add all | Burning petals | Pétalos encendidos
palette: #5a0410 #e02418 #ff7a28 #ffc860 #fff4d8
controls: Intensity=0.8 Intensity|Intensidad, Amount=0.5 Amount|Cantidad

float Embers(float3 q, float period, float amount)
{
    float3 c = floor(q);
    float3 f = q - c;
    float h = Hash(float3(c.X, Wrap(c.Y, period), c.Z));
    if (h > amount) return 0f;
    float k = h / amount;
    float3 o = float3(0.28f + 0.44f * frac(k * 13.7f), 0.28f + 0.44f * frac(k * 31.3f), 0.28f + 0.44f * frac(k * 71.9f));
    float size = 0.1f + 0.17f * frac(k * 5.3f);
    float d = distance(f, o);
    return smoothstep(size, size * 0.25f, d) + 0.35f * smoothstep(size * 1.7f, 0f, d);
}

float3 Away(float3 p, float3 n)
{
    return n * 0.12f + float3(0f, 0.04f, 0f);
}

float4 Surface(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float3 q = (p + Away(p, n)) * 11f;
    float s = Embers(float3(q.X + sin(q.Y * 0.8f) * 0.9f, q.Y - t * 5f, q.Z), 5f, 0.08f + P.Amount * 0.1f);
    float4 c = Ramp(0.45f + s * 0.5f);
    c.W = saturate(s) * P.Intensity;
    return c;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    return Away(p, n);
}
