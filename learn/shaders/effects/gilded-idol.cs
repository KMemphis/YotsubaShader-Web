title: Gilded Idol | Ídolo dorado
model: santa
loop: 5

== surface GildedIdol | Gold and ruby | Oro y rubí
palette: #2a0206 #c4101e #ff9a1e #ffd878 #fffaf0
controls: Intensity=0.8 Intensity|Intensidad, Filigree=0.65 Filigree|Filigrana, Ruby=0.6 Ruby|Rubí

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
    float red = smoothstep(0.2f, 0.36f, tex.X - max(tex.Y, tex.Z)) * smoothstep(0.55f, 0.4f, tex.Y);
    float white = smoothstep(0.52f, 0.72f, lum) * smoothstep(0.35f, 0.2f, tex.X - tex.Z);
    float3 c = Carve(n, uv, 1.5f);
    float3 eye = Eye(p);
    float shine = RoomLight(reflect(-eye, c));
    float face = saturate(abs(dot(c, eye)));

    float4 gold = Mix(Ramp(0.44f), Ramp(0.86f), 0.1f + shine * 0.8f) * (0.18f + shine * 1.1f);
    float4 pearl = Mix(Ramp(0.95f), Ramp(0.72f), 0.25f + 0.25f * sin((face * 2f + t) * 6.2831853f)) * (0.34f + 0.45f * Light(n) + shine * 0.35f);

    float3 cell = Voro(p * 12f);
    float inner = RoomLight(reflect(eye, normalize(c + (cell.Z - 0.5f) * 0.5f)));
    float4 ruby = Ramp(0.1f + face * 0.17f) * (0.45f + 0.65f * Light(n) + inner * 0.45f) + float4(1f, 0.9f, 0.88f, 1f) * (pow(shine, 5f) * 0.7f);
    float4 color = Mix(gold, pearl, white);
    color = Mix(color, ruby, red * lerp(0.6f, 1f, P.Ruby));

    float field = Noise3(float3(p.X * 7f, p.Y * 7f, p.Z * 7f), 64f);
    float vine = smoothstep(0.84f, 0.92f, 1f - abs(frac(field * 5f) - 0.5f) * 2f);
    float wave = pow(0.5f + 0.5f * sin((p.Y * 0.8f - t + field * 0.5f) * 6.2831853f), 4f);
    color = Mix(color, gold * 1.1f, vine * red * P.Filigree * 1.4f) + Ramp(0.66f) * (vine * red * wave * P.Filigree) + Ramp(0.95f) * (wave * 0.1f);

    float4 made = color + Ramp(0.6f) * (pow(1f - saturate(abs(dot(n, Eye(p)))), 2.6f) * 0.45f);
    float4 plain = Tint(BaseColor(uv), Light(n));
    made = Mix(plain, Tint(saturate(made), 1f), saturate(P.Intensity * 1.25f));
    made.W = BaseColor(uv).W;
    return made;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    return n * (0.0025f * sin((t + p.Y) * 6.2831853f) * P.Intensity);
}

== shell GildedIdolGoldenShower add all | Golden shower | Lluvia de oro
palette: #5a1a02 #e07a10 #ffc040 #ffe8a0 #ffffff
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
    return n * 0.1f + float3(0f, 0.03f, 0f);
}

float4 Surface(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float3 q = (p + Away(p, n)) * 14f;
    float s = Embers(float3(q.X + sin(q.Y * 0.8f) * 0.3f, q.Y - t * 5f, q.Z), 5f, 0.05f + P.Amount * 0.12f);
    float spark = 1f - 0.6f * (0.5f + 0.5f * sin((t * 3f + p.X * 3f + p.Z * 2f) * 6.2831853f));
    float4 c = Ramp(0.45f + s * 0.5f);
    c.W = saturate(s * spark) * P.Intensity;
    return c;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    return Away(p, n);
}
