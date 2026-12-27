import {LocateFixed, Navigation, X} from 'lucide-react';
import {useId, useLayoutEffect, useRef, useState} from 'react';
import type {KeyboardEvent as ReactKeyboardEvent} from 'react';
import {galleryLabels} from '../../data/museum/museumMapLabels';
import {MUSEUM_HALLS, type MuseumPublicHallId as MuseumHallId} from '../../data/museumCatalog';
import type {MuseumPlannedHallId} from '../../data/museum/museumCanonicalProgram';
import {
  MUSEUM_VISITOR_MAP_CROSSCUT_INTERSECTIONS,
  MUSEUM_VISITOR_MAP_DOORWAYS,
  MUSEUM_VISITOR_MAP_EDGES,
  MUSEUM_VISITOR_MAP_ENTRANCE,
  MUSEUM_VISITOR_MAP_KIOSK_MARKER,
  MUSEUM_VISITOR_MAP_NODE_PROJECTIONS,
  MUSEUM_VISITOR_MAP_PROJECTION,
  MUSEUM_VISITOR_MAP_RESERVATIONS,
  projectMuseumVisitorMapHeading,
  projectMuseumVisitorMapPoint,
  type MuseumVisitorMapPoint,
} from '../../data/museum/museumVisitorMapProjection';
import type {MuseumPhysicalNodeId, MuseumPose} from '../../data/museum/museumWorldTypes';
import {MuseumModal} from './MuseumModal';

const projectionByProgramId = new Map(
  MUSEUM_VISITOR_MAP_PROJECTION.map((projection) => [projection.hall.id, projection]),
);

const projectionByPublicHallId = new Map(
  MUSEUM_VISITOR_MAP_PROJECTION.flatMap((projection) =>
    projection.hall.publicHallId
      ? [[projection.hall.publicHallId, projection] as const]
      : []),
);

const physicalNodeById = new Map(
  MUSEUM_VISITOR_MAP_NODE_PROJECTIONS.map((node) => [node.id, node]),
);

const galleriesByRoute = [...MUSEUM_VISITOR_MAP_PROJECTION]
  .sort((first, second) =>
    first.hall.visitSequence - second.hall.visitSequence);

const publicMapExtents = [
  ...MUSEUM_VISITOR_MAP_NODE_PROJECTIONS.flatMap(({cells}) =>
    cells.flatMap(({points}) => points)),
  ...MUSEUM_VISITOR_MAP_DOORWAYS.flatMap(({start, end}) => [start, end]),
  ...MUSEUM_VISITOR_MAP_RESERVATIONS.flatMap(({points}) => points),
  MUSEUM_VISITOR_MAP_KIOSK_MARKER.point,
];
const publicMapPadding = 8;
const PUBLIC_MAP_VIEWBOX = {
  minX: Math.min(...publicMapExtents.map(({x}) => x)) - publicMapPadding,
  minY: Math.min(...publicMapExtents.map(({y}) => y)) - publicMapPadding,
  width: Math.max(...publicMapExtents.map(({x}) => x))
    - Math.min(...publicMapExtents.map(({x}) => x))
    + publicMapPadding * 2,
  height: Math.max(...publicMapExtents.map(({y}) => y))
    - Math.min(...publicMapExtents.map(({y}) => y))
    + publicMapPadding * 2,
};

const svgPoints = (points: readonly MuseumVisitorMapPoint[]): string =>
  points.map(({x, y}) => `${x},${y}`).join(' ');

export function MuseumVisitorMap({
  currentHallId,
  initialGallery,
  currentNodeId,
  currentPose,
  returnFocus,
  onClose,
  onTravel,
  onEntrance,
}: {
  /** Only numbered galleries have a content hall id. */
  currentHallId?: MuseumHallId;
  initialGallery?: number;
  currentNodeId: MuseumPhysicalNodeId;
  currentPose: Pick<MuseumPose, 'x' | 'z' | 'yaw'>;
  returnFocus?: HTMLElement | null;
  onClose: () => void;
  onTravel: (hallId: MuseumHallId) => void;
  onEntrance: () => void;
}) {
  const titleId = useId();
  const descriptionId = useId();
  const mapTitleId = useId();
  const mapDescriptionId = useId();
  const routeSummaryId = useId();
  const currentPhysicalNode = physicalNodeById.get(currentNodeId)
    ?? (currentHallId
      ? physicalNodeById.get(projectionByPublicHallId.get(currentHallId)?.node.physicalNodeId ?? '')
      : undefined);
  const initialProgramHallId = galleriesByRoute.find(g => g.hall.publicGalleryNumber === initialGallery)?.hall.id
    ?? currentPhysicalNode?.programHallId
    ?? (currentHallId ? projectionByPublicHallId.get(currentHallId)?.hall.id : undefined)
    ?? MUSEUM_VISITOR_MAP_PROJECTION[0]?.hall.id;
  const [selectedProgramHallId, setSelectedProgramHallId] =
    useState<MuseumPlannedHallId | undefined>(initialProgramHallId);
  const selected = selectedProgramHallId
    ? projectionByProgramId.get(selectedProgramHallId)
    : MUSEUM_VISITOR_MAP_PROJECTION[0];
  const currentMarkerPoint = projectMuseumVisitorMapPoint(currentNodeId, currentPose)
    ?? currentPhysicalNode?.labelPoint;
  const currentMarkerHeading = projectMuseumVisitorMapHeading(currentNodeId, currentPose.yaw) ?? 0;
  const [zoom, setZoom] = useState(false);
  const viewport = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const plot = viewport.current;
    const hall = plot?.querySelector('[data-selected-hall="true"]');
    if (!plot || !hall || !zoom) return;
    const target = hall.getBoundingClientRect(), frame = plot.getBoundingClientRect();
    plot.scrollBy(target.left - frame.left + (target.width - frame.width) / 2,
      target.top - frame.top + (target.height - frame.height) / 2);
  }, [zoom, selectedProgramHallId]);

  if (!selected) return null;
  const highlights = MUSEUM_HALLS.find(h => h.id === selected.hall.publicHallId)?.exhibits.slice(0,5);

  const selectedNodeIsCurrent = selected.node.physicalNodeId === currentNodeId;
  const viewBox = PUBLIC_MAP_VIEWBOX;
  const entrance = MUSEUM_VISITOR_MAP_ENTRANCE;
  const crosscutPoints = [...MUSEUM_VISITOR_MAP_CROSSCUT_INTERSECTIONS]
    .sort((first, second) => second.point.y - first.point.y)
    .map(({point}) => point);
  const crosscutLabelPoint = crosscutPoints[Math.floor(crosscutPoints.length / 2)];
  const auditoriumDirections = currentPhysicalNode?.kind === 'auditorium'
    ? 'The southwest door of the Grand Auditorium leads back to the Grand Entrance.'
    : 'In the southeast corner of the Grand Entrance, use the large screen left of the Grand Auditorium doors.';
  const routeSummary = 'The numbered route connects all 26 galleries in order. The central crosscut links six points along the route, including the Core Questions Forum. Your marker shows your current position and facing direction.';

  const selectGallery = (programHallId: MuseumPlannedHallId) =>
    setSelectedProgramHallId(programHallId);

  return <MuseumModal
    panelClassName="museum-visitor-map-panel"
    labelledBy={titleId}
    describedBy={descriptionId}
    returnFocus={returnFocus}
    onClose={onClose}
  >
    <div className="museum-overlay-head museum-visitor-map-head">
      <div>
        <p className="eyebrow">VISITOR MAP · MAIN LEVEL</p>
        <h2 id={titleId}>Museum Map</h2>
        <p id={descriptionId} className="museum-visitor-map-lead">
          Follow the numbered route or use the central crosscut to explore freely.{' '}
          <span>{auditoriumDirections}</span>
        </p>
      </div>
      <button
        className="museum-icon-button"
        type="button"
        onClick={onClose}
        aria-label="Close Museum visitor map"
      ><X/></button>
    </div>
    <p id={routeSummaryId} className="sr-only">{routeSummary}</p>

    <div className="museum-visitor-map-layout">
      <section
        className="museum-visitor-map-plot"
        aria-label="Museum Map main-level visitor plan"
        aria-describedby={routeSummaryId}
      >
        <button className="museum-map-enlarge" type="button" aria-pressed={zoom}
          onClick={() => setZoom(!zoom)}>{zoom ? 'Fit map' : 'Enlarge map'}</button>
        <div ref={viewport} data-zoom={zoom} className="museum-visitor-map-scroll">
          <svg
            className="museum-visitor-map-plan"
            viewBox={`${viewBox.minX} ${viewBox.minY} ${viewBox.width} ${viewBox.height}`}
            preserveAspectRatio="xMidYMid meet"
            role="group"
            aria-labelledby={`${mapTitleId} ${mapDescriptionId}`}
          >
            <title id={mapTitleId}>Museum Map main-level plan</title>
            <desc id={mapDescriptionId}>{routeSummary}</desc>
            <g className="museum-visitor-map-reserves" aria-label="Closed reserves">
              {MUSEUM_VISITOR_MAP_RESERVATIONS.map((reservation) => <g key={reservation.id}>
                <polygon points={svgPoints(reservation.points)}/>
                <text
                  x={reservation.labelPoint.x}
                  y={reservation.labelPoint.y}
                  textAnchor="middle"
                >CLOSED RESERVE</text>
              </g>)}
            </g>
            <g className="museum-visitor-map-footprints">
              {MUSEUM_VISITOR_MAP_NODE_PROJECTIONS.map((node) => {
                const gallery = node.programHallId
                  ? projectionByProgramId.get(node.programHallId)
                  : undefined;
                const activate = gallery ? () => selectGallery(gallery.hall.id)
                  : node.kind === 'entrance' ? onEntrance : undefined;
                const selectedNode = gallery?.hall.id === selected.hall.id;
                const commonProps = activate ? {
                  role: 'button' as const,
                  tabIndex: 0,
                  'aria-label': gallery ? `Select Gallery ${String(gallery.hall.publicGalleryNumber).padStart(2, '0')}, ${gallery.hall.title}` : 'Return to Grand Entrance',
                  onClick: activate,
                  onKeyDown: (event: ReactKeyboardEvent<SVGGElement>) => {
                    if (event.key === 'Enter' || event.key === ' ') {
                      event.preventDefault();
                      activate();
                    }
                  },
                } : {'aria-hidden': true as const};
                return <g
                  key={node.id}
                  className="museum-visitor-map-physical-node"
                  data-kind={node.kind}
                  data-role={node.pilotRole}
                  data-gallery-state={node.galleryState}
                  data-current-node={node.id === currentNodeId ? 'true' : 'false'}
                  data-selected-hall={selectedNode ? 'true' : 'false'}
                  {...commonProps}
                >
                  {node.cells.map((cell) =>
                    <polygon key={cell.id} points={svgPoints(cell.points)}/>)}
                  <g className="museum-visitor-map-node-outline" aria-hidden="true">
                    {node.outline.map((segment, index) => <line
                      key={`${index}:${segment.start.x}:${segment.start.y}`}
                      x1={segment.start.x}
                      y1={segment.start.y}
                      x2={segment.end.x}
                      y2={segment.end.y}
                    />)}
                  </g>
                  {node.kind === 'entrance' && <title>Return to Grand Entrance</title>}
                  {node.kind === 'auditorium' && <title>{auditoriumDirections}</title>}
                  {gallery && <title>{node.label}</title>}
                </g>;
              })}
            </g>

            <g className="museum-visitor-map-walking-edges" aria-hidden="true">
              {MUSEUM_VISITOR_MAP_EDGES.map((edge) => <polyline
                key={edge.key}
                points={svgPoints(edge.points)}
                data-route={edge.routeRole}
              />)}
            </g>

            <g className="museum-visitor-map-crosscut-guide" aria-hidden="true">
              <polyline points={svgPoints(crosscutPoints)}/>
              {MUSEUM_VISITOR_MAP_CROSSCUT_INTERSECTIONS.map((intersection, index) =>
                <g key={intersection.id}>
                  <circle cx={intersection.point.x} cy={intersection.point.y} r="2.1"/>
                  <text x={intersection.point.x + 3.6} y={intersection.point.y - 2.4}>
                    {intersection.occupiedByHallId ? 'FORUM' : `X${index + 1}`}
                  </text>
                </g>)}
              {crosscutLabelPoint && <text
                className="museum-visitor-map-crosscut-label"
                x={crosscutLabelPoint.x + 7}
                y={crosscutLabelPoint.y}
                transform={`rotate(-90 ${crosscutLabelPoint.x + 7} ${crosscutLabelPoint.y})`}
                textAnchor="middle"
              >10 M NORTH–SOUTH CROSSCUT</text>}
            </g>

            <g className="museum-visitor-map-doorways" aria-hidden="true">
              {MUSEUM_VISITOR_MAP_DOORWAYS.map((doorway) => <line
                key={doorway.key}
                x1={doorway.start.x}
                y1={doorway.start.y}
                x2={doorway.end.x}
                y2={doorway.end.y}
                data-main-entrance={doorway.isMainEntrance ? 'true' : 'false'}
              />)}
            </g>

            <g className="museum-visitor-map-labels" aria-hidden="true">
              {MUSEUM_VISITOR_MAP_NODE_PROJECTIONS.map((node) => {
                const gallery = node.programHallId
                  ? projectionByProgramId.get(node.programHallId)
                  : undefined;
                if (gallery) {
                  const lines = galleryLabels[gallery.hall.publicGalleryNumber - 1];
                  return <text
                    key={node.id}
                    className="museum-visitor-map-label"
                    data-kind="hall"
                    data-gallery-state={gallery.hall.galleryState}
                    x={node.labelPoint.x}
                    y={node.labelPoint.y}
                    textAnchor="middle"
                  >
                    <tspan x={node.labelPoint.x} dy={lines.length > 1 ? '-.82em' : '-.25em'} fill="#f0c58b">
                      {String(gallery.hall.publicGalleryNumber).padStart(2, '0')}
                    </tspan>
                    {lines.map(line => <tspan key={line} x={node.labelPoint.x} dy="1.18em"
                      fontWeight="550" fontSize="3.05" letterSpacing="0">{line}</tspan>)}
                  </text>;
                }
                if (node.kind === 'auditorium') {
                  // Leave the heading arrow and its caption clear on both sides of the door.
                  const {x, y} = node.labelPoint;
                  const nearLabel = currentMarkerPoint && Math.abs(currentMarkerPoint.y - y) < 9
                    && (currentNodeId === node.id || currentPhysicalNode?.kind === 'entrance');
                  const offset = nearLabel ? (currentMarkerPoint.y < y ? 8 : -9) : 0;
                  return <text
                    key={node.id}
                    className="museum-visitor-map-label"
                    data-kind={node.kind}
                    x={x}
                    y={y + offset}
                    dominantBaseline="central"
                    textAnchor="middle"
                  >{node.label}</text>;
                }
                if (
                  node.kind !== 'entrance'
                  && node.pilotRole !== 'final-return-threshold'
                  && node.pilotRole !== 'turn-court'
                ) return null;
                if (node.kind === 'entrance') {
                  return <text
                    key={node.id}
                    className="museum-visitor-map-label"
                    data-kind={node.kind}
                    x={node.labelPoint.x}
                    y={node.labelPoint.y - 17}
                    textAnchor="middle"
                  >
                    <tspan x={node.labelPoint.x}>GRAND ENTRANCE</tspan>
                    <tspan x={node.labelPoint.x} dy="1.15em">& ORIENTATION</tspan>
                  </text>;
                }
                return <text
                  key={node.id}
                  className="museum-visitor-map-label"
                  data-kind={node.kind}
                  x={node.labelPoint.x}
                  y={node.labelPoint.y}
                  textAnchor="middle"
                >
                  {node.pilotRole === 'turn-court'
                    ? 'TURN'
                    : 'FINAL RETURN / EXIT'}
                </text>;
              })}
            </g>

            <g className="museum-visitor-map-main-entrance" aria-hidden="true" onClick={onEntrance}>
              <line
                x1={entrance.position.x}
                y1={entrance.position.y}
                x2={entrance.inwardPoint.x}
                y2={entrance.inwardPoint.y}
              />
              <circle cx={entrance.position.x} cy={entrance.position.y} r="1.8"/>
              <text
                x={entrance.position.x + 3}
                y={entrance.position.y - 3}
                textAnchor="start"
              >MAIN ENTRANCE</text>
            </g>

            <g
              className="museum-visitor-map-kiosk-marker"
              aria-hidden="true"
              transform={`translate(${MUSEUM_VISITOR_MAP_KIOSK_MARKER.point.x} ${MUSEUM_VISITOR_MAP_KIOSK_MARKER.point.y})`}
            >
              <rect x="-1.5" y="-1.5" width="3" height="3" transform="rotate(45)"/>
            </g>

            {currentMarkerPoint && <g
              className="museum-visitor-map-you-are-here"
              aria-hidden="true"
              transform={`translate(${currentMarkerPoint.x} ${currentMarkerPoint.y})`}
            >
              <circle r="4.2"/>
              <path
                d="M 0 -4.4 L 2.8 2.8 L 0 1.65 L -2.8 2.8 Z"
                transform={`rotate(${currentMarkerHeading})`}
              />
              <text x="5.5" y="-3.4">YOU ARE HERE</text>
            </g>}
          </svg>
        </div>

        <div className="museum-visitor-map-compass" aria-hidden="true"><span>N</span><i/></div>
        <div className="museum-visitor-map-legend" aria-label="Map legend">
          <span><i data-legend="gallery"/>Gallery</span>
          <span><i data-legend="through-route"/>Recommended route</span>
          <span><i data-legend="crosscut"/>Central crosscut</span>
          <span><i data-legend="turn-court"/>Turn court</span>
          <span><i data-legend="current"/>You are here</span>
          <span><i data-legend="reserve"/>Closed reserve</span>
        </div>
      </section>

      <aside className="museum-visitor-map-detail" aria-live="polite">
        <strong className="museum-visitor-map-current">
          <LocateFixed size={14}/>
          You are in {currentPhysicalNode?.kind === 'auditorium' ? 'the ' : ''}{currentPhysicalNode?.label ?? 'the Museum'}
        </strong>
        <div className="museum-visitor-map-selection">
          <p className="eyebrow">{selected.hall.galleryNumber}</p>
          {selectedNodeIsCurrent && <strong className="museum-visitor-map-selected-current">
            <LocateFixed size={13}/> Current location
          </strong>}
          <h3>{selected.hall.title}</h3>
          <div className="museum-map-highlights">{highlights?.map(e => e.displayName.split(':')[0]).join(' · ')}</div>
          <div className="museum-visitor-map-room-heading">
            <strong>{selected.hall.roomCount} named rooms</strong>
          </div>
          <ul
            className="museum-visitor-map-rooms"
            aria-label={`${selected.hall.title} room list`}
          >
            {selected.hall.rooms.map((room) => <li key={room.id}>
              <span>{room.title}</span>
            </li>)}
          </ul>
        </div>

        <div className="museum-visitor-map-action">
          <button className="btn museum-map-home" type="button" onClick={onEntrance}>Grand Entrance</button>
          {selected.hall.fastTravelEligible && selected.hall.publicHallId
            ? <button
              className="btn btn-primary museum-visitor-map-travel"
              type="button"
              onClick={() => onTravel(selected.hall.publicHallId!)}
            >
              <Navigation size={16}/>Fast travel to {selected.hall.galleryNumber}
            </button>
            : null}
        </div>

        <div className="museum-visitor-map-destination-row">
          <p className="museum-visitor-map-destination-heading">Gallery route</p>
          <span>01–26</span>
        </div>
        <div className="museum-visitor-map-destinations" aria-label="Select any gallery">
          {galleriesByRoute.map(({hall, node}) => {
            const current = node.physicalNodeId === currentNodeId;
            const isSelected = hall.id === selected.hall.id;
            return <button
              key={hall.id}
              type="button"
              className="museum-visitor-map-destination"
              data-state={hall.galleryState}
              data-current={current ? 'true' : 'false'}
              data-selected={isSelected ? 'true' : 'false'}
              aria-current={current ? 'location' : undefined}
              aria-pressed={isSelected}
              onClick={() => selectGallery(hall.id)}
            >
              <span>{String(hall.publicGalleryNumber).padStart(2, '0')}</span>
              <b>{hall.title}</b>
            </button>;
          })}
        </div>
      </aside>
    </div>
  </MuseumModal>;
}
