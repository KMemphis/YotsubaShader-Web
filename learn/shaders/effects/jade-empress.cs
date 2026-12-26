title: Jade Empress | Emperatriz de jade
model: dancer
loop: 4

== surface JadeEmpress | Jade and gold | Jade y oro
palette: #032b22 #0b7355 #4fd1a0 #f2b632 #fff4c4
controls: Intensity=0.9 Intensity|Intensidad, Filigree=0.55 Filigree|Filigrana, Waves=0.7 Light waves|Ondas de luz

float SkinMask(float3 p, float3 c)
{
    float red = max(c.X, 0.001f);
    float gr = c.Y / red;
    float br = c.Z / red;
    float tone = smoothstep(0.50f, 0.58f, br) * (1f - smoothstep(0.96f, 1.02f, br))
        * (1f - smoothstep(0.91f, 0.96f, gr)) * smoothstep(0.55f, 0.62f, gr)
        * smoothstep(0.18f, 0.28f, c.X);

    float head = smoothstep(0.44f, 0.48f, p.Y) * (1f - smoothstep(0.80f, 0.84f, p.Y))
        * (1f - smoothstep(0.30f, 0.38f, length(float2(p.X, p.Z))));
    float reach = smoothstep(0.24f, 0.28f, p.Y) * (1f - smoothstep(0.52f, 0.56f, p.Y))
        * smoothstep(0.38f, 0.45f, length(float2(p.X, p.Z)));
    float rest = smoothstep(-0.26f, -0.21f, p.Y) * (1f - smoothstep(0.05f, 0.10f, p.Y));

    float face = smoothstep(0.54f, 0.57f, p.Y) * (1f - smoothstep(0.71f, 0.74f, p.Y))
        * (1f - smoothstep(0.22f, 0.28f, length(float2(p.X, p.Z))))
        * (1f - smoothstep(0.93f, 1.01f, br)) * smoothstep(0.48f, 0.56f, br);
    return saturate(max(tone * saturate(head + reach + rest), face));
}

float4 Surface(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float4 tex = BaseColor(uv);
    float4 natural = tex * (0.45f + 0.65f * Light(n));
    natural.W = 1f;
    float skin = SkinMask(p, float3(tex.X, tex.Y, tex.Z));

    float lum = dot(float3(tex.X, tex.Y, tex.Z), float3(0.3f, 0.59f, 0.11f));
    float3 view = normalize(float3(P.CameraPos.X, P.CameraPos.Y, P.CameraPos.Z) - p);
    float3 halfway = normalize(view + normalize(float3(0.4f, 0.7f, 0.6f)));
    float shine = pow(saturate(dot(n, halfway)), 40f);
    float rim = Fresnel(p, n);

    float cloud = Fbm3(float3(p.X * 4f, p.Y * 4f, p.Z * 4f), 32f);
    float depth = saturate(lum * 1.7f + (cloud - 0.5f) * 1.3f);
    float4 jade = Mix(P.Color0, P.Color1, saturate(depth * 1.7f));
    jade = Mix(jade, P.Color2, saturate(depth * 1.6f - 0.6f));
    jade = jade * (0.55f + 0.6f * Light(n));
    jade = jade + P.Color2 * (rim * rim * 0.55f) + float4(0.8f, 1f, 0.92f, 0f) * (shine * 0.7f);

    float warm = smoothstep(0.02f, 0.10f, tex.X - tex.Z) * smoothstep(0.12f, 0.24f, tex.X);
    float swirl = Noise3(float3(p.X * 9f, p.Y * 9f, p.Z * 9f), 72f);
    float curl = Noise3(float3(p.Z * 14f + swirl * 4f, p.Y * 14f, p.X * 14f), 112f);
    float width = lerp(0.008f, 0.055f, P.Filigree);
    float lines = (1f - smoothstep(width * 0.5f, width, abs(curl - 0.5f))) * step(0.01f, P.Filigree);
    float gold = saturate(max(warm, lines));

    float liquid = Noise3(float3(p.X * 7f, p.Y * 7f + t * 8f, p.Z * 7f), 8f);
    float4 metal = Mix(P.Color3 * 0.55f, P.Color3, saturate(lum * 1.5f + liquid - 0.3f));
    metal = Mix(metal, P.Color4, saturate((liquid - 0.55f) * 3f));
    metal = metal * (0.6f + 0.5f * Light(n)) + P.Color4 * (shine * 0.8f);
    float4 dress = Mix(jade, metal, gold);

    float wave = frac(p.Y * 1.1f + t * 2f + (cloud - 0.5f) * 0.12f);
    float band = pow(saturate(1f - abs(wave - 0.5f) * 3.5f), 2f) * P.Waves;
    float4 glow = Mix(P.Color2, P.Color4, saturate(band * 0.7f + gold));
    dress = dress + glow * (band * (0.45f + 0.35f * gold + 0.3f * rim));

    float4 color = Mix(natural, dress, saturate(P.Intensity * 1.15f) * (1f - skin));
    color.W = 1f;
    return color;
}
