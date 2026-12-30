import React, { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, G, Line, Path, Polygon, Polyline, Text as SvgText } from 'react-native-svg';

import { CITIES, MAIN_AXES } from '@/constants/cameroon';
import { colors } from '@/constants/tokens';
import type { LatLng, RoadEvent, RouteDefinition, VehiclePosition } from '@/types/navigation';

interface Props {
  width: number;
  height: number;
  route?: RouteDefinition | null;
  position?: VehiclePosition | null;
  showMainAxes?: boolean;
  showCities?: boolean;
  follow?: boolean;
}

interface Bounds {
  minLat: number;
  maxLat: number;
  minLon: number;
  maxLon: number;
}

const CAMEROON_BOUNDS: Bounds = { minLat: 1.6, maxLat: 13.2, minLon: 8.4, maxLon: 16.4 };

function project(point: LatLng, bounds: Bounds, width: number, height: number, padding: number) {
  const lonSpan = Math.max(0.001, bounds.maxLon - bounds.minLon);
  const latSpan = Math.max(0.001, bounds.maxLat - bounds.minLat);
  const innerW = width - padding * 2;
  const innerH = height - padding * 2;
  const x = padding + ((point.longitude - bounds.minLon) / lonSpan) * innerW;
  const y = padding + ((bounds.maxLat - point.latitude) / latSpan) * innerH;
  return { x, y };
}

function expandBounds(bounds: Bounds, factor: number): Bounds {
  const latSpan = bounds.maxLat - bounds.minLat;
  const lonSpan = bounds.maxLon - bounds.minLon;
  return {
    minLat: bounds.minLat - latSpan * factor,
    maxLat: bounds.maxLat + latSpan * factor,
    minLon: bounds.minLon - lonSpan * factor,
    maxLon: bounds.maxLon + lonSpan * factor,
  };
}

function boundsForRoute(route: RouteDefinition): Bounds {
  const lats = route.points.map((p) => p.latitude);
  const lons = route.points.map((p) => p.longitude);
  return expandBounds(
    {
      minLat: Math.min(...lats),
      maxLat: Math.max(...lats),
      minLon: Math.min(...lons),
      maxLon: Math.max(...lons),
    },
    0.18,
  );
}

function routeToPolyline(route: RouteDefinition): LatLng[] {
  return route.points.map((p) => ({ latitude: p.latitude, longitude: p.longitude }));
}

function eventColor(type: RoadEvent['type']): string {
  switch (type) {
    case 'peage':
      return '#F5C518';
    case 'travaux':
      return '#FF8A00';
    case 'danger':
    case 'accident':
      return '#E74C3C';
    case 'controle':
      return '#3D8BFD';
    case 'zone_ecole':
      return '#2FB36B';
    default:
      return colors.orange;
  }
}

export function CameroonMap({
  width,
  height,
  route,
  position,
  showMainAxes = true,
  showCities = true,
  follow = false,
}: Props) {
  const bounds = useMemo(() => {
    if (route) return boundsForRoute(route);
    if (follow && position) {
      return {
        minLat: position.latitude - 0.35,
        maxLat: position.latitude + 0.35,
        minLon: position.longitude - 0.35,
        maxLon: position.longitude + 0.35,
      };
    }
    return CAMEROON_BOUNDS;
  }, [route, position, follow]);

  const padding = 14;
  const p = (pt: LatLng) => project(pt, bounds, width, height, padding);

  const routePoints = route ? routeToPolyline(route).map((pt) => p(pt)) : [];
  const routePath = routePoints.map((pt, i) => `${i === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`).join(' ');

  const positionPoint = position ? p(position) : null;
  const heading = position?.heading ?? 0;

  return (
    <View style={[styles.container, { width, height }]}> 
      <Svg width={width} height={height}>
        {/* Fond carte */}
        <Path
          d={`M0 0 H ${width} V ${height} H 0 Z`}
          fill="#101214"
        />
        {/* Grille légère */}
        {[0.2, 0.4, 0.6, 0.8].map((r) => (
          <React.Fragment key={`g-${r}`}>
            <Line x1={padding} y1={padding + (height - padding * 2) * r} x2={width - padding} y2={padding + (height - padding * 2) * r} stroke="#1E2228" strokeWidth={1} />
            <Line x1={padding + (width - padding * 2) * r} y1={padding} x2={padding + (width - padding * 2) * r} y2={height - padding} stroke="#1E2228" strokeWidth={1} />
          </React.Fragment>
        ))}

        {/* Axes principaux */}
        {showMainAxes &&
          MAIN_AXES.map((axis) => {
            const pts = axis.points.map((pt) => p(pt)).map((pt) => `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`).join(' ');
            const active = route && axis.id.includes(route.id.split('-')[0]) ? false : false;
            return (
              <Polyline
                key={axis.id}
                points={pts}
                fill="none"
                stroke={active ? colors.orange : '#3A3F47'}
                strokeWidth={route ? 2 : 2.5}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            );
          })}

        {/* Itinéraire actif */}
        {routePoints.length > 1 ? (
          <>
            <Path d={routePath} fill="none" stroke="#7A3D00" strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
            <Path d={routePath} fill="none" stroke={colors.orange} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
          </>
        ) : null}

        {/* Points départ/arrivée */}
        {route ? (
          <>
            {(() => {
              const start = p(route.points[0]);
              const end = p(route.points[route.points.length - 1]);
              return (
                <>
                  <Circle cx={start.x} cy={start.y} r={5} fill="#2FB36B" stroke="#0E0E0E" strokeWidth={2} />
                  <Circle cx={end.x} cy={end.y} r={5} fill={colors.orange} stroke="#0E0E0E" strokeWidth={2} />
                </>
              );
            })()}
          </>
        ) : null}

        {/* Événements routiers */}
        {route?.events.map((ev) => {
          const pt = p(ev.coordinate);
          return (
            <G key={ev.id}>
              <Circle cx={pt.x} cy={pt.y} r={7} fill={eventColor(ev.type)} opacity={0.18} />
              <Circle cx={pt.x} cy={pt.y} r={3.5} fill={eventColor(ev.type)} stroke="#101214" strokeWidth={1} />
            </G>
          );
        })}

        {/* Villes */}
        {showCities &&
          CITIES.map((city) => {
            const pt = p(city);
            // hide labels that clutter when zoomed to a route
            if (route) {
              const onRoute = route.from === city.name || route.to === city.name;
              if (!onRoute) {
                return <Circle key={city.name} cx={pt.x} cy={pt.y} r={2} fill="#8A8A8A" />;
              }
            }
            return (
              <G key={city.name}>
                <Circle cx={pt.x} cy={pt.y} r={route ? 2.5 : 3} fill={route ? '#FFFFFF' : '#D6D6D6'} />
                <SvgText
                  x={pt.x + 5}
                  y={pt.y - 5}
                  fill="#CFCFCF"
                  fontSize={route ? 8 : 7}
                  fontWeight="600"
                >
                  {city.name}
                </SvgText>
              </G>
            );
          })}

        {/* Position véhicule */}
        {positionPoint ? (
          <G transform={`translate(${positionPoint.x}, ${positionPoint.y}) rotate(${heading})`}>
            <Circle cx={0} cy={0} r={11} fill={colors.orange} opacity={0.18} />
            <Circle cx={0} cy={0} r={5.5} fill="#0E0E0E" stroke={colors.orange} strokeWidth={2} />
            <Polygon points="0,-10 4,-2 0,-4 -4,-2" fill={colors.orange} />
          </G>
        ) : null}
      </Svg>

      {/* Légende / source */}
      <View style={styles.legend} pointerEvents="none">
        <Text style={styles.legendTitle}>Carte du Cameroun</Text>
        <Text style={styles.legendSub}>
          {route ? route.name : 'Grands axes prioritaires · OpenStreetMap (évolutif)'}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#101214',
    borderRadius: 18,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#23262B',
  },
  legend: {
    position: 'absolute',
    left: 10,
    top: 10,
    backgroundColor: 'rgba(0,0,0,0.45)',
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: 10,
  },
  legendTitle: {
    color: '#FFFFFF',
    fontFamily: 'Outfit_700Bold',
    fontSize: 10,
    lineHeight: 13,
  },
  legendSub: {
    color: '#B9B9B9',
    fontFamily: 'Outfit_400Regular',
    fontSize: 8,
    lineHeight: 11,
    marginTop: 1,
  },
});
