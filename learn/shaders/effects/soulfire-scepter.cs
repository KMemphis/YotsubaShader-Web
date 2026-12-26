title: Soulfire Scepter | Cetro de las almas
model: staff
loop: 4

== surface SoulfireScepter | Soulfire | Fuego de almas
palette: #050a06 #14421f #3fe04a #c8ff6a #fbffe0
controls: Intensity=0.8 Intensity|Intensidad, Souls=0.7 Souls|Almas, Fire=0.65 Fire|Fuego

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
    float3 q = p - float3(0.34f, 0.57f, 0f);
    float r = length(q);
    float along = (q.X * 0.559f + q.Y * 0.829f + 1.63f) / 1.63f;
    float orb = smoothstep(0.115f, 0.1f, r);
    float lum = Lum(uv);
    float3 plate = Voro(p * float3(15f, 11f, 15f));
    float3 c = normalize(Carve(n, uv, 1.6f) + Facet(n, plate.Z, 0.35f));
    float shine = RoomLight(reflect(-Eye(p), c));
    float4 chitin = Ramp(0.05f + plate.Z * 0.1f + lum * 0.2f) * (0.45f + shine * 1.1f) + Ramp(0.8f) * (pow(shine, 4f) * 0.25f);
    float crack = smoothstep(0.1f, 0.02f, plate.Y);

    float warp = Noise3(float3(p.X * 8f, p.Y * 8f - t * 4f, p.Z * 8f), 4f);
    float fire = Fbm3(float3(p.X * 14f + warp * 2f, p.Y * 10f - t * 7f, p.Z * 14f), 7f);
    float climb = smoothstep(0.45f, 0.75f, fire + along * 0.18f);
    float4 color = chitin + Ramp(0.48f) * (crack * (0.35f + climb) * P.Fire * 1.25f) + Ramp(0.4f + climb * 0.35f) * (climb * P.Fire * 0.6f);

    float swirl = Fbm3(float3(q.X * 18f + warp * 3f, q.Y * 18f - t * 5f, q.Z * 18f), 5f);
    float3 soul = Voro(float3(q.X * 17f + warp, q.Y * 17f, q.Z * 17f));
    float eyes = smoothstep(0.09f, 0.05f, length(float2(abs(frac(q.X * 17f) - 0.5f) - 0.16f, frac(q.Y * 17f) - 0.55f)));
    float ghost = exp(-soul.X * 4f);
    float4 cage = Ramp(0.2f + swirl * 0.5f) * (0.4f + ghost * 1.3f) + Ramp(0.85f) * (smoothstep(0.55f, 0.75f, swirl) * 0.7f);
    cage = Mix(cage, Ramp(0.02f), eyes * ghost * P.Souls) + Ramp(0.62f) * (pow(1f - saturate(abs(dot(n, Eye(p)))), 1.6f) * 0.95f);
    color = Mix(color, cage, orb);
    float near = smoothstep(0.42f, 0.12f, r) * (1f - orb);

    float4 made = color + Ramp(0.5f) * (near * 0.45f + pow(1f - saturate(abs(dot(n, Eye(p)))), 2.2f) * 0.5f);
    float4 plain = Tint(BaseColor(uv), Light(n));
    made = Mix(plain, Tint(saturate(made), 1f), saturate(P.Intensity * 1.25f));
    made.W = BaseColor(uv).W;
    return made;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float r = length(p - float3(0.34f, 0.57f, 0f));
    float w = Noise3(float3(p.X * 8f, p.Y * 8f - t * 4f, p.Z * 8f), 4f);
    return n * ((smoothstep(0.115f, 0.1f, r) * 0.022f + (w - 0.5f) * 0.01f) * P.Intensity);
}

== shell SoulfireScepterGreenFlame add all | Green flame | Llama verde
palette: #04140a #117a2a #46f04a #ccff70 #ffffff
controls: Intensity=0.8 Intensity|Intensidad, Height=0.6 Height|Altura

float3 Eye(float3 p)
{
    return normalize(float3(P.CameraPos.X - p.X, P.CameraPos.Y - p.Y, P.CameraPos.Z - p.Z));
}

float4 Surface(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float warp = Noise3(float3(p.X * 6f, p.Y * 5f - t * 7f, p.Z * 6f), 7f);
    float f = Fbm3(float3(p.X * 10f + warp * 1.3f, p.Y * 6f - t * 7f, p.Z * 10f + warp), 7f);
    float side = 1f - 0.55f * saturate(abs(dot(n, Eye(p))));
    float a = smoothstep(0.42f, 0.68f, f) * smoothstep(-1f, -0.9f, p.Y) * side;
    float4 c = Ramp(0.25f + a * 0.45f);
    c.W = saturate(a) * P.Intensity;
    return c;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float w = Noise3(float3(p.X * 5f, p.Y * 4f - t * 7f, p.Z * 5f), 7f);
    return n * 0.022f + float3(0.02f * sin((p.Y * 1.5f - t) * 6.2831853f), 0.22f * w * w, 0f) * (0.4f + P.Height);
}
