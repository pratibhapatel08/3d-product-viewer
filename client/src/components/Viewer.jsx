import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { RGBELoader } from "three/examples/jsm/loaders/RGBELoader.js";

export default function Viewer({ file, backgroundColor, wireframe, materialColor, hdriFile }) {
  const hostRef = useRef(null);
  const sceneRef = useRef(null);
  const rendererRef = useRef(null);
  const modelRef = useRef(null);
  const [viewerError, setViewerError] = useState("");
  const [showAnnotation, setShowAnnotation] = useState(false);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return undefined;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(backgroundColor);

    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 1000);
    camera.position.set(4, 3, 6);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    rendererRef.current = renderer;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.setSize(host.clientWidth, host.clientHeight);
    host.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.target.set(0, 0, 0);

    scene.add(new THREE.AmbientLight(0xffffff, 1.8));
    const keyLight = new THREE.DirectionalLight(0xffffff, 2.5);
    keyLight.position.set(5, 8, 6);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xffffff, 0.8);
    fillLight.position.set(-5, 2, -4);
    scene.add(fillLight);

    sceneRef.current = scene;
    const resize = () => {
      const width = host.clientWidth || 1;
      const height = host.clientHeight || 1;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    };
    const observer = new ResizeObserver(resize);
    observer.observe(host);

    let frameId;
    const animate = () => {
      frameId = requestAnimationFrame(animate);
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(frameId);
      observer.disconnect();
      controls.dispose();
      if (modelRef.current) {
        scene.remove(modelRef.current);
        disposeObject(modelRef.current);
        modelRef.current = null;
      }
      renderer.dispose();
      rendererRef.current = null;
      renderer.domElement.remove();
      sceneRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (sceneRef.current) sceneRef.current.background = new THREE.Color(backgroundColor);
  }, [backgroundColor]);

  useEffect(() => {
    if (!hdriFile || !sceneRef.current || !rendererRef.current) return;
    setViewerError("");

    let cancelled = false;
    let environmentTarget = null;
    const objectUrl = URL.createObjectURL(hdriFile);

    const loader = new RGBELoader();

    loader.load(
      objectUrl,
      (texture) => {
        if (cancelled) {
          texture.dispose();
          return;
        }

        const pmremGenerator = new THREE.PMREMGenerator(rendererRef.current);
        pmremGenerator.compileEquirectangularShader();

        environmentTarget = pmremGenerator.fromEquirectangular(texture);

        sceneRef.current.environment = environmentTarget.texture;

        texture.dispose();
        pmremGenerator.dispose();
        URL.revokeObjectURL(objectUrl);
      },
      undefined,
      (error) => {
        console.error("HDRI loading failed:", error);
        if (!cancelled) {
          setViewerError("Could not load HDRI file. Please try a valid .hdr file.");
        }
      }
    );

    return () => {
      cancelled = true;
      URL.revokeObjectURL(objectUrl);

      if (environmentTarget) {
        if (sceneRef.current?.environment === environmentTarget.texture) {
          sceneRef.current.environment = null;
        }
        environmentTarget.dispose();
      }
    };
  }, [hdriFile]);

  
useEffect(() => {
  if (!file || !sceneRef.current) return undefined;

  let cancelled = false;
  const loader = new GLTFLoader();
  setViewerError("");

  file.arrayBuffer()
    .then((arrayBuffer) => {
      if (cancelled) return;

      loader.parse(
        arrayBuffer,
        "",
        (gltf) => {
          if (cancelled) {
            disposeObject(gltf.scene);
            return;
          }

          if (modelRef.current) {
            sceneRef.current.remove(modelRef.current);
            disposeObject(modelRef.current);
          }

          const model = gltf.scene;
          const bounds = new THREE.Box3().setFromObject(model);
          const center = bounds.getCenter(new THREE.Vector3());
          const size = bounds.getSize(new THREE.Vector3());

          model.position.sub(center);

          const largestSide = Math.max(size.x, size.y, size.z);
          if (largestSide > 0) {
            model.scale.multiplyScalar(3 / largestSide);
          }

          model.traverse((child) => {
            if (child.isMesh) {
              child.castShadow = true;
              child.receiveShadow = true;

              const mats = Array.isArray(child.material)
                ? child.material
                : [child.material];

              mats.forEach((material) => {
                material.wireframe = wireframe;

                if (material.color) {
                  material.color.set(materialColor);
                }

                material.needsUpdate = true;
              });
            }
          });

          sceneRef.current.add(model);
          modelRef.current = model;
        },
        (error) => {
          console.error("3D model parsing failed:", error);

          if (!cancelled) {
            setViewerError("Could not load this model. Please try a valid .glb file.");
          }
        }
      );
    })
    .catch((error) => {
      console.error("File reading failed:", error);

      if (!cancelled) {
        setViewerError("Could not read the selected 3D model.");
      }
    });

  return () => {
    cancelled = true;
  };
}, [file, materialColor, wireframe]);

  useEffect(() => {
    if (!modelRef.current) return;
    modelRef.current.traverse((child) => {
      if (!child.isMesh) return;
      const mats = Array.isArray(child.material) ? child.material : [child.material];
      mats.forEach((material) => {
        material.wireframe = wireframe;
        material.needsUpdate = true;
      });
    });
  }, [wireframe]);

  useEffect(() => {
    if (!modelRef.current) return;

    modelRef.current.traverse((child) => {
      if (child.isMesh) {
        const materials = Array.isArray(child.material)
          ? child.material
          : [child.material];

        materials.forEach((material) => {
          if (material.color) {
            material.color.set(materialColor);
            material.needsUpdate = true;
          }
        });
      }
    });
  }, [materialColor]);

  return (
    <div className="viewer-wrap">
      <div ref={hostRef} className="viewer-canvas" />
      <button
  className="hotspot-button"
  onClick={() => setShowAnnotation(!showAnnotation)}
>
  i
</button>

{showAnnotation && (
  <div className="hotspot-card">
    <button onClick={() => setShowAnnotation(false)}>×</button>
    <h4>Product Information</h4>
    <p>Explore the design and features of this 3D product.</p>
  </div>
)}
      {!file && <div className="viewer-empty"><div className="cube-icon">◇</div><h3>Your 3D model will appear here</h3><p>Upload a .glb file to get started</p></div>}
      {viewerError && <div className="viewer-error">{viewerError}</div>}
    </div>
  );
}

function disposeObject(object) {
  object.traverse((child) => {
    if (!child.isMesh) return;
    child.geometry?.dispose();
    const materials = Array.isArray(child.material) ? child.material : [child.material];
    materials.forEach((material) => {
      Object.values(material).forEach((value) => {
        if (value && value.isTexture) value.dispose();
      });
      material.dispose();
    });
  });
}