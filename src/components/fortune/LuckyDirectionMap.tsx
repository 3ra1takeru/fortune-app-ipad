"use client";

import React, { useEffect, useRef, useState, useMemo } from 'react';
import {
  DirectionName,
  SingleBoardDirectionEval,
  ThreeBoardsDateSnapshot,
} from '@/lib/fortune';
import {
  GeoPoint,
  LocatedShrineTemple,
  calculateMagneticDeclinationWest,
} from '@/lib/shrine-finder';
import { Button } from '@/components/ui/button';
import {
  Compass,
  ExternalLink,
  Download,
  Layers,
  Crosshair,
} from 'lucide-react';

interface LuckyDirectionMapProps {
  origin: GeoPoint | null;
  onOriginChange: (newOrigin: GeoPoint) => void;
  selectedDate: string;
  boardSnapshot: ThreeBoardsDateSnapshot;
  useKigaku3060: boolean;
  onToggleKigaku3060: () => void;
  useMagneticNorth: boolean;
  onToggleMagneticNorth: () => void;
  shrines: LocatedShrineTemple[];
  destinationPoint: {
    name: string;
    lat: number;
    lng: number;
    distanceKm: number;
    bearingDeg: number;
    direction: DirectionName;
  } | null;
  selectedDirection: DirectionName | 'ALL';
  onSelectDirection?: (dir: DirectionName) => void;
}

type BoardMode = 'combined' | 'day' | 'month' | 'year';
type TileStyle = 'pale' | 'std' | 'osm';

const DEFAULT_ORIGIN: GeoPoint = {
  lat: 35.681236,
  lng: 139.767125,
  displayName: '東京駅（初期表示・住所検索またはピン移動で自宅に変更できます）',
};

interface SectorAngleDef {
  direction: DirectionName;
  centerDeg: number;
  startDeg3060: number;
  endDeg3060: number;
  startDeg45: number;
  endDeg45: number;
}

const SECTOR_DEFS: SectorAngleDef[] = [
  { direction: '北',   centerDeg: 0,   startDeg3060: -15, endDeg3060: 15,  startDeg45: -22.5, endDeg45: 22.5 },
  { direction: '北東', centerDeg: 45,  startDeg3060: 15,  endDeg3060: 75,  startDeg45: 22.5,  endDeg45: 67.5 },
  { direction: '東',   centerDeg: 90,  startDeg3060: 75,  endDeg3060: 105, startDeg45: 67.5,  endDeg45: 112.5 },
  { direction: '東南', centerDeg: 135, startDeg3060: 105, endDeg3060: 165, startDeg45: 112.5, endDeg45: 157.5 },
  { direction: '南',   centerDeg: 180, startDeg3060: 165, endDeg3060: 195, startDeg45: 157.5, endDeg45: 202.5 },
  { direction: '南西', centerDeg: 225, startDeg3060: 195, endDeg3060: 255, startDeg45: 202.5, endDeg45: 247.5 },
  { direction: '西',   centerDeg: 270, startDeg3060: 255, endDeg3060: 285, startDeg45: 247.5, endDeg45: 292.5 },
  { direction: '北西', centerDeg: 315, startDeg3060: 285, endDeg3060: 345, startDeg45: 292.5, endDeg45: 337.5 },
];

/**
 * 球面三角法（大圏航法）により、基準点 (lat, lng) から方位角 bearingDeg (度)、距離 distKm (km) 離れた地点の座標を算出
 */
function computeDestinationPoint(lat: number, lng: number, bearingDeg: number, distKm: number): [number, number] {
  const R = 6371.0; // 地球半径 (km)
  const d = distKm / R;
  const brng = (bearingDeg * Math.PI) / 180.0;
  const lat1 = (lat * Math.PI) / 180.0;
  const lon1 = (lng * Math.PI) / 180.0;

  const sinLat2 = Math.sin(lat1) * Math.cos(d) + Math.cos(lat1) * Math.sin(d) * Math.cos(brng);
  const lat2 = Math.asin(Math.max(-1, Math.min(1, sinLat2)));
  const y = Math.sin(brng) * Math.sin(d) * Math.cos(lat1);
  const x = Math.cos(d) - Math.sin(lat1) * Math.sin(lat2);
  const lon2 = lon1 + Math.atan2(y, x);

  return [(lat2 * 180.0) / Math.PI, (lon2 * 180.0) / Math.PI];
}

function shortStar(starName: string): string {
  return starName
    .replace('一白水星', '一白')
    .replace('二黒土星', '二黒')
    .replace('三碧木星', '三碧')
    .replace('四緑木星', '四緑')
    .replace('五黄土星', '五黄')
    .replace('六白金星', '六白')
    .replace('七赤金星', '七赤')
    .replace('八白土星', '八白')
    .replace('九紫火星', '九紫');
}

export function LuckyDirectionMap({
  origin,
  onOriginChange,
  selectedDate,
  boardSnapshot,
  useKigaku3060,
  onToggleKigaku3060,
  useMagneticNorth,
  onToggleMagneticNorth,
  shrines,
  destinationPoint,
  selectedDirection,
  onSelectDirection,
}: LuckyDirectionMapProps) {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<any>(null);
  const overlayGroupRef = useRef<any>(null);
  const tileLayerRef = useRef<any>(null);

  const [boardMode, setBoardMode] = useState<BoardMode>('combined');
  const [tileStyle, setTileStyle] = useState<TileStyle>('pale');
  const [showShrinePins, setShowShrinePins] = useState<boolean>(true);
  const [isLeafletReady, setIsLeafletReady] = useState<boolean>(false);

  const activeOrigin = origin || DEFAULT_ORIGIN;
  const localDeclinationWest = useMemo(
    () => calculateMagneticDeclinationWest(activeOrigin.lat, activeOrigin.lng),
    [activeOrigin.lat, activeOrigin.lng]
  );
  // 磁北は真北より西に localDeclinationWest 度傾いているため、地図上の境界線は -localDeclinationWest 度回転させる
  const declinationOffset = useMagneticNorth ? -localDeclinationWest : 0.0;

  // 現在選択されている盤モードに応じた8方位の評価データ
  const activeBoardEval: Record<DirectionName, SingleBoardDirectionEval> = useMemo(() => {
    if (boardMode === 'day') return boardSnapshot.dayBoard;
    if (boardMode === 'month') return boardSnapshot.monthBoard;
    return boardSnapshot.yearBoard;
  }, [boardMode, boardSnapshot]);

  // Leaflet CSS の注入とマップ初期化
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const cssId = 'leaflet-css-cdn';
    if (!document.getElementById(cssId)) {
      const link = document.createElement('link');
      link.id = cssId;
      link.rel = 'stylesheet';
      link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
      document.head.appendChild(link);
    }

    let isMounted = true;

    import('leaflet').then((L) => {
      if (!isMounted || !mapContainerRef.current) return;
      if (mapInstanceRef.current) {
        setIsLeafletReady(true);
        return;
      }

      const map = L.map(mapContainerRef.current, {
        center: [activeOrigin.lat, activeOrigin.lng],
        zoom: 11,
        zoomControl: true,
      });

      const tileLayer = L.tileLayer('https://cyberjapandata.gsi.go.jp/xyz/pale/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://maps.gsi.go.jp/development/ichiran.html">国土地理院</a>',
        maxZoom: 18,
      }).addTo(map);

      const overlayGroup = L.layerGroup().addTo(map);

      mapInstanceRef.current = map;
      tileLayerRef.current = tileLayer;
      overlayGroupRef.current = overlayGroup;
      setIsLeafletReady(true);
    });

    return () => {
      isMounted = false;
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 地図タイルスタイルの切替
  useEffect(() => {
    if (!isLeafletReady || !mapInstanceRef.current) return;
    import('leaflet').then((L) => {
      if (!mapInstanceRef.current) return;
      if (tileLayerRef.current) {
        mapInstanceRef.current.removeLayer(tileLayerRef.current);
      }
      let url = 'https://cyberjapandata.gsi.go.jp/xyz/pale/{z}/{x}/{y}.png';
      let attr = '&copy; 国土地理院（淡色地図）';
      if (tileStyle === 'std') {
        url = 'https://cyberjapandata.gsi.go.jp/xyz/std/{z}/{x}/{y}.png';
        attr = '&copy; 国土地理院（標準地図）';
      } else if (tileStyle === 'osm') {
        url = 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';
        attr = '&copy; OpenStreetMap contributors';
      }
      tileLayerRef.current = L.tileLayer(url, {
        attribution: attr,
        maxZoom: 18,
      }).addTo(mapInstanceRef.current);
    });
  }, [tileStyle, isLeafletReady]);

  // origin が外部（住所検索等）から変更されたらマップ中心を移動
  useEffect(() => {
    if (!isLeafletReady || !mapInstanceRef.current || !origin) return;
    mapInstanceRef.current.setView([origin.lat, origin.lng], mapInstanceRef.current.getZoom());
  }, [origin, isLeafletReady]);

  // 方位線・吉方位ポリゴン・距離リング・神社ピン・目的地ピンの描画
  useEffect(() => {
    if (!isLeafletReady || !mapInstanceRef.current || !overlayGroupRef.current) return;

    import('leaflet').then((L) => {
      const map = mapInstanceRef.current;
      const group = overlayGroupRef.current;
      if (!map || !group) return;

      group.clearLayers();

      const origLat = activeOrigin.lat;
      const origLng = activeOrigin.lng;
      const maxRadiusKm = 450; // 450km先まで方位線と扇形を描画

      // 1. 8方位の扇形ポリゴン＆境界線の描画
      for (const sec of SECTOR_DEFS) {
        const startBase = useKigaku3060 ? sec.startDeg3060 : sec.startDeg45;
        const endBase = useKigaku3060 ? sec.endDeg3060 : sec.endDeg45;
        const startDeg = startBase + declinationOffset;
        const endDeg = endBase + declinationOffset;
        const centerDeg = sec.centerDeg + declinationOffset;

        const evalItem = activeBoardEval[sec.direction];
        const isTripleGood =
          boardMode === 'combined' && boardSnapshot.tripleGoodDirections.includes(sec.direction);
        const isSelected = selectedDirection === sec.direction;

        let fillColor = '#94a3b8';
        let strokeColor = '#64748b';
        let fillOpacity = 0.08;
        let statusTag = '△普通';

        if (isTripleGood) {
          fillColor = '#f59e0b'; // ゴールド（三盤揃い吉方位）
          strokeColor = '#d97706';
          fillOpacity = 0.28;
          statusTag = '👑三盤吉方';
        } else if (evalItem?.isMaxGood) {
          fillColor = '#10b981'; // 最大吉方
          strokeColor = '#059669';
          fillOpacity = 0.25;
          statusTag = '🌟最大吉方';
        } else if (evalItem?.isGood) {
          fillColor = '#34d399'; // 吉方位
          strokeColor = '#10b981';
          fillOpacity = 0.20;
          statusTag = '◎吉方位';
        } else if (evalItem?.badReason) {
          fillColor = '#f43f5e'; // 凶方位
          strokeColor = '#e11d48';
          fillOpacity = 0.14;
          statusTag = `✕${evalItem.badReason.replace('（大凶）', '').replace('（凶）', '')}`;
        }

        if (isSelected) {
          fillOpacity = Math.min(0.4, fillOpacity + 0.12);
        }

        // 扇形の外周アーク座標列を生成
        const arcPoints: [number, number][] = [[origLat, origLng]];
        const steps = 16;
        for (let i = 0; i <= steps; i++) {
          const deg = startDeg + ((endDeg - startDeg) * i) / steps;
          // 途中の距離点も入れて大圏ラインを滑らかにする
          arcPoints.push(computeDestinationPoint(origLat, origLng, deg, maxRadiusKm));
        }
        arcPoints.push([origLat, origLng]);

        const polygon = L.polygon(arcPoints, {
          color: strokeColor,
          weight: isTripleGood || isSelected ? 2.5 : 1,
          fillColor,
          fillOpacity,
        }).addTo(group);

        polygon.on('click', () => {
          if (onSelectDirection) {
            onSelectDirection(sec.direction);
          }
        });

        // 方位境界線（自宅から外周へ伸びる直線・大圏線）
        const boundaryLinePoints: [number, number][] = [];
        for (const dist of [0, 5, 20, 60, 150, 300, maxRadiusKm]) {
          boundaryLinePoints.push(computeDestinationPoint(origLat, origLng, startDeg, dist));
        }
        L.polyline(boundaryLinePoints, {
          color: '#475569',
          weight: 1.8,
          dashArray: '6, 4',
          opacity: 0.75,
        }).addTo(group);

        // 方位ラベル（近距離 4km 地点と 中距離 22km 地点の2箇所に配置してズームしても見やすくする）
        for (const labelDistKm of [3.5, 22]) {
          const [lblLat, lblLng] = computeDestinationPoint(origLat, origLng, centerDeg, labelDistKm);
          const badgeBg = isTripleGood
            ? '#fef3c7'
            : evalItem?.isGood
            ? '#d1fae5'
            : '#ffe4e6';
          const badgeBorder = isTripleGood
            ? '#d97706'
            : evalItem?.isGood
            ? '#059669'
            : '#e11d48';
          const badgeText = isTripleGood
            ? '#78350f'
            : evalItem?.isGood
            ? '#065f46'
            : '#881337';

          const labelIcon = L.divIcon({
            className: 'kigaku-dir-label',
            html: `<div style="
              background:${badgeBg};
              border:2px solid ${badgeBorder};
              color:${badgeText};
              padding:2px 7px;
              border-radius:9999px;
              font-size:11px;
              font-weight:800;
              white-space:nowrap;
              box-shadow:0 2px 5px rgba(0,0,0,0.15);
              transform:translate(-50%, -50%);
              display:inline-block;
            ">【${sec.direction}】${evalItem ? shortStar(evalItem.starName) : ''} ${statusTag}</div>`,
            iconSize: [0, 0],
          });

          L.marker([lblLat, lblLng], { icon: labelIcon, interactive: false }).addTo(group);
        }
      }

      // 2. 距離の目安サークル（2km：ご近所カフェ・吉貯金圏 / 10km：日帰り・寄り道圏 / 40km：中距離祐気取り圏）
      const ringConfigs = [
        { radiusM: 2000, label: '2km圏（近場カフェ・吉貯金）', color: '#6366f1' },
        { radiusM: 10000, label: '10km圏（日盤・寄り道参拝）', color: '#059669' },
        { radiusM: 40000, label: '40km圏（日帰り吉方旅行）', color: '#d97706' },
      ];
      for (const ring of ringConfigs) {
        L.circle([origLat, origLng], {
          radius: ring.radiusM,
          color: ring.color,
          weight: 1.2,
          fill: false,
          dashArray: '4, 6',
          opacity: 0.6,
          interactive: false,
        }).addTo(group);
      }

      // 3. ご自宅（出発地）マーカー（ドラッグで位置微調整可能）
      const homeIcon = L.divIcon({
        className: 'kigaku-home-marker',
        html: `<div style="
          background:#18181b;
          color:#ffffff;
          border:3px solid #fbbf24;
          padding:4px 10px;
          border-radius:9999px;
          font-size:12px;
          font-weight:900;
          white-space:nowrap;
          box-shadow:0 4px 10px rgba(0,0,0,0.3);
          transform:translate(-50%, -50%);
          cursor:grab;
        ">🏠 出発地（ドラッグで移動可）</div>`,
        iconSize: [0, 0],
      });

      const homeMarker = L.marker([origLat, origLng], {
        icon: homeIcon,
        draggable: true,
        zIndexOffset: 1000,
      }).addTo(group);

      homeMarker.bindPopup(
        `<div style="font-size:12px;line-height:1.5;">
          <strong>🏠 基準点（出発地）</strong><br/>
          ${activeOrigin.displayName}<br/>
          <span style="color:#666;">ピンをドラッグすると自宅位置を微調整できます</span>
        </div>`
      );

      homeMarker.on('dragend', (ev: any) => {
        const pos = ev.target.getLatLng();
        if (pos) {
          onOriginChange({
            lat: pos.lat,
            lng: pos.lng,
            displayName: `カスタム地点（北緯${pos.lat.toFixed(4)}° 東経${pos.lng.toFixed(4)}°）`,
          });
        }
      });

      // 4. 神社仏閣ピンの描画
      if (showShrinePins && shrines.length > 0) {
        for (const shrine of shrines.slice(0, 45)) {
          const evalForShrine = activeBoardEval[shrine.direction];
          const isTriple = boardSnapshot.tripleGoodDirections.includes(shrine.direction);
          const isDayGood = boardSnapshot.dayBoard[shrine.direction]?.isGood;
          const isGoodOnActive = Boolean(evalForShrine?.isGood || isTriple);

          // 特定の方角が選択されている場合はその方角の神社を強調表示
          if (selectedDirection !== 'ALL' && shrine.direction !== selectedDirection) {
            continue;
          }

          const pinBg = isTriple
            ? '#d97706'
            : isGoodOnActive
            ? '#059669'
            : isDayGood
            ? '#4f46e5'
            : '#71717a';

          const pinBorder = isTriple ? '#fef08a' : '#ffffff';
          const badgeEmoji = shrine.kind === '神社' ? '⛩️' : '🛕';

          const shrineIcon = L.divIcon({
            className: 'kigaku-shrine-pin',
            html: `<div style="
              background:${pinBg};
              color:#ffffff;
              border:2px solid ${pinBorder};
              padding:2px 7px;
              border-radius:9999px;
              font-size:11px;
              font-weight:700;
              white-space:nowrap;
              box-shadow:0 2px 6px rgba(0,0,0,0.25);
              transform:translate(-50%, -50%);
            ">${badgeEmoji} ${shrine.name}</div>`,
            iconSize: [0, 0],
          });

          const marker = L.marker([shrine.lat, shrine.lng], {
            icon: shrineIcon,
            zIndexOffset: isTriple ? 600 : isGoodOnActive ? 400 : 100,
          }).addTo(group);

          marker.bindPopup(
            `<div style="font-size:12px;line-height:1.5;min-width:210px;">
              <div style="font-weight:800;font-size:13px;margin-bottom:4px;">
                ${badgeEmoji} ${shrine.name}（${shrine.prefecture}）
              </div>
              <div style="margin-bottom:4px;">
                <span style="background:${pinBg};color:#fff;padding:1px 6px;border-radius:6px;font-weight:700;font-size:11px;">
                  方角：${shrine.direction}（方位角 ${shrine.bearingDeg}° / ${shrine.distanceKm}km）
                </span>
              </div>
              <div style="color:#333;margin-bottom:6px;">
                <strong>ご利益：</strong>${shrine.benefit}
              </div>
              <a href="${shrine.googleMapsUrl}" target="_blank" rel="noopener noreferrer" style="
                display:inline-block;
                background:#059669;
                color:#ffffff;
                text-decoration:none;
                font-weight:700;
                padding:5px 10px;
                border-radius:8px;
                font-size:11px;
              ">Googleマップでルート案内を開く ↗</a>
            </div>`
          );
        }
      }

      // 5. 行きたい場所（目的地）が入力されている場合、目的地ピンとルート線を描画
      if (destinationPoint) {
        const destEval = boardSnapshot.dayBoard[destinationPoint.direction];
        const destColor = destEval?.isGood ? '#059669' : '#e11d48';

        L.polyline(
          [
            [origLat, origLng],
            [destinationPoint.lat, destinationPoint.lng],
          ],
          {
            color: destColor,
            weight: 3.5,
            dashArray: '8, 6',
          }
        ).addTo(group);

        const destIcon = L.divIcon({
          className: 'kigaku-dest-pin',
          html: `<div style="
            background:${destColor};
            color:#ffffff;
            border:3px solid #ffffff;
            padding:4px 10px;
            border-radius:9999px;
            font-size:12px;
            font-weight:900;
            white-space:nowrap;
            box-shadow:0 4px 10px rgba(0,0,0,0.3);
            transform:translate(-50%, -50%);
          ">🎯 目的地：${destinationPoint.name}（${destinationPoint.direction}）</div>`,
          iconSize: [0, 0],
        });

        L.marker([destinationPoint.lat, destinationPoint.lng], {
          icon: destIcon,
          zIndexOffset: 900,
        }).addTo(group);
      }
    });
  }, [
    isLeafletReady,
    activeOrigin,
    activeBoardEval,
    boardMode,
    boardSnapshot,
    useKigaku3060,
    declinationOffset,
    shrines,
    showShrinePins,
    destinationPoint,
    selectedDirection,
    onOriginChange,
    onSelectDirection,
  ]);

  // 地図の現在の中心点を自宅（出発地）に設定する
  const handleSetMapCenterAsOrigin = () => {
    if (!mapInstanceRef.current) return;
    const center = mapInstanceRef.current.getCenter();
    onOriginChange({
      lat: center.lat,
      lng: center.lng,
      displayName: `マップ中心地点（北緯${center.lat.toFixed(4)}° 東経${center.lng.toFixed(4)}°）`,
    });
  };

  // Googleマイマップ / Google Earth インポート用のKMLファイルを生成・ダウンロード
  const handleDownloadKmlForGoogleMaps = () => {
    const origLat = activeOrigin.lat;
    const origLng = activeOrigin.lng;
    const maxRadiusKm = 200;

    let placemarks = `
      <Placemark>
        <name>🏠 出発地（${activeOrigin.displayName}）</name>
        <Point><coordinates>${origLng},${origLat},0</coordinates></Point>
      </Placemark>
    `;

    for (const sec of SECTOR_DEFS) {
      const startBase = useKigaku3060 ? sec.startDeg3060 : sec.startDeg45;
      const endBase = useKigaku3060 ? sec.endDeg3060 : sec.endDeg45;
      const startDeg = startBase + declinationOffset;
      const endDeg = endBase + declinationOffset;
      const evalItem = activeBoardEval[sec.direction];
      const isGood = Boolean(evalItem?.isGood);

      const coords: string[] = [`${origLng},${origLat},0`];
      for (let i = 0; i <= 12; i++) {
        const deg = startDeg + ((endDeg - startDeg) * i) / 12;
        const [pLat, pLng] = computeDestinationPoint(origLat, origLng, deg, maxRadiusKm);
        coords.push(`${pLng},${pLat},0`);
      }
      coords.push(`${origLng},${origLat},0`);

      placemarks += `
        <Placemark>
          <name>【${sec.direction}】${evalItem?.starName || ''}（${isGood ? '◎吉方位' : '✕凶方位'}）</name>
          <Polygon>
            <outerBoundaryIs>
              <LinearRing>
                <coordinates>${coords.join(' ')}</coordinates>
              </LinearRing>
            </outerBoundaryIs>
          </Polygon>
        </Placemark>
      `;
    }

    const kml = `<?xml version="1.0" encoding="UTF-8"?>
<kml xmlns="http://www.opengis.net/kml/2.2">
  <Document>
    <name>吉方位マップ（${selectedDate}）</name>
    ${placemarks}
  </Document>
</kml>`;

    const blob = new Blob([kml], { type: 'application/vnd.google-earth.kml+xml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `kippo-map-${selectedDate}.kml`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const googleMapsCenterUrl = `https://www.google.com/maps/@${activeOrigin.lat},${activeOrigin.lng},12z`;

  return (
    <div className="space-y-3">
      {/* マップ上部コントロールバー */}
      <div className="bg-zinc-50 border border-zinc-200/90 rounded-2xl p-3 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          {/* どの盤の吉方位をマップに色分けするか */}
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-[11px] font-bold text-zinc-700 flex items-center gap-1 mr-1">
              <Compass className="w-3.5 h-3.5 text-emerald-600" />
              マップの色分け：
            </span>
            {[
              { id: 'combined', label: '👑 総合（三盤揃い＋年盤）' },
              { id: 'day', label: `☕ 当日の日盤（${selectedDate}・吉貯金/寄り道）` },
              { id: 'month', label: '② 今月の月盤（旅行）' },
              { id: 'year', label: '① 今年の年盤（引越し/遠方）' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setBoardMode(tab.id as BoardMode)}
                className={`px-2.5 py-1 rounded-xl text-xs font-bold transition-all ${
                  boardMode === tab.id
                    ? 'bg-emerald-600 text-white shadow-2xs'
                    : 'bg-white border border-zinc-200 text-zinc-700 hover:bg-emerald-50'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* 角度ルール＆磁北切替 */}
          <div className="flex items-center gap-1.5 flex-wrap">
            <button
              type="button"
              onClick={onToggleKigaku3060}
              className="px-2.5 py-1 rounded-xl text-[11px] font-bold bg-white border border-zinc-300 text-zinc-800 hover:bg-zinc-100"
            >
              角度：{useKigaku3060 ? '気学 30°/60°' : '均等 45°'}
            </button>
            <button
              type="button"
              onClick={onToggleMagneticNorth}
              className={`px-2.5 py-1 rounded-xl text-[11px] font-bold border transition-all ${
                useMagneticNorth
                  ? 'bg-amber-600 text-white border-amber-600 shadow-2xs'
                  : 'bg-white border-zinc-300 text-zinc-800 hover:bg-zinc-100'
              }`}
            >
              🧭 偏角（磁北）：{useMagneticNorth ? `考慮ON（西偏 ${localDeclinationWest}°）` : 'OFF（真北 0°）'}
            </button>
            <button
              type="button"
              onClick={() => setShowShrinePins(prev => !prev)}
              className={`px-2.5 py-1 rounded-xl text-[11px] font-bold border transition-all ${
                showShrinePins
                  ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                  : 'bg-white border-zinc-300 text-zinc-500'
              }`}
            >
              ⛩️ 神社ピン：{showShrinePins ? '表示中' : '非表示'}
            </button>
          </div>
        </div>

        {/* 地図スタイル切替 ＆ 中心点変更・Googleマップ連携 */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-zinc-200/70">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-[11px] font-bold text-zinc-600 flex items-center gap-1">
              <Layers className="w-3.5 h-3.5 text-zinc-500" /> 地図表示：
            </span>
            {[
              { id: 'pale', label: '淡色マップ（方位線が見やすい）' },
              { id: 'std', label: '国土地理院（詳細）' },
              { id: 'osm', label: 'ストリートマップ（OSM）' },
            ].map((st) => (
              <button
                key={st.id}
                type="button"
                onClick={() => setTileStyle(st.id as TileStyle)}
                className={`px-2 py-0.5 rounded-lg text-[11px] font-semibold ${
                  tileStyle === st.id
                    ? 'bg-zinc-800 text-white'
                    : 'bg-white border border-zinc-200 text-zinc-600 hover:bg-zinc-100'
                }`}
              >
                {st.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleSetMapCenterAsOrigin}
              className="h-7 px-2.5 text-[11px] font-bold border-emerald-300 text-emerald-900 bg-white hover:bg-emerald-50 rounded-lg"
            >
              <Crosshair className="w-3 h-3 mr-1 text-emerald-600" />
              今見ている地図の中心を出発地にする
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleDownloadKmlForGoogleMaps}
              className="h-7 px-2.5 text-[11px] font-bold border-zinc-300 text-zinc-700 bg-white hover:bg-zinc-100 rounded-lg"
            >
              <Download className="w-3 h-3 mr-1" />
              Googleマイマップ用(KML)出力
            </Button>
            <a
              href={googleMapsCenterUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 h-7 px-2.5 text-[11px] font-bold bg-white border border-zinc-300 text-zinc-700 hover:bg-zinc-100 rounded-lg"
            >
              Googleマップで開く <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>
      </div>

      {/* インタラクティブ方位線マップ本体 */}
      <div className="relative rounded-2xl overflow-hidden border-2 border-emerald-300/90 shadow-xs bg-zinc-100">
        <div
          ref={mapContainerRef}
          className="w-full h-[420px] sm:h-[500px] z-0"
        />

        {/* マップ左下の凡例オーバーレイ */}
        <div className="bg-white/95 backdrop-blur-xs border-t border-zinc-200 px-3.5 py-2 flex flex-wrap items-center justify-between gap-2 text-[11px]">
          <div className="flex items-center gap-2 flex-wrap font-bold">
            <span className="flex items-center gap-1 text-amber-900">
              <span className="w-3 h-3 rounded-xs bg-amber-400 border border-amber-600 inline-block" />
              👑 三盤揃い吉方位
            </span>
            <span className="flex items-center gap-1 text-emerald-900">
              <span className="w-3 h-3 rounded-xs bg-emerald-400 border border-emerald-600 inline-block" />
              ◎ 吉方位・最大吉方
            </span>
            <span className="flex items-center gap-1 text-rose-900">
              <span className="w-3 h-3 rounded-xs bg-rose-400 border border-rose-600 inline-block" />
              ✕ 凶方位（五黄殺・暗剣殺・破・本命殺）
            </span>
          </div>
          <span className="text-zinc-500 font-medium">
            💡 自宅ピン（🏠）はドラッグで移動可能・神社ピンをタップするとGoogleマップの経路案内が開きます
          </span>
        </div>
      </div>
    </div>
  );
}

