title: Blood Moon Staff | Bastón de luna de sangre
model: staff
loop: 5

== surface BloodMoonStaff | Blood moon | Luna de sangre
palette: #0c0306 #5a0612 #e01628 #ff7a5a #ffe6d0
controls: Intensity=0.8 Intensity|Intensidad, Drip=0.65 Drip|Goteo, Moon=0.7 Moon|Luna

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

float4 Tint(float4 c, float light)
{
    return float4(c.X * light, c.Y * light, c.Z * light, 1f);
}

float4 Surface(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float3 c = float3(0.34f, 0.57f, 0f);
    float3 q = p - c;
    float r = length(q);
    float along = 1f - (q.X * 0.559f + q.Y * 0.829f + 1.63f) / 1.63f;
    float orb = smoothstep(0.115f, 0.1f, r);
    float shine = RoomLight(reflect(-Eye(p), Carve(n, uv, 2f)));
    float line = smoothstep(0.06f, 0.2f, Edge(uv, 0.0015f));

    float4 iron = Ramp(0.04f + shine * 0.12f) * (0.5f + shine) + Ramp(0.75f) * (pow(shine, 4f) * 0.35f);

    float warp = Noise3(float3(p.X * 9f, p.Y * 9f, p.Z * 9f), 64f);
    float drip = abs(Noise3(float3((p.X * 0.829f - p.Y * 0.559f) * 22f + warp * 2f, p.Z * 20f, along * 3f), 64f) - 0.5f);
    float head = frac(along * 1.1f - t + warp * 0.25f);
    float flow = pow(1f - head, 2.2f);
    float4 color = iron + Ramp(0.5f) * ((exp(-drip * 20f) * flow * 0.9f + line * (0.18f + flow * 0.7f)) * P.Drip * 1.2f);
    color = color + Ramp(0.72f) * (smoothstep(0.05f, 0.01f, drip) * flow * P.Drip * 0.6f);

    float seas = Fbm3(q * 14f + float3(4f, 0f, 0f), 64f);
    float3 crater = Voro(q * 26f);
    float pit = smoothstep(0.12f, 0.3f, crater.X) * smoothstep(0.42f, 0.3f, crater.X);
    float4 moon = Ramp(0.34f + smoothstep(0.35f, 0.65f, seas) * 0.42f + pit * 0.12f) * (0.55f + 0.75f * Light(n));
    moon = moon + Ramp(0.65f) * (pow(1f - saturate(abs(dot(n, Eye(p)))), 1.6f) * 0.9f * P.Moon);
    color = Mix(color, moon, orb);

    float crown = smoothstep(0.42f, 0.18f, r) * (1f - orb);
    float beat = 0.65f + 0.35f * sin(t * 12.566371f);
    color = color + Ramp(0.48f) * (crown * beat * P.Moon * 0.55f) + Ramp(0.6f) * (pow(1f - saturate(abs(dot(n, Eye(p)))), 2f) * (0.35f + crown));

    float4 made = color;
    float4 plain = Tint(BaseColor(uv), Light(n));
    made = Mix(plain, Tint(saturate(made), 1f), saturate(P.Intensity * 1.25f));
    made.W = BaseColor(uv).W;
    return made;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float r = length(p - float3(0.34f, 0.57f, 0f));
    return n * (smoothstep(0.115f, 0.1f, r) * (0.02f + 0.008f * sin(t * 12.566371f)) * P.Intensity);
}

== shell BloodMoonStaffRedMist add back | Red mist | Bruma roja
palette: #1a0206 #7a0a18 #e0202c #ff7a5a #ffe6d0
controls: Intensity=0.8 Intensity|Intensidad, Size=0.5 Size|Tamaño

float3 Eye(float3 p)
{
    return normalize(float3(P.CameraPos.X - p.X, P.CameraPos.Y - p.Y, P.CameraPos.Z - p.Z));
}

float4 Surface(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float facing = saturate(-dot(n, Eye(p)));
    float mist = Fbm3(float3(p.X * 6f, p.Y * 4.2f - t * 5f, p.Z * 6f), 5f);
    float a = pow(smoothstep(0.05f, 0.95f, facing), 1.5f) * smoothstep(0.26f, 0.7f, mist);
    float4 c = Ramp(0.12f + a * 0.45f);
    c.W = saturate(a * 1.1f) * P.Intensity;
    return c;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float w = Noise3(float3(p.X * 4f, p.Y * 4f - t * 5f, p.Z * 4f), 5f);
    return (n * (0.07f * (0.5f + w)) + float3(0f, 0.07f * w * w, 0f)) * (0.4f + 1.2f * P.Size);
}
