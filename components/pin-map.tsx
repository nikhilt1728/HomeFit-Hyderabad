'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import { MapPin } from 'lucide-react';

const TILE_SIZE = 256;
const ZOOM = 15;
const MAP_HEIGHT = 280;

function project(latitude: number, longitude: number) {
  const scale = TILE_SIZE * 2 ** ZOOM;
  const sine = Math.sin((latitude * Math.PI) / 180);
  return {
    x: ((longitude + 180) / 360) * scale,
    y:
      (0.5 -
        Math.log((1 + Math.min(0.9999, sine)) / (1 - Math.min(0.9999, sine))) /
          (4 * Math.PI)) *
      scale,
  };
}

function unproject(x: number, y: number) {
  const scale = TILE_SIZE * 2 ** ZOOM;
  const longitude = (x / scale) * 360 - 180;
  const value = Math.PI - (2 * Math.PI * y) / scale;
  const latitude = (180 / Math.PI) * Math.atan(Math.sinh(value));
  return { latitude, longitude };
}

export function PinMap({
  centerLatitude,
  centerLongitude,
  latitude,
  longitude,
  onChange,
}: {
  centerLatitude: number;
  centerLongitude: number;
  latitude: number;
  longitude: number;
  onChange?: (latitude: number, longitude: number) => void;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(640);
  useEffect(() => {
    const node = containerRef.current;
    if (!node) return;
    const observer = new ResizeObserver(([entry]) => {
      if (entry) setWidth(Math.max(280, entry.contentRect.width));
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const center = useMemo(
    () => project(centerLatitude, centerLongitude),
    [centerLatitude, centerLongitude],
  );
  const marker = project(latitude, longitude);
  const leftWorld = center.x - width / 2;
  const topWorld = center.y - MAP_HEIGHT / 2;
  const tiles = [];
  const firstX = Math.floor(leftWorld / TILE_SIZE);
  const lastX = Math.floor((leftWorld + width) / TILE_SIZE);
  const firstY = Math.floor(topWorld / TILE_SIZE);
  const lastY = Math.floor((topWorld + MAP_HEIGHT) / TILE_SIZE);
  const tileCount = 2 ** ZOOM;
  for (let tileY = firstY; tileY <= lastY; tileY += 1) {
    for (let tileX = firstX; tileX <= lastX; tileX += 1) {
      const normalizedX = ((tileX % tileCount) + tileCount) % tileCount;
      tiles.push({
        key: `${tileX}-${tileY}`,
        src: `https://tile.openstreetmap.org/${ZOOM}/${normalizedX}/${tileY}.png`,
        left: tileX * TILE_SIZE - leftWorld,
        top: tileY * TILE_SIZE - topWorld,
      });
    }
  }

  return (
    <div
      ref={containerRef}
      className={`pin-map${onChange ? ' interactive' : ''}`}
    >
      {tiles.map((tile) => (
        <Image
          key={tile.key}
          src={tile.src}
          alt=""
          width={TILE_SIZE}
          height={TILE_SIZE}
          unoptimized
          draggable={false}
          loading="lazy"
          style={{ left: tile.left, top: tile.top }}
        />
      ))}
      {onChange && (
        <button
          type="button"
          className="map-click-target"
          aria-label="Adjust the property pin. Click the map or use the arrow keys."
          onClick={(event) => {
            const bounds = event.currentTarget.getBoundingClientRect();
            const point = unproject(
              leftWorld + event.clientX - bounds.left,
              topWorld + event.clientY - bounds.top,
            );
            onChange(point.latitude, point.longitude);
          }}
          onKeyDown={(event) => {
            const movement = 0.0007;
            if (
              !['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(
                event.key,
              )
            )
              return;
            event.preventDefault();
            onChange(
              latitude +
                (event.key === 'ArrowUp'
                  ? movement
                  : event.key === 'ArrowDown'
                    ? -movement
                    : 0),
              longitude +
                (event.key === 'ArrowRight'
                  ? movement
                  : event.key === 'ArrowLeft'
                    ? -movement
                    : 0),
            );
          }}
        />
      )}
      <span
        className="map-property-pin"
        style={{
          left: marker.x - leftWorld,
          top: marker.y - topWorld,
        }}
      >
        <MapPin />
      </span>
      {onChange && (
        <span className="map-help">Click the map to move the pin</span>
      )}
      <a
        className="map-attribution"
        href="https://www.openstreetmap.org/copyright"
        target="_blank"
        rel="noreferrer"
        onClick={(event) => event.stopPropagation()}
      >
        © OpenStreetMap contributors
      </a>
    </div>
  );
}
