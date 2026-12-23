using UnityEngine;

// Uses the Viewer shader as a sky and builds a simple 3D scene in front of it.
[RequireComponent(typeof(Viewer))]
public class ApocalypticSky : MonoBehaviour
{
    void Start()
    {
        Camera mainCamera = Camera.main;
        mainCamera.transform.position = new Vector3(0f, 1.6f, -8f);

        Create(PrimitiveType.Plane, new Vector3(0f, 0f, 8f), new Vector3(8f, 1f, 8f), new Color(0.16f, 0.05f, 0.04f));

        var tower = new Color(0.12f, 0.09f, 0.09f);
        Create(PrimitiveType.Cube, new Vector3(-6f, 2.5f, 6f), new Vector3(1.6f, 5f, 1.6f), tower);
        Create(PrimitiveType.Cube, new Vector3(-2.5f, 3.5f, 11f), new Vector3(1.6f, 7f, 1.6f), tower);
        Create(PrimitiveType.Cube, new Vector3(3f, 2f, 7f), new Vector3(1.6f, 4f, 1.6f), tower);
        Create(PrimitiveType.Cube, new Vector3(7f, 3f, 10f), new Vector3(1.6f, 6f, 1.6f), tower);

        Light sun = FindAnyObjectByType<Light>();
        sun.color = new Color(1f, 0.5f, 0.2f);
    }

    void Update()
    {
        // The sky rectangle is drawn before the rest of the scene.
        var rectangle = GetComponent<MeshRenderer>();
        if (rectangle != null) rectangle.sharedMaterial.renderQueue = 1000;
    }

    static void Create(PrimitiveType type, Vector3 position, Vector3 scale, Color color)
    {
        GameObject item = GameObject.CreatePrimitive(type);
        item.transform.position = position;
        item.transform.localScale = scale;
        item.GetComponent<Renderer>().material.color = color;
    }
}
