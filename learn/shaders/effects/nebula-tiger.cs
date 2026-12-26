title: Nebula Tiger | Tigre nebulosa
model: tiger
loop: 6

== surface NebulaTiger | Inner nebula | Nebulosa interior
palette: #06041a #3b1a8c #e0389a #35d6e8 #fff6ff
controls: Intensity=0.8 Intensity|Intensidad, Clouds=0.6 Clouds|Nubes, Stars=0.6 Stars|Estrellas

float Lum(float2 uv)
{
    float4 c = BaseColor(uv);
    return c.X * 0.3f + c.Y * 0.59f + c.Z * 0.11f;
}

float3 Eye(float3 p)
{
    return normalize(float3(P.CameraPos.X - p.X, P.CameraPos.Y - p.Y, P.CameraPos.Z - p.Z));
}

float Stars(float3 p, float freq, float amount)
{
    float3 d = Eye(p) * freq + p * (freq * 0.22f);
    float3 c = floor(d);
    float h = Hash(c);
    if (h > amount) return 0f;
    float k = h / amount;
    float3 o = float3(0.3f + 0.4f * frac(k * 13.7f), 0.3f + 0.4f * frac(k * 31.3f), 0.3f + 0.4f * frac(k * 71.9f));
    float s = 0.06f + 0.16f * frac(k * 5.3f) * frac(k * 5.3f);
    float dist = distance(d - c, o);
    return smoothstep(s, s * 0.2f, dist) * (0.55f + 0.45f * sin((P.Phase * floor(1f + 3f * frac(k * 9.1f)) + k * 7f) * 6.2831853f));
}

float4 Tint(float4 c, float light)
{
    return float4(c.X * light, c.Y * light, c.Z * light, 1f);
}

float4 Surface(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float lum = Lum(uv);
    float stripe = 1f - smoothstep(0.24f, 0.46f, lum);
    float halo = 1f - smoothstep(0.3f, 0.8f, (Lum(uv + float2(0.006f, 0f)) + Lum(uv - float2(0.006f, 0f))) * 0.5f);

    float3 d = Eye(p) * 3f + p * 3.2f;
    float warp = Fbm3(float3(d.X * 1.5f, d.Y * 1.5f - t * 2f, d.Z * 1.5f), 2f);
    float gas = Fbm3(float3(d.X * 2.6f + warp * 2.2f, d.Y * 2.6f + t * 2f, d.Z * 2.6f + warp), 2f);
    float dust = Fbm3(float3(d.X * 5f - warp * 2f, d.Y * 5f - t * 4f, d.Z * 5f), 4f);
    float body = smoothstep(0.42f, 0.68f, gas) * P.Clouds * 1.5f;
    float4 color = Ramp(0.03f + 0.1f * warp);
    color = color + Ramp(0.3f + 0.45f * smoothstep(0.4f, 0.6f, warp)) * (body * (0.2f + dust * 1.5f));
    color = color * (0.2f + 1.1f * smoothstep(0.32f, 0.62f, dust));
    color = color + Ramp(1f) * (Stars(p, 22f, P.Stars * 0.3f) * 1.4f + Stars(p * 1.02f, 44f, P.Stars * 0.3f));

    float run = 0.6f + 0.4f * sin((t * 2f + p.Z * 1.2f) * 6.2831853f);
    color = color + Ramp(0.78f) * (halo * 0.3f * run) + Ramp(0.95f) * (stripe * run * 0.85f);
    color = color + Mix(Ramp(0.5f), Ramp(0.75f), 0.5f + 0.5f * n.Y) * (pow(1f - saturate(abs(dot(n, Eye(p)))), 2.6f) * 0.95f);

    float4 made = color;
    float4 plain = Tint(BaseColor(uv), Light(n));
    made = Mix(plain, Tint(saturate(made), 1f), saturate(P.Intensity * 1.25f));
    made.W = BaseColor(uv).W;
    return made;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    return n * ((Noise3(float3(p.X * 3f, p.Y * 3f - t * 3f, p.Z * 3f), 3f) - 0.5f) * 0.018f * P.Intensity);
}

== shell NebulaTigerStardust add back | Stardust | Polvo estelar
palette: #0b0630 #4a22b8 #d83aa8 #46d8f0 #ffffff
controls: Intensity=0.8 Intensity|Intensidad, Size=0.5 Size|Tamaño

float3 Eye(float3 p)
{
    return normalize(float3(P.CameraPos.X - p.X, P.CameraPos.Y - p.Y, P.CameraPos.Z - p.Z));
}

float4 Surface(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float facing = saturate(-dot(n, Eye(p)));
    float mist = Fbm3(float3(p.X * 5f, p.Y * 3.5f - t * 6f, p.Z * 5f), 6f);
    float a = pow(smoothstep(0.05f, 0.95f, facing), 1.8f) * smoothstep(0.26f, 0.7f, mist);
    float4 c = Ramp(0.2f + a * 0.45f);
    c.W = saturate(a * 0.9f) * P.Intensity;
    return c;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float w = Noise3(float3(p.X * 4f, p.Y * 4f - t * 6f, p.Z * 4f), 6f);
    return (n * (0.06f * (0.5f + w)) + float3(0f, 0.06f * w * w, 0f)) * (0.4f + 1.2f * P.Size);
}
