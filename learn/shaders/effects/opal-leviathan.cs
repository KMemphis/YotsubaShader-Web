title: Opal Leviathan | Leviatán de ópalo
model: kraken
loop: 6

== surface OpalLeviathan | Fire opal | Ópalo de fuego
palette: #2a62ff #14e0b0 #ffe25a #ff5a4a #e060ff
controls: Intensity=0.8 Intensity|Intensidad, Fire=0.65 Inner fire|Fuego interior, Gold=0.6 Gold|Oro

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
    float3 eye = Eye(p);
    float3 a = Voro(p * 9f + eye * 0.5f);
    float3 b = Voro(p * 5f + eye * 1.1f + float3(9f, 9f, 9f));
    float turnA = pow(0.5f + 0.5f * sin((t * 2f + a.Z * 5f + dot(eye, float3(1f, 2f, 1f))) * 6.2831853f), 2f);
    float turnB = pow(0.5f + 0.5f * sin((t + b.Z * 4f + dot(eye, float3(2f, 1f, 1f))) * 6.2831853f), 2f);

    float4 milk = Mix(float4(0.42f, 0.5f, 0.66f, 1f), float4(0.95f, 0.93f, 0.98f, 1f), Light(n)) * (0.42f + lum * 0.45f);
    float4 fireA = Ramp(frac(a.Z * 3f + 0.1f)) * (turnA * smoothstep(0.02f, 0.12f, a.Y));
    float4 fireB = Ramp(frac(b.Z * 7f)) * (turnB * smoothstep(0.02f, 0.2f, b.Y));
    float4 color = milk * 0.62f + (fireA * 0.85f + fireB * 0.6f) * (P.Fire * 1.15f);

    float shine = RoomLight(reflect(-eye, n));
    float4 white = float4(1f, 1f, 1f, 1f);
    color = color + white * (pow(shine, 5f) * 0.65f) + Ramp(0.95f) * (pow(1f - saturate(abs(dot(n, Eye(p)))), 2.6f) * 0.55f);
    float gleam = RoomLight(reflect(-eye, Carve(n, uv, 1.8f)));
    float seam = smoothstep(0.3f, 0.18f, lum);
    float4 gold = float4(1f, 0.72f, 0.28f, 1f) * (0.2f + gleam * 1.05f);
    color = Mix(color, gold, seam * P.Gold * 1.5f);
    float green = smoothstep(0.08f, 0.22f, tex.Y - tex.X) * smoothstep(0.1f, 0.3f, tex.Y - tex.Z);
    color = Mix(color, Ramp(0.25f) * 0.6f + white * 0.5f, green);

    float4 made = color;
    float4 plain = Tint(BaseColor(uv), Light(n));
    made = Mix(plain, Tint(saturate(made), 1f), saturate(P.Intensity * 1.25f));
    made.W = BaseColor(uv).W;
    return made;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float arm = smoothstep(0.3f, 0.65f, length(float2(p.X, p.Z)));
    return float3(0f, sin((length(float2(p.X, p.Z)) * 1.2f - t) * 6.2831853f) * 0.018f, 0f) * (arm * P.Intensity);
}

== shell OpalLeviathanGlints add all | Glints | Destellos
palette: #4a8aff #2af0c0 #ffe88a #ff9a8a #f0b0ff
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
    return n * 0.08f;
}

float4 Surface(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float3 q = (p + Away(p, n)) * 15f;
    float s = Embers(float3(q.X + sin(q.Y * 0.8f) * 0.3f, q.Y - t * 3f, q.Z), 3f, 0.05f + P.Amount * 0.07f);
    float spark = 1f - 0.8f * (0.5f + 0.5f * sin((t * 3f + p.X * 3f + p.Z * 2f) * 6.2831853f));
    float4 c = Ramp(0.05f + s * 0.95f);
    c.W = saturate(s * spark) * P.Intensity;
    return c;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    return Away(p, n);
}
