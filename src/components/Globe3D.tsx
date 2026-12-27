import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { geoContains, geoEquirectangular, geoGraticule, geoPath } from 'd3-geo';
import type { CountryFeatureItem } from '../utils/worldGeo';
import type { ForecastHorizon, MetricKey, RcpScenario, ResolvedCountryData } from '../types/climate';
import { HOTSPOT_PRESETS } from '../data/ipccRegions';
import { formatMetricValue, getCountryMetricValue, getMetricColor } from '../utils/colorScales';

interface Globe3DProps {
  countries: CountryFeatureItem[];
  metric: MetricKey;
  scenario: RcpScenario;
  horizon: ForecastHorizon;
  selectedIso: string;
  focusCoords: [number, number] | null;
  onSelectCountry: (country: ResolvedCountryData, clickedLonLat: [number, number]) => void;
  neutralColors?: boolean;
  highlightTargetIso?: string | null;
}

interface HoverState {
  country: ResolvedCountryData;
  x: number;
  y: number;
}

const GLOBE_RADIUS = 100;
const TEX_WIDTH = 2048;
const TEX_HEIGHT = 1024;

export function lonLatToVector3(lon: number, lat: number, radius: number): THREE.Vector3 {
  const latRad = (lat * Math.PI) / 180;
  const lonRad = (lon * Math.PI) / 180;
  return new THREE.Vector3(
    radius * Math.cos(latRad) * Math.cos(lonRad),
    radius * Math.sin(latRad),
    -radius * Math.cos(latRad) * Math.sin(lonRad)
  );
}

export function Globe3D({
  countries,
  metric,
  scenario,
  horizon,
  selectedIso,
  focusCoords,
  onSelectCountry,
  neutralColors = false,
  highlightTargetIso = null,
}: Globe3DProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const canvasTexRef = useRef<HTMLCanvasElement | null>(null);
  const textureRef = useRef<THREE.CanvasTexture | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const targetCameraPosRef = useRef<THREE.Vector3 | null>(null);

  const countriesRef = useRef(countries);
  countriesRef.current = countries;
  const onSelectRef = useRef(onSelectCountry);
  onSelectRef.current = onSelectCountry;

  const [hoveredIso, setHoveredIso] = useState<string | null>(null);
  const hoveredIsoRef = useRef<string | null>(null);
  const [hoverInfo, setHoverInfo] = useState<HoverState | null>(null);
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 800;
    const height = container.clientHeight || 600;

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(36, width / height, 1, 1200);
    camera.position.copy(lonLatToVector3(28, 34, GLOBE_RADIUS * 2.5));
    cameraRef.current = camera;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      // Cihazda WebGL yoksa yalnızca küre devre dışı kalır, sayfanın geri kalanı çalışır.
      setWebglFailed(true);
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.07;
    controls.enablePan = false;
    controls.rotateSpeed = 0.6;
    controls.zoomSpeed = 0.75;
    controls.minDistance = GLOBE_RADIUS * 1.45;
    controls.maxDistance = GLOBE_RADIUS * 3.35;
    controlsRef.current = controls;

    const stopAutoFly = () => {
      targetCameraPosRef.current = null;
    };
    controls.addEventListener('start', stopAutoFly);

    const ambient = new THREE.AmbientLight(0xffffff, 2.05);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xffffff, 0.55);
    keyLight.position.set(180, 140, 200);
    scene.add(keyLight);

    const offscreen = document.createElement('canvas');
    offscreen.width = TEX_WIDTH;
    offscreen.height = TEX_HEIGHT;
    canvasTexRef.current = offscreen;

    const globeTexture = new THREE.CanvasTexture(offscreen);
    globeTexture.colorSpace = THREE.SRGBColorSpace;
    globeTexture.anisotropy = renderer.capabilities.getMaxAnisotropy();
    textureRef.current = globeTexture;

    const sphereGeo = new THREE.SphereGeometry(GLOBE_RADIUS, 96, 64);
    const sphereMat = new THREE.MeshStandardMaterial({
      map: globeTexture,
      roughness: 0.92,
      metalness: 0.0,
    });
    const globeMesh = new THREE.Mesh(sphereGeo, sphereMat);
    scene.add(globeMesh);

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let pointerDownPos: { x: number; y: number } | null = null;

    const findCountryAtLonLat = (lon: number, lat: number): ResolvedCountryData | null => {
      const list = countriesRef.current;
      for (let i = 0; i < list.length; i++) {
        const item = list[i];
        const [[minLon, minLat], [maxLon, maxLat]] = item.bounds;
        const crossesAntimeridian = minLon > maxLon || maxLon - minLon > 180;
        if (!crossesAntimeridian) {
          if (lon < minLon - 0.5 || lon > maxLon + 0.5 || lat < minLat - 0.5 || lat > maxLat + 0.5) {
            continue;
          }
        }
        if (geoContains(item.feature, [lon, lat])) {
          return item.data;
        }
      }
      return null;
    };

    const getLonLatFromEvent = (ev: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      const localX = ev.clientX - rect.left;
      const localY = ev.clientY - rect.top;
      pointer.x = (localX / rect.width) * 2 - 1;
      pointer.y = -(localY / rect.height) * 2 + 1;

      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObject(globeMesh, false);
      if (!hits.length || !hits[0].uv) return null;

      const lon = hits[0].uv.x * 360 - 180;
      const lat = hits[0].uv.y * 180 - 90;
      return { lon, lat, localX, localY };
    };

    const handlePointerDown = (ev: PointerEvent) => {
      pointerDownPos = { x: ev.clientX, y: ev.clientY };
    };

    const handlePointerMove = (ev: PointerEvent) => {
      const hit = getLonLatFromEvent(ev);
      if (!hit) {
        if (hoveredIsoRef.current !== null) {
          hoveredIsoRef.current = null;
          setHoveredIso(null);
        }
        setHoverInfo(null);
        renderer.domElement.style.cursor = 'grab';
        return;
      }

      const found = findCountryAtLonLat(hit.lon, hit.lat);
      if (found) {
        renderer.domElement.style.cursor = 'pointer';
        if (hoveredIsoRef.current !== found.isoNumeric) {
          hoveredIsoRef.current = found.isoNumeric;
          setHoveredIso(found.isoNumeric);
        }
        setHoverInfo({
          country: found,
          x: hit.localX,
          y: hit.localY,
        });
      } else {
        renderer.domElement.style.cursor = 'grab';
        if (hoveredIsoRef.current !== null) {
          hoveredIsoRef.current = null;
          setHoveredIso(null);
        }
        setHoverInfo(null);
      }
    };

    const handlePointerUp = (ev: PointerEvent) => {
      if (!pointerDownPos) return;
      const dist = Math.hypot(ev.clientX - pointerDownPos.x, ev.clientY - pointerDownPos.y);
      pointerDownPos = null;
      if (dist > 5) return;

      const hit = getLonLatFromEvent(ev);
      if (!hit) return;
      const found = findCountryAtLonLat(hit.lon, hit.lat);
      if (found) {
        onSelectRef.current(found, [hit.lon, hit.lat]);
      }
    };

    const handlePointerLeave = () => {
      setHoverInfo(null);
      if (hoveredIsoRef.current !== null) {
        hoveredIsoRef.current = null;
        setHoveredIso(null);
      }
    };

    const dom = renderer.domElement;
    dom.addEventListener('pointerdown', handlePointerDown);
    dom.addEventListener('pointermove', handlePointerMove);
    dom.addEventListener('pointerup', handlePointerUp);
    dom.addEventListener('pointerleave', handlePointerLeave);

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = entry.contentRect.width;
        const h = entry.contentRect.height;
        if (w > 0 && h > 0) {
          camera.aspect = w / h;
          camera.updateProjectionMatrix();
          renderer.setSize(w, h);
        }
      }
    });
    resizeObserver.observe(container);

    let animId = 0;
    const animate = () => {
      animId = requestAnimationFrame(animate);
      if (targetCameraPosRef.current) {
        camera.position.lerp(targetCameraPosRef.current, 0.08);
        if (camera.position.distanceTo(targetCameraPosRef.current) < 0.6) {
          targetCameraPosRef.current = null;
        }
      }
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(animId);
      resizeObserver.disconnect();
      controls.removeEventListener('start', stopAutoFly);
      dom.removeEventListener('pointerdown', handlePointerDown);
      dom.removeEventListener('pointermove', handlePointerMove);
      dom.removeEventListener('pointerup', handlePointerUp);
      dom.removeEventListener('pointerleave', handlePointerLeave);
      controls.dispose();
      sphereGeo.dispose();
      sphereMat.dispose();
      globeTexture.dispose();
      renderer.dispose();
      if (dom.parentElement === container) {
        container.removeChild(dom);
      }
    };
  }, []);

  useEffect(() => {
    if (!focusCoords || !cameraRef.current) return;
    const currentDist = cameraRef.current.position.length() || GLOBE_RADIUS * 2.4;
    const desiredDist = Math.min(Math.max(currentDist, GLOBE_RADIUS * 1.95), GLOBE_RADIUS * 2.45);
    targetCameraPosRef.current = lonLatToVector3(focusCoords[0], focusCoords[1], desiredDist);
  }, [focusCoords]);

  useEffect(() => {
    const canvas = canvasTexRef.current;
    const tex = textureRef.current;
    if (!canvas || !tex) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#1b2833';
    ctx.fillRect(0, 0, TEX_WIDTH, TEX_HEIGHT);

    const projection = geoEquirectangular()
      .scale(TEX_WIDTH / (2 * Math.PI))
      .translate([TEX_WIDTH / 2, TEX_HEIGHT / 2]);

    const path = geoPath(projection, ctx);

    const graticule = geoGraticule().step([15, 15])();
    ctx.beginPath();
    path(graticule);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.11)';
    ctx.lineWidth = 0.8;
    ctx.stroke();

    ctx.beginPath();
    path({
      type: 'LineString',
      coordinates: [
        [-180, 0],
        [0, 0],
        [180, 0],
      ],
    });
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.28)';
    ctx.lineWidth = 1.1;
    ctx.stroke();

    for (let i = 0; i < countries.length; i++) {
      const item = countries[i];
      let fill = '#dbd8cf';

      if (!neutralColors) {
        const val = getCountryMetricValue(item.data, metric, scenario, horizon);
        fill = getMetricColor(metric, val);
      } else if (highlightTargetIso && item.isoNumeric === highlightTargetIso) {
        fill = '#1f8a70';
      } else if (item.isoNumeric === selectedIso) {
        fill = '#d8291c';
      }

      ctx.beginPath();
      path(item.feature);
      ctx.fillStyle = fill;
      ctx.fill();
      ctx.strokeStyle = '#18242e';
      ctx.lineWidth = 0.95;
      ctx.stroke();
    }

    if (hoveredIso && hoveredIso !== selectedIso) {
      const hoveredItem = countries.find((c) => c.isoNumeric === hoveredIso);
      if (hoveredItem) {
        ctx.beginPath();
        path(hoveredItem.feature);
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2.0;
        ctx.stroke();
      }
    }

    const selectedItem = countries.find((c) => c.isoNumeric === selectedIso);
    if (selectedItem) {
      ctx.beginPath();
      path(selectedItem.feature);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3.2;
      ctx.stroke();
    }

    if (highlightTargetIso) {
      const targetItem = countries.find((c) => c.isoNumeric === highlightTargetIso);
      if (targetItem) {
        ctx.beginPath();
        path(targetItem.feature);
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 3.4;
        ctx.stroke();
      }
    }

    // Harita modunda küre üzerindeki kerteriz odak noktalarını net kartografik nişangâh ile işaretle
    if (!neutralColors) {
      for (const spot of HOTSPOT_PRESETS) {
        const pt = projection(spot.coords);
        if (!pt) continue;
        const [px, py] = pt;
        const isActiveSpot = spot.isoNumeric === selectedIso;

        ctx.save();
        ctx.beginPath();
        ctx.arc(px, py, isActiveSpot ? 9 : 6.5, 0, Math.PI * 2);
        ctx.fillStyle = isActiveSpot ? '#D8291C' : '#111111';
        ctx.fill();
        ctx.lineWidth = 2.2;
        ctx.strokeStyle = '#FFFFFF';
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(px, py, 2.3, 0, Math.PI * 2);
        ctx.fillStyle = '#FFFFFF';
        ctx.fill();
        ctx.restore();
      }
    }

    tex.needsUpdate = true;
  }, [countries, metric, scenario, horizon, selectedIso, hoveredIso, neutralColors, highlightTargetIso]);

  const handleZoom = (factor: number) => {
    const cam = cameraRef.current;
    if (!cam) return;
    targetCameraPosRef.current = null;
    const len = cam.position.length();
    cam.position.setLength(
      Math.min(GLOBE_RADIUS * 3.3, Math.max(GLOBE_RADIUS * 1.48, len * factor))
    );
  };

  const handleResetView = () => {
    targetCameraPosRef.current = lonLatToVector3(32, 36, GLOBE_RADIUS * 2.45);
  };

  const getHoverMetricText = (c: ResolvedCountryData) => {
    const v = getCountryMetricValue(c, metric, scenario, horizon);
    return formatMetricValue(metric, v);
  };

  if (webglFailed) {
    return (
      <div className="loading-box">
        Bu tarayıcı 3B haritayı gösteremiyor. Sayfayı Chrome veya Safari ile açmayı deneyin.
      </div>
    );
  }

  return (
    <div className="globe-stage">
      <div ref={mountRef} className="globe-canvas-mount" />

      <div className="globe-zoom-bar" role="group" aria-label="Harita yakınlaştırma">
        <button type="button" onClick={() => handleZoom(0.84)} title="Yakınlaştır">
          +
        </button>
        <button type="button" onClick={() => handleZoom(1.18)} title="Uzaklaştır">
          −
        </button>
        <button type="button" onClick={handleResetView}>
          Sıfırla
        </button>
      </div>

      {hoverInfo && (
        <div
          className="swiss-tooltip"
          style={{
            left: `${Math.min(hoverInfo.x + 14, (mountRef.current?.clientWidth ?? 600) - 190)}px`,
            top: `${Math.max(hoverInfo.y - 14, 10)}px`,
          }}
        >
          <strong>{hoverInfo.country.nameTr}</strong>
          <span>{!neutralColors ? getHoverMetricText(hoverInfo.country) : 'Seç'}</span>
        </div>
      )}
    </div>
  );
}
