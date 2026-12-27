import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { geoContains, geoEquirectangular, geoGraticule, geoPath } from 'd3-geo';
import type { CountryFeatureItem } from '../utils/worldGeo';
import type { MetricKey, ResolvedCountryData, WarmingLevel } from '../types/climate';
import { HOTSPOT_PRESETS } from '../data/ipccRegions';
import { formatMetricValue, getMetricColor } from '../utils/colorScales';

interface Globe3DProps {
  countries: CountryFeatureItem[];
  metric: MetricKey;
  warmingLevel: WarmingLevel;
  selectedIso: string;
  focusCoords: [number, number] | null;
  onSelectCountry: (country: ResolvedCountryData, clickedLonLat: [number, number]) => void;
  /** Küre Üzerinde Bul oyununda ülke renklerini nötr topografik tonda gizlemek için */
  neutralColors?: boolean;
  /** Oyun modunda hedef ülke açıldığında vurgulanacak ISO kodu */
  highlightTargetIso?: string | null;
}

interface HoverState {
  country: ResolvedCountryData;
  x: number;
  y: number;
  lon: number;
  lat: number;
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
  warmingLevel,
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
  const [cursorCoords, setCursorCoords] = useState<[number, number] | null>(null);

  // 1. Three.js Sahne Kurulumu
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 800;
    const height = container.clientHeight || 600;

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(38, width / height, 1, 1200);
    // Başlangıçta Türkiye / Akdeniz ve Afrika-Avrasya kuşağına bakan dengeli açı
    const initialPos = lonLatToVector3(28, 34, GLOBE_RADIUS * 2.55);
    camera.position.copy(initialPos);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.065;
    controls.enablePan = false;
    controls.rotateSpeed = 0.62;
    controls.zoomSpeed = 0.75;
    controls.minDistance = GLOBE_RADIUS * 1.42;
    controls.maxDistance = GLOBE_RADIUS * 3.45;
    controlsRef.current = controls;

    // Kullanıcı küreyi elle çevirmeye başlarsa otomatik kamera uçuşunu durdur
    const stopAutoFly = () => {
      targetCameraPosRef.current = null;
    };
    controls.addEventListener('start', stopAutoFly);

    // Doğal gözlemevi ışıklandırması
    const ambient = new THREE.AmbientLight(0xf4efe6, 1.55);
    scene.add(ambient);

    const sunLight = new THREE.DirectionalLight(0xfff6e5, 1.15);
    sunLight.position.set(220, 160, 180);
    scene.add(sunLight);

    const rimFill = new THREE.DirectionalLight(0x7aa6c2, 0.45);
    rimFill.position.set(-200, -110, -160);
    scene.add(rimFill);

    // Dinamik Kanvas Dokusu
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
      roughness: 0.78,
      metalness: 0.04,
    });
    const globeMesh = new THREE.Mesh(sphereGeo, sphereMat);
    scene.add(globeMesh);

    // İnce atmosfer ufuk halkası (neon olmayan doğal atmosfer kırılması)
    const atmoGeo = new THREE.SphereGeometry(GLOBE_RADIUS * 1.028, 64, 48);
    const atmoMat = new THREE.MeshBasicMaterial({
      color: 0x5c89a8,
      transparent: true,
      opacity: 0.11,
      side: THREE.BackSide,
      depthWrite: false,
    });
    const atmoMesh = new THREE.Mesh(atmoGeo, atmoMat);
    scene.add(atmoMesh);

    // Kritik kuraklık havzalarına zarif yüzey işaret halkaları
    const markersGroup = new THREE.Group();
    const ringGeo = new THREE.RingGeometry(0.9, 1.55, 24);
    const dotGeo = new THREE.CircleGeometry(0.65, 16);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xf7efe0,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.75,
    });

    HOTSPOT_PRESETS.forEach((spot) => {
      const pos = lonLatToVector3(spot.coords[0], spot.coords[1], GLOBE_RADIUS * 1.004);
      const normal = pos.clone().normalize();
      const marker = new THREE.Group();
      marker.position.copy(pos);
      marker.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), normal);
      marker.add(new THREE.Mesh(ringGeo, ringMat));
      marker.add(new THREE.Mesh(dotGeo, ringMat));
      markersGroup.add(marker);
    });
    scene.add(markersGroup);

    // Raycasting (Hover & Tıklama)
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let pointerDownPos: { x: number; y: number } | null = null;

    const findCountryAtLonLat = (lon: number, lat: number): ResolvedCountryData | null => {
      const list = countriesRef.current;
      for (let i = 0; i < list.length; i++) {
        const item = list[i];
        const [[minLon, minLat], [maxLon, maxLat]] = item.bounds;
        // Antimeridyen aşan ülkeler (Rusya, ABD, Fiji) için sınır kutusu kontrolünü esnet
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

    const getLonLatFromEvent = (ev: PointerEvent): { lon: number; lat: number; localX: number; localY: number } | null => {
      const rect = renderer.domElement.getBoundingClientRect();
      const localX = ev.clientX - rect.left;
      const localY = ev.clientY - rect.top;
      pointer.x = (localX / rect.width) * 2 - 1;
      pointer.y = -(localY / rect.height) * 2 + 1;

      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObject(globeMesh, false);
      if (!hits.length || !hits[0].uv) return null;

      const u = hits[0].uv.x;
      const v = hits[0].uv.y;
      const lon = u * 360 - 180;
      const lat = v * 180 - 90;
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
        setCursorCoords(null);
        renderer.domElement.style.cursor = 'grab';
        return;
      }

      setCursorCoords([hit.lon, hit.lat]);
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
          lon: hit.lon,
          lat: hit.lat,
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
      // Sürükleme (döndürme) hareketiyse ülke seçimi tetikleme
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
      setCursorCoords(null);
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

    // Boyut değişimi gözlemcisi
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

    // Animasyon döngüsü
    let animId = 0;
    const animate = () => {
      animId = requestAnimationFrame(animate);
      if (targetCameraPosRef.current) {
        camera.position.lerp(targetCameraPosRef.current, 0.075);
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
      atmoGeo.dispose();
      atmoMat.dispose();
      ringGeo.dispose();
      dotGeo.dispose();
      ringMat.dispose();
      globeTexture.dispose();
      renderer.dispose();
      if (dom.parentElement === container) {
        container.removeChild(dom);
      }
    };
  }, []);

  // 2. Kamera Odak Uçuşu (Havza Kısayolları veya Seçim)
  useEffect(() => {
    if (!focusCoords || !cameraRef.current) return;
    const currentDist = cameraRef.current.position.length() || GLOBE_RADIUS * 2.4;
    const desiredDist = Math.min(Math.max(currentDist, GLOBE_RADIUS * 1.95), GLOBE_RADIUS * 2.45);
    targetCameraPosRef.current = lonLatToVector3(focusCoords[0], focusCoords[1], desiredDist);
  }, [focusCoords]);

  // 3. Kanvas Koroplest Harita Çizimi (Veri, Katman, Isınma veya Seçim Değiştiğinde)
  useEffect(() => {
    const canvas = canvasTexRef.current;
    const tex = textureRef.current;
    if (!canvas || !tex) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Okyanus batimetrik arka planı
    const oceanGrad = ctx.createLinearGradient(0, 0, 0, TEX_HEIGHT);
    oceanGrad.addColorStop(0, '#0d1e2d');
    oceanGrad.addColorStop(0.5, '#132b3f');
    oceanGrad.addColorStop(1, '#0d1e2d');
    ctx.fillStyle = oceanGrad;
    ctx.fillRect(0, 0, TEX_WIDTH, TEX_HEIGHT);

    const projection = geoEquirectangular()
      .scale(TEX_WIDTH / (2 * Math.PI))
      .translate([TEX_WIDTH / 2, TEX_HEIGHT / 2]);

    const path = geoPath(projection, ctx);

    // Enlem / Boylam 15° kartografik ızgara
    const graticule = geoGraticule().step([15, 15])();
    ctx.beginPath();
    path(graticule);
    ctx.strokeStyle = 'rgba(182, 208, 226, 0.12)';
    ctx.lineWidth = 0.85;
    ctx.stroke();

    // Ekvator çizgisi
    ctx.beginPath();
    path({
      type: 'LineString',
      coordinates: [
        [-180, 0],
        [0, 0],
        [180, 0],
      ],
    });
    ctx.strokeStyle = 'rgba(216, 205, 180, 0.24)';
    ctx.lineWidth = 1.1;
    ctx.stroke();

    // Ülkeleri bilimsel renk skalasıyla boya
    for (let i = 0; i < countries.length; i++) {
      const item = countries[i];
      const d = item.data;
      let fill = '#354856';

      if (!neutralColors) {
        const val =
          metric === 'soilMoisture'
            ? d.soilMoisture[warmingLevel]
            : metric === 'cdd'
              ? d.cddDelta[warmingLevel]
              : d.waterStress[warmingLevel];
        fill = getMetricColor(metric, val);
      } else if (highlightTargetIso && item.isoNumeric === highlightTargetIso) {
        fill = '#3e9b92';
      } else if (item.isoNumeric === selectedIso) {
        fill = '#d97736';
      }

      ctx.beginPath();
      path(item.feature);
      ctx.fillStyle = fill;
      ctx.fill();
      ctx.strokeStyle = 'rgba(11, 25, 36, 0.78)';
      ctx.lineWidth = 0.95;
      ctx.stroke();
    }

    // Üzerine gelinen (Hover) ülke çerçevesi
    if (hoveredIso && hoveredIso !== selectedIso) {
      const hoveredItem = countries.find((c) => c.isoNumeric === hoveredIso);
      if (hoveredItem) {
        ctx.beginPath();
        path(hoveredItem.feature);
        ctx.strokeStyle = 'rgba(248, 243, 232, 0.75)';
        ctx.lineWidth = 1.8;
        ctx.stroke();
      }
    }

    // Seçili ülke belirgin çerçevesi
    const selectedItem = countries.find((c) => c.isoNumeric === selectedIso);
    if (selectedItem) {
      ctx.beginPath();
      path(selectedItem.feature);
      ctx.strokeStyle = '#FFF9EC';
      ctx.lineWidth = 2.8;
      ctx.stroke();
    }

    // Oyun hedef ülke çerçevesi (varsa)
    if (highlightTargetIso) {
      const targetItem = countries.find((c) => c.isoNumeric === highlightTargetIso);
      if (targetItem) {
        ctx.beginPath();
        path(targetItem.feature);
        ctx.strokeStyle = '#6EE7D8';
        ctx.lineWidth = 3.0;
        ctx.stroke();
      }
    }

    tex.needsUpdate = true;
  }, [countries, metric, warmingLevel, selectedIso, hoveredIso, neutralColors, highlightTargetIso]);

  const handleZoom = (factor: number) => {
    const cam = cameraRef.current;
    if (!cam) return;
    targetCameraPosRef.current = null;
    const len = cam.position.length();
    const nextLen = Math.min(
      GLOBE_RADIUS * 3.4,
      Math.max(GLOBE_RADIUS * 1.45, len * factor)
    );
    cam.position.setLength(nextLen);
  };

  const handleResetView = () => {
    targetCameraPosRef.current = lonLatToVector3(32, 36, GLOBE_RADIUS * 2.45);
  };

  const getHoverMetricText = (c: ResolvedCountryData) => {
    const v =
      metric === 'soilMoisture'
        ? c.soilMoisture[warmingLevel]
        : metric === 'cdd'
          ? c.cddDelta[warmingLevel]
          : c.waterStress[warmingLevel];
    return formatMetricValue(metric, v);
  };

  return (
    <div className="globe-stage">
      <div ref={mountRef} className="globe-canvas-mount" />

      {/* Sağ Üst Küre Kontrolleri ve Canlı Koordinat Telemetrisi */}
      <div className="globe-hud-top-right">
        <div className="coord-readout">
          {cursorCoords
            ? `${Math.abs(cursorCoords[1]).toFixed(1)}°${cursorCoords[1] >= 0 ? 'K' : 'G'} · ${Math.abs(cursorCoords[0]).toFixed(1)}°${cursorCoords[0] >= 0 ? 'D' : 'B'}`
            : 'Küre Üzerinde Gezin'}
        </div>
        <div className="zoom-controls" role="group" aria-label="Küre yakınlaştırma kontrolleri">
          <button type="button" onClick={() => handleZoom(0.84)} title="Yakınlaştır">
            +
          </button>
          <button type="button" onClick={() => handleZoom(1.18)} title="Uzaklaştır">
            −
          </button>
          <button type="button" onClick={handleResetView} title="Başlangıç açısına dön">
            Sıfırla
          </button>
        </div>
      </div>

      {/* İmleç Ülke İpucu (Tooltip) */}
      {hoverInfo && (
        <div
          className="globe-tooltip"
          style={{
            left: `${Math.min(hoverInfo.x + 16, (mountRef.current?.clientWidth ?? 600) - 210)}px`,
            top: `${Math.max(hoverInfo.y - 16, 12)}px`,
          }}
        >
          <div className="tooltip-head">
            <strong>{hoverInfo.country.nameTr}</strong>
            <span>{hoverInfo.country.region.code}</span>
          </div>
          {!neutralColors ? (
            <div className="tooltip-metric">{getHoverMetricText(hoverInfo.country)}</div>
          ) : (
            <div className="tooltip-metric">Seçmek için tıkla</div>
          )}
        </div>
      )}
    </div>
  );
}
