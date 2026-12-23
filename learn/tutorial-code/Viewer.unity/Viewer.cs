using UnityEngine;

// Draws on the whole screen the shader whose name you write in the Inspector.
public class Viewer : MonoBehaviour
{
    public string shaderName = "Gradient";
    public Texture photo;

    Material material;
    RenderTexture flipped;

    void Start()
    {
        Shader shader = Shader.Find("MyShaders/" + shaderName);
        if (shader == null)
        {
            Debug.LogError($"There is no shader MyShaders/{shaderName}. Compile it with yotsuba.");
            return;
        }

        material = new Material(shader);
        // Unity numbers the rows of an image from the bottom and the tutorial counts Uv from the top,
        // so the shader receives a vertically flipped copy of the photo.
        if (photo != null)
        {
            flipped = new RenderTexture(photo.width, photo.height, 0);
            material.SetTexture("Photo", flipped);
        }

        // The four corners. UV channel 0 carries [location(0)] (position) and UV 1 carries [location(1)] (Uv).
        float top = SystemInfo.graphicsUVStartsAtTop ? -1f : 1f;
        var positions = new Vector2[]
        {
            new(-1f, top), new(1f, top), new(-1f, -top), new(1f, -top),
        };
        var uvs = new Vector2[] { new(0f, 0f), new(1f, 0f), new(0f, 1f), new(1f, 1f) };

        var mesh = new Mesh();
        mesh.vertices = new Vector3[4];
        mesh.SetUVs(0, positions);
        mesh.SetUVs(1, uvs);
        // Both windings of each triangle, so Unity does not discard any.
        mesh.triangles = new[] { 0, 1, 2, 2, 1, 3, 0, 2, 1, 2, 3, 1 };
        // The shader computes the position, so Unity must not cull the object by its position.
        mesh.bounds = new Bounds(Vector3.zero, Vector3.one * 100000f);

        gameObject.AddComponent<MeshFilter>().mesh = mesh;
        gameObject.AddComponent<MeshRenderer>().material = material;

        Camera.main.clearFlags = CameraClearFlags.SolidColor;
        Camera.main.backgroundColor = Color.black;
    }

    void Update()
    {
        if (material == null) return;

        // Copied every frame because the image can change (the view of a camera, for example).
        if (flipped != null) Graphics.Blit(photo, flipped, new Vector2(1f, -1f), new Vector2(0f, 1f));

        Shader shader = material.shader;
        for (int i = 0; i < shader.GetPropertyCount(); i++)
        {
            string name = shader.GetPropertyName(i);
            if (name.EndsWith("_Seconds")) material.SetFloat(name, Time.time);
            if (name.EndsWith("_Width")) material.SetFloat(name, Screen.width);
            if (name.EndsWith("_Height")) material.SetFloat(name, Screen.height);
        }
    }
}
