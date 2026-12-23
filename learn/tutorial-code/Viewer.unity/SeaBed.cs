using UnityEngine;

// Draws a 3D scene into a texture and gives it to the Viewer as its photo.
[RequireComponent(typeof(Viewer))]
public class SeaBed : MonoBehaviour
{
    // The scene is built far away, so the main camera does not see it.
    static readonly Vector3 Origin = new(1000f, 0f, 0f);

    void Awake()
    {
        var texture = new RenderTexture(1280, 720, 24);

        var mainCamera = new GameObject("SeaCamera").AddComponent<Camera>();
        mainCamera.transform.position = Origin + new Vector3(0f, 6f, -13f);
        mainCamera.transform.rotation = Quaternion.Euler(22f, 0f, 0f);
        mainCamera.clearFlags = CameraClearFlags.SolidColor;
        mainCamera.backgroundColor = new Color(0.05f, 0.3f, 0.4f);
        mainCamera.targetTexture = texture;

        var sand = new Color(0.85f, 0.72f, 0.45f);
        var wood = new Color(0.45f, 0.26f, 0.12f);
        var rock = new Color(0.4f, 0.42f, 0.45f);

        Create(PrimitiveType.Plane, new Vector3(0f, 0f, 4f), new Vector3(5f, 1f, 4f), Vector3.zero, sand);
        // The sunken ship: a tilted hull and two masts.
        Create(PrimitiveType.Cube, new Vector3(0f, 1.2f, 3f), new Vector3(7f, 2f, 2.5f), new Vector3(0f, 25f, 12f), wood);
        Create(PrimitiveType.Cylinder, new Vector3(-1.5f, 3.5f, 3.5f), new Vector3(0.3f, 2.5f, 0.3f), new Vector3(0f, 0f, 18f), wood);
        Create(PrimitiveType.Cylinder, new Vector3(1.8f, 3f, 2.5f), new Vector3(0.25f, 2f, 0.25f), new Vector3(0f, 0f, -10f), wood);
        // Rocks, a chest and a barrel.
        Create(PrimitiveType.Sphere, new Vector3(-6f, 0.5f, 1f), new Vector3(3f, 2f, 2.5f), Vector3.zero, rock);
        Create(PrimitiveType.Sphere, new Vector3(6.5f, 0.4f, 2f), new Vector3(2.5f, 1.6f, 2f), Vector3.zero, rock);
        Create(PrimitiveType.Cube, new Vector3(2.8f, 0.45f, -1.5f), new Vector3(1.4f, 0.9f, 0.9f), new Vector3(0f, -20f, 0f), new Color(0.75f, 0.55f, 0.1f));
        Create(PrimitiveType.Cylinder, new Vector3(-3f, 0.7f, -1f), new Vector3(1f, 0.7f, 1f), Vector3.zero, wood);

        GetComponent<Viewer>().photo = texture;
    }

    static void Create(PrimitiveType type, Vector3 position, Vector3 scale, Vector3 turn, Color color)
    {
        GameObject item = GameObject.CreatePrimitive(type);
        item.transform.position = Origin + position;
        item.transform.localScale = scale;
        item.transform.rotation = Quaternion.Euler(turn);
        item.GetComponent<Renderer>().material.color = color;
    }
}
