title: Geode Ancient | Anciano geoda
model: treant
loop: 5

== surface GeodeAncient | Rock and amethyst | Roca y amatista
palette: #14101e #5a2ab0 #b45cff #4ae8e0 #ffffff
controls: Intensity=0.8 Intensity|Intensidad, Crystals=0.65 Crystals|Cristales, Light=0.6 Inner light|Luz interior

float Lum(float2 uv)
{
    float4 c = BaseColor(uv);
    return c.X * 0.3f + c.Y * 0.59f + c.Z * 0.11f;
}

float3 Eye(float3 p)
{
    return normalize(float3(P.CameraPos.X - p.X, P.CameraPos.Y - p.Y, P.CameraPos.Z - p.Z));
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

float3 Facet(float3 n, float id, float amount)
{
    float3 tilt = float3(frac(id * 17.13f) - 0.5f, frac(id * 41.7f) - 0.5f, frac(id * 73.9f) - 0.5f);
    return normalize(n + tilt * amount);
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
    float3 cell = Voro(p * float3(9f, 7f, 9f));
    float3 f = Facet(n, cell.Z, 1f);
    float3 eye = Eye(p);
    float shine = RoomLight(reflect(-eye, f));
    float inner = RoomLight(reflect(eye, f) + p);
    float turn = 0.5f + 0.5f * sin((t + cell.Z * 3f + p.Y) * 6.2831853f);

    float open = Noise3(p * 3.4f + float3(4f, 4f, 4f), 64f) + P.Crystals * 0.3f - 0.2f;
    float gem = saturate(smoothstep(0.42f, 0.46f, open) + red);
    float lip = exp(-abs(open - 0.44f) * 45f);
    float4 stone = Mix(Ramp(0.04f), float4(0.42f, 0.4f, 0.48f, 1f), lum * 1.3f) * (0.4f + 0.85f * Light(n));
    float hue = 0.24f + frac(cell.Z * 5f) * 0.5f;
    float4 crystal = Ramp(hue) * (0.24f + inner * 0.6f + shine * 0.55f) + Ramp(hue + 0.1f) * (turn * P.Light * 0.55f);
    crystal = crystal + Ramp(1f) * (pow(shine, 4f) * 0.85f + smoothstep(0.06f, 0.01f, cell.Y) * 0.35f);
    float4 color = Mix(stone, crystal, gem) + Ramp(0.52f) * (lip * 0.65f * (0.5f + turn));

    float4 made = color + Ramp(0.55f) * (pow(1f - saturate(abs(dot(n, Eye(p)))), 2.3f) * 0.7f);
    float4 plain = Tint(BaseColor(uv), Light(n));
    made = Mix(plain, Tint(saturate(made), 1f), saturate(P.Intensity * 1.25f));
    made.W = BaseColor(uv).W;
    return made;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    float open = Noise3(p * 3.4f + float3(4f, 4f, 4f), 64f) + P.Crystals * 0.3f - 0.2f;
    float gem = smoothstep(0.42f, 0.52f, open);
    float spike = pow(Noise3(p * 12f, 64f), 3f);
    float mouth = smoothstep(0.12f, 0.3f, length(p - float3(-0.06f, 0.02f, 0.12f)));
    return normalize(n + float3(0f, 0.5f, 0f)) * (gem * spike * 0.3f * mouth * P.Crystals * P.Intensity);
}

== shell GeodeAncientGlow add back | Glow | Fulgor
palette: #140838 #4a20b0 #a850ff #90f0ff #ffffff
controls: Intensity=0.8 Intensity|Intensidad, Size=0.5 Size|Tamaño

float3 Eye(float3 p)
{
    return normalize(float3(P.CameraPos.X - p.X, P.CameraPos.Y - p.Y, P.CameraPos.Z - p.Z));
}

float4 Surface(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float facing = saturate(-dot(n, Eye(p)));
    float mist = Fbm3(float3(p.X * 5f, p.Y * 3.5f - t * 3f, p.Z * 5f), 3f);
    float a = pow(smoothstep(0.05f, 0.95f, facing), 2f) * smoothstep(0.26f, 0.7f, mist);
    float4 c = Ramp(0.15f + a * 0.4f);
    c.W = saturate(a * 0.7f) * P.Intensity;
    return c;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float w = Noise3(float3(p.X * 4f, p.Y * 4f - t * 3f, p.Z * 4f), 3f);
    return (n * (0.045f * (0.5f + w)) + float3(0f, 0.03f * w * w, 0f)) * (0.4f + 1.2f * P.Size);
}

== shell GeodeAncientCrystalDust add all | Crystal dust | Polvo de cristal
palette: #5a2ad0 #b06aff #7af0f0 #e8d8ff #ffffff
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
    return n * 0.09f + float3(0f, 0.01f, 0f);
}

float4 Surface(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float3 q = (p + Away(p, n)) * 15f;
    float s = Embers(float3(q.X + sin(q.Y * 0.8f) * 0.3f, q.Y - t * 3f, q.Z), 3f, 0.05f + P.Amount * 0.09f);
    float spark = 1f - 0.8f * (0.5f + 0.5f * sin((t * 3f + p.X * 3f + p.Z * 2f) * 6.2831853f));
    float4 c = Ramp(0.15f + s * 0.8f);
    c.W = saturate(s * spark) * P.Intensity;
    return c;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    return Away(p, n);
}
