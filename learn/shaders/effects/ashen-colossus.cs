title: Ashen Colossus | Coloso de ceniza
model: treant
loop: 4

== surface AshenColossus | Burning charcoal | Carbón encendido
palette: #0b0a0c #6a1206 #ff4e10 #ffb638 #fff8dc
controls: Intensity=0.8 Intensity|Intensidad, Embers=0.65 Embers|Brasas, Furnace=0.65 Furnace|Horno

float Lum(float2 uv)
{
    float4 c = BaseColor(uv);
    return c.X * 0.3f + c.Y * 0.59f + c.Z * 0.11f;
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

float4 Tint(float4 c, float light)
{
    return float4(c.X * light, c.Y * light, c.Z * light, 1f);
}

float4 Surface(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float4 tex = BaseColor(uv);
    float lum = Lum(uv);
    float red = smoothstep(0.12f, 0.24f, tex.X - tex.Y);
    float shine = RoomLight(reflect(-Eye(p), Carve(n, uv, 2.2f)));
    float3 cell = Voro(float3(p.X * 13f, p.Y * 6f, p.Z * 13f));
    float breath = Fbm3(float3(p.X * 4f, p.Y * 4f - t * 3f, p.Z * 4f), 3f);
    float hot = smoothstep(0.36f, 0.66f, breath);

    float ash = smoothstep(0.45f, 0.7f, Fbm3(p * 16f, 64f) + n.Y * 0.18f);
    float4 coal = Ramp(0.02f + lum * 0.05f) * (0.7f + shine) + float4(0.7f, 0.74f, 0.85f, 1f) * (pow(shine, 3f) * 0.3f);
    coal = Mix(coal, float4(0.36f, 0.35f, 0.38f, 1f) * (0.25f + 0.75f * Light(n)), ash * 0.65f);
    float crack = smoothstep(0.13f, 0.02f, cell.Y);
    coal = coal + Ramp(0.42f + hot * 0.4f) * (crack * (0.15f + hot * 1.2f) * P.Embers * 1.4f) + Ramp(0.4f) * (exp(-cell.Y * 9f) * hot * 0.45f * P.Embers);

    float roar = Fbm3(float3(p.X * 14f, p.Y * 9f - t * 6f, p.Z * 14f), 6f);
    float4 fire = Ramp(0.42f + roar * 0.65f) * (0.8f + roar * 0.6f);
    float4 color = Mix(coal, fire, red * P.Furnace * 1.5f);
    float near = exp(-length(p - float3(-0.06f, 0.02f, 0.18f)) * 5.5f);
    color = color + Ramp(0.45f) * (near * P.Furnace * (0.4f + roar * 0.5f) * (1f - red));
    float crown = smoothstep(0.5f, 0.8f, p.Y);
    color = color + Ramp(0.5f + roar * 0.3f) * (crown * roar * 0.85f);

    float4 made = color + Ramp(0.46f) * (pow(1f - saturate(abs(dot(n, Eye(p)))), 2.4f) * 0.55f);
    float4 plain = Tint(BaseColor(uv), Light(n));
    made = Mix(plain, Tint(saturate(made), 1f), saturate(P.Intensity * 1.25f));
    made.W = BaseColor(uv).W;
    return made;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float flake = pow(Noise3(p * 18f, 64f), 3f);
    float turn = 0.5f + 0.5f * sin((t + p.Y) * 6.2831853f);
    return n * (flake * 0.05f * turn * P.Intensity);
}

== shell AshenColossusCrownOfFire add all | Crown of fire | Corona de fuego
palette: #1c0402 #a82606 #ff6a16 #ffc040 #fff4cc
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
    float a = smoothstep(0.44f, 0.7f, f) * smoothstep(0.2f, 0.6f, p.Y) * side;
    float4 c = Ramp(0.22f + a * 0.45f);
    c.W = saturate(a * 0.95f) * P.Intensity;
    return c;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float w = Noise3(float3(p.X * 5f, p.Y * 4f - t * 6f, p.Z * 5f), 6f);
    return n * 0.02f + float3(0.02f * sin((p.Y * 1.5f - t) * 6.2831853f), 0.24f * w * w, 0f) * (0.4f + P.Height);
}

== shell AshenColossusFlyingEmbers add all | Flying embers | Pavesas
palette: #4a0c02 #e03a06 #ff8a1e #ffd070 #fff6dc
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
    return n * 0.12f + float3(0f, 0.05f, 0f);
}

float4 Surface(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float3 q = (p + Away(p, n)) * 14f;
    float s = Embers(float3(q.X + sin(q.Y * 0.8f) * 0.3f, q.Y - t * 7f, q.Z), 7f, 0.05f + P.Amount * 0.13f);
    float4 c = Ramp(0.45f + s * 0.5f);
    c.W = saturate(s) * P.Intensity;
    return c;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    return Away(p, n);
}
