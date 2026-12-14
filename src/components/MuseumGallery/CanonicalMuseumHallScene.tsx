import type {MuseumHallContentProps} from './museumWorldRegistry';
import {isMuseumCoherentPilotEnabled} from '../../data/museum/museumCoherentPilot';
import {
  MuseumInstallationVisibilityProvider,
  useMuseumHallRetainsFullContent,
} from './MuseumContentRetention';
import {resolveMuseumHallStructureMountPolicy} from '../../data/museum/museumStructuralResidency';
import {AnalyticSupplementalExhibits} from './AnalyticSupplementalExhibits';
import {BuddhistSupplementalExhibits} from './BuddhistSupplementalExhibits';
import {ClassicalChineseSupplementalExhibits} from './ClassicalChineseSupplementalExhibits';
import {CanonicalMuseumExhibits} from './CanonicalMuseumExhibits';
import {
  ContemporaryHallExhibitLighting,
  ContemporaryHallLighting,
} from './ContemporaryHallLighting';
import {JusticeSupplementalExhibits} from './JusticeSupplementalExhibits';
import {ClassicalSouthAsianSupplementalExhibits} from './ClassicalSouthAsianSupplementalExhibits';
import {CoreQuestionsForumSupplementalExhibits} from './CoreQuestionsForumSupplementalExhibits';
import {EastAsianSupplementalExhibits} from './EastAsianSupplementalExhibits';
import {IslamicSupplementalExhibits} from './IslamicSupplementalExhibits';
import {JewishSupplementalExhibits} from './JewishSupplementalExhibits';
import {Gallery01SupplementalExhibits} from './Gallery01SupplementalExhibits';
import {MuseumHallSpatialRoot} from './MuseumHallSpatialRoot';
import {MuseumResidentHallStructure} from './MuseumHallStructureLayers';
import {PhenomenologySupplementalExhibits} from './PhenomenologySupplementalExhibits';
import {RenaissanceSupplementalExhibits} from './RenaissanceSupplementalExhibits';
import {
  CritiquePowerDeconstructionSupplementalExhibits,
  ColonialismRaceLiberationSupplementalExhibits,
  EmpiricismSupplementalExhibits,
  EnlightenmentSupplementalExhibits,
  FaithPessimismValueSupplementalExhibits,
  FeministPhilosophiesSupplementalExhibits,
  GermanIdealismSupplementalExhibits,
  HellenisticRomanSupplementalExhibits,
  LateAntiquitySupplementalExhibits,
  LatinScholasticSupplementalExhibits,
  MoralLifePracticalReasonSupplementalExhibits,
  PragmatismSupplementalExhibits,
  RationalismSupplementalExhibits,
  UtilityLibertyCapitalSupplementalExhibits,
} from './SuccessorGallerySupplementalExhibits';

/** Shared lazy subtree for every canonical hall; the definition supplies all differences. */
export function CanonicalMuseumHallContent({
  definition,
  detail,
  active,
  entryEntranceId,
  nearby,
  nearbySupplemental,
  onSelectExhibit,
  onSelectSupplementalExhibit,
  onSceneGesture,
}: MuseumHallContentProps) {
  const retainFull = useMuseumHallRetainsFullContent();
  const contentActive = active || retainFull;
  const coherentProof = isMuseumCoherentPilotEnabled();
  const entryIds = detail?.primary ?? definition.prefetch.entryExhibitIdsByEntrance[entryEntranceId ?? ''] ?? [];
  const entryAssets = detail?.media ?? definition.prefetch.entrySceneAssetIdsByEntrance?.[entryEntranceId ?? ''] ?? [];
  const entryAssetIds = new Set(entryAssets);
  const structurePolicy = resolveMuseumHallStructureMountPolicy(definition.id);
  return <MuseumInstallationVisibilityProvider
    definition={definition}
    entryEntranceId={entryEntranceId}
    enabled={coherentProof}
    active={active || (retainFull && Boolean(entryEntranceId))}
    entryExhibitIds={entryIds}
    entryAssetIds={entryAssets}
  ><MuseumHallSpatialRoot definition={definition}>
    {active && (structurePolicy.permanentStructure
      ? <ContemporaryHallExhibitLighting lighting={definition.layout.lighting}/>
      : <ContemporaryHallLighting lighting={definition.layout.lighting}/>)}
    <group visible={!retainFull || active || Boolean(entryEntranceId)}>
      <MuseumResidentHallStructure
        definition={definition}
        onSceneGesture={onSceneGesture}
      />
    </group>
    <CanonicalMuseumExhibits
      definition={definition}
      includeStructure={structurePolicy.residentContentOwnsStructure}
      visibleExhibitIds={contentActive ? undefined : entryIds}
      nearbyId={nearby?.hallId === definition.id ? nearby.exhibitId : undefined}
      onSelectExhibit={(exhibitId) => onSelectExhibit({hallId: definition.id, exhibitId})}
    />
    {definition.id === 'mediterranean-beginnings-classical'
      && (contentActive || (coherentProof ? entryAssetIds.size > 0 : entryEntranceId === 'S0'))
      && definition.layout.supplementalExhibits
      && <Gallery01SupplementalExhibits
        layouts={coherentProof && !contentActive
          ? definition.layout.supplementalExhibits.filter(({assetId}) => entryAssetIds.has(assetId))
          : definition.layout.supplementalExhibits}
        nearbyId={nearbySupplemental?.hallId === definition.id ? nearbySupplemental.supplementalExhibitId : undefined}
        onSelect={(supplementalExhibitId) => onSelectSupplementalExhibit({hallId: definition.id, supplementalExhibitId})}
      />}
    {definition.id === 'core-questions-forum'
      && definition.layout.supplementalExhibits
      && <CoreQuestionsForumSupplementalExhibits
        layouts={contentActive
          ? definition.layout.supplementalExhibits
          : definition.layout.supplementalExhibits.filter(({assetId}) => entryAssetIds.has(assetId))}
        nearbyId={nearbySupplemental?.hallId === definition.id ? nearbySupplemental.supplementalExhibitId : undefined}
        onSelect={(supplementalExhibitId) => onSelectSupplementalExhibit({hallId: definition.id, supplementalExhibitId})}
      />}
    {definition.id === 'renaissance-humanism-new-method'
      && definition.layout.supplementalExhibits
      && <RenaissanceSupplementalExhibits
        layouts={contentActive
          ? definition.layout.supplementalExhibits
          : definition.layout.supplementalExhibits.filter(({assetId}) => entryAssetIds.has(assetId))}
        nearbyId={nearbySupplemental?.hallId === definition.id ? nearbySupplemental.supplementalExhibitId : undefined}
        onSelect={(supplementalExhibitId) => onSelectSupplementalExhibit({hallId: definition.id, supplementalExhibitId})}
      />}
    {definition.id === 'phenomenology-existence-embodiment'
      && definition.layout.supplementalExhibits
      && <PhenomenologySupplementalExhibits
        layouts={contentActive
          ? definition.layout.supplementalExhibits
          : definition.layout.supplementalExhibits.filter(({assetId}) => entryAssetIds.has(assetId))}
        nearbyId={nearbySupplemental?.hallId === definition.id ? nearbySupplemental.supplementalExhibitId : undefined}
        onSelect={(supplementalExhibitId) => onSelectSupplementalExhibit({hallId: definition.id, supplementalExhibitId})}
      />}
    {definition.id === 'analytic-traditions'
      && definition.layout.supplementalExhibits
      && <AnalyticSupplementalExhibits
        layouts={contentActive
          ? definition.layout.supplementalExhibits
          : definition.layout.supplementalExhibits.filter(({assetId}) => entryAssetIds.has(assetId))}
        nearbyId={nearbySupplemental?.hallId === definition.id ? nearbySupplemental.supplementalExhibitId : undefined}
        onSelect={(supplementalExhibitId) => onSelectSupplementalExhibit({hallId: definition.id, supplementalExhibitId})}
      />}
    {definition.id === 'justice-democratic-reason'
      && definition.layout.supplementalExhibits
      && <JusticeSupplementalExhibits
        layouts={contentActive
          ? definition.layout.supplementalExhibits
          : definition.layout.supplementalExhibits.filter(({assetId}) => entryAssetIds.has(assetId))}
        nearbyId={nearbySupplemental?.hallId === definition.id ? nearbySupplemental.supplementalExhibitId : undefined}
        onSelect={(supplementalExhibitId) => onSelectSupplementalExhibit({hallId: definition.id, supplementalExhibitId})}
      />}
    {definition.id === 'classical-south-asian-worlds'
      && definition.layout.supplementalExhibits
      && <ClassicalSouthAsianSupplementalExhibits
        layouts={contentActive
          ? definition.layout.supplementalExhibits
          : definition.layout.supplementalExhibits.filter(({assetId}) => entryAssetIds.has(assetId))}
        nearbyId={nearbySupplemental?.hallId === definition.id ? nearbySupplemental.supplementalExhibitId : undefined}
        onSelect={(supplementalExhibitId) => onSelectSupplementalExhibit({hallId: definition.id, supplementalExhibitId})}
      />}
    {definition.id === 'buddhist-philosophies'
      && definition.layout.supplementalExhibits
      && <BuddhistSupplementalExhibits
        layouts={contentActive
          ? definition.layout.supplementalExhibits
          : definition.layout.supplementalExhibits.filter(({assetId}) => entryAssetIds.has(assetId))}
        nearbyId={nearbySupplemental?.hallId === definition.id ? nearbySupplemental.supplementalExhibitId : undefined}
        onSelect={(supplementalExhibitId) => onSelectSupplementalExhibit({hallId: definition.id, supplementalExhibitId})}
      />}
    {definition.id === 'classical-chinese-traditions'
      && definition.layout.supplementalExhibits
      && <ClassicalChineseSupplementalExhibits
        layouts={contentActive
          ? definition.layout.supplementalExhibits
          : definition.layout.supplementalExhibits.filter(({assetId}) => entryAssetIds.has(assetId))}
        nearbyId={nearbySupplemental?.hallId === definition.id ? nearbySupplemental.supplementalExhibitId : undefined}
        onSelect={(supplementalExhibitId) => onSelectSupplementalExhibit({hallId: definition.id, supplementalExhibitId})}
      />}
    {definition.id === 'islamic-philosophical-worlds'
      && definition.layout.supplementalExhibits
      && <IslamicSupplementalExhibits
        layouts={contentActive
          ? definition.layout.supplementalExhibits
          : definition.layout.supplementalExhibits.filter(({assetId}) => entryAssetIds.has(assetId))}
        nearbyId={nearbySupplemental?.hallId === definition.id ? nearbySupplemental.supplementalExhibitId : undefined}
        onSelect={(supplementalExhibitId) => onSelectSupplementalExhibit({hallId: definition.id, supplementalExhibitId})}
      />}
    {definition.id === 'east-asian-continuities'
      && definition.layout.supplementalExhibits
      && <EastAsianSupplementalExhibits
        layouts={contentActive
          ? definition.layout.supplementalExhibits
          : definition.layout.supplementalExhibits.filter(({assetId}) => entryAssetIds.has(assetId))}
        nearbyId={nearbySupplemental?.hallId === definition.id ? nearbySupplemental.supplementalExhibitId : undefined}
        onSelect={(supplementalExhibitId) => onSelectSupplementalExhibit({hallId: definition.id, supplementalExhibitId})}
      />}
    {definition.id === 'jewish-philosophy'
      && definition.layout.supplementalExhibits
      && <JewishSupplementalExhibits
        layouts={contentActive
          ? definition.layout.supplementalExhibits
          : definition.layout.supplementalExhibits.filter(({assetId}) => entryAssetIds.has(assetId))}
        nearbyId={nearbySupplemental?.hallId === definition.id ? nearbySupplemental.supplementalExhibitId : undefined}
        onSelect={(supplementalExhibitId) => onSelectSupplementalExhibit({hallId: definition.id, supplementalExhibitId})}
      />}
    {definition.id === 'hellenistic-roman-ways'
      && definition.layout.supplementalExhibits
      && <HellenisticRomanSupplementalExhibits
        layouts={contentActive
          ? definition.layout.supplementalExhibits
          : definition.layout.supplementalExhibits.filter(({assetId}) => entryAssetIds.has(assetId))}
        nearbyId={nearbySupplemental?.hallId === definition.id ? nearbySupplemental.supplementalExhibitId : undefined}
        onSelect={(supplementalExhibitId) => onSelectSupplementalExhibit({hallId: definition.id, supplementalExhibitId})}
      />}
    {definition.id === 'late-antiquity-inheritance'
      && definition.layout.supplementalExhibits
      && <LateAntiquitySupplementalExhibits
        layouts={contentActive
          ? definition.layout.supplementalExhibits
          : definition.layout.supplementalExhibits.filter(({assetId}) => entryAssetIds.has(assetId))}
        nearbyId={nearbySupplemental?.hallId === definition.id ? nearbySupplemental.supplementalExhibitId : undefined}
        onSelect={(supplementalExhibitId) => onSelectSupplementalExhibit({hallId: definition.id, supplementalExhibitId})}
      />}
    {definition.id === 'latin-christian-scholastic'
      && definition.layout.supplementalExhibits
      && <LatinScholasticSupplementalExhibits
        layouts={contentActive
          ? definition.layout.supplementalExhibits
          : definition.layout.supplementalExhibits.filter(({assetId}) => entryAssetIds.has(assetId))}
        nearbyId={nearbySupplemental?.hallId === definition.id ? nearbySupplemental.supplementalExhibitId : undefined}
        onSelect={(supplementalExhibitId) => onSelectSupplementalExhibit({hallId: definition.id, supplementalExhibitId})}
      />}
    {definition.id === 'rationalism-mind-nature-system'
      && definition.layout.supplementalExhibits
      && <RationalismSupplementalExhibits
        layouts={contentActive
          ? definition.layout.supplementalExhibits
          : definition.layout.supplementalExhibits.filter(({assetId}) => entryAssetIds.has(assetId))}
        nearbyId={nearbySupplemental?.hallId === definition.id ? nearbySupplemental.supplementalExhibitId : undefined}
        onSelect={(supplementalExhibitId) => onSelectSupplementalExhibit({hallId: definition.id, supplementalExhibitId})}
      />}
    {definition.id === 'empiricism-science-political-order'
      && definition.layout.supplementalExhibits
      && <EmpiricismSupplementalExhibits
        layouts={contentActive
          ? definition.layout.supplementalExhibits
          : definition.layout.supplementalExhibits.filter(({assetId}) => entryAssetIds.has(assetId))}
        nearbyId={nearbySupplemental?.hallId === definition.id ? nearbySupplemental.supplementalExhibitId : undefined}
        onSelect={(supplementalExhibitId) => onSelectSupplementalExhibit({hallId: definition.id, supplementalExhibitId})}
      />}
    {definition.id === 'enlightenment-revolution-kant'
      && definition.layout.supplementalExhibits
      && <EnlightenmentSupplementalExhibits
        layouts={contentActive
          ? definition.layout.supplementalExhibits
          : definition.layout.supplementalExhibits.filter(({assetId}) => entryAssetIds.has(assetId))}
        nearbyId={nearbySupplemental?.hallId === definition.id ? nearbySupplemental.supplementalExhibitId : undefined}
        onSelect={(supplementalExhibitId) => onSelectSupplementalExhibit({hallId: definition.id, supplementalExhibitId})}
      />}
    {definition.id === 'utility-liberty-history-capital'
      && definition.layout.supplementalExhibits
      && <UtilityLibertyCapitalSupplementalExhibits
        layouts={contentActive
          ? definition.layout.supplementalExhibits
          : definition.layout.supplementalExhibits.filter(({assetId}) => entryAssetIds.has(assetId))}
        nearbyId={nearbySupplemental?.hallId === definition.id ? nearbySupplemental.supplementalExhibitId : undefined}
        onSelect={(supplementalExhibitId) => onSelectSupplementalExhibit({hallId: definition.id, supplementalExhibitId})}
      />}
    {definition.id === 'faith-pessimism-life-value'
      && definition.layout.supplementalExhibits
      && <FaithPessimismValueSupplementalExhibits
        layouts={contentActive
          ? definition.layout.supplementalExhibits
          : definition.layout.supplementalExhibits.filter(({assetId}) => entryAssetIds.has(assetId))}
        nearbyId={nearbySupplemental?.hallId === definition.id ? nearbySupplemental.supplementalExhibitId : undefined}
        onSelect={(supplementalExhibitId) => onSelectSupplementalExhibit({hallId: definition.id, supplementalExhibitId})}
      />}
    {definition.id === 'german-idealism-afterlives'
      && definition.layout.supplementalExhibits
      && <GermanIdealismSupplementalExhibits
        layouts={contentActive
          ? definition.layout.supplementalExhibits
          : definition.layout.supplementalExhibits.filter(({assetId}) => entryAssetIds.has(assetId))}
        nearbyId={nearbySupplemental?.hallId === definition.id ? nearbySupplemental.supplementalExhibitId : undefined}
        onSelect={(supplementalExhibitId) => onSelectSupplementalExhibit({hallId: definition.id, supplementalExhibitId})}
      />}
    {definition.id === 'pragmatism-democratic-inquiry'
      && definition.layout.supplementalExhibits
      && <PragmatismSupplementalExhibits
        layouts={contentActive
          ? definition.layout.supplementalExhibits
          : definition.layout.supplementalExhibits.filter(({assetId}) => entryAssetIds.has(assetId))}
        nearbyId={nearbySupplemental?.hallId === definition.id ? nearbySupplemental.supplementalExhibitId : undefined}
        onSelect={(supplementalExhibitId) => onSelectSupplementalExhibit({hallId: definition.id, supplementalExhibitId})}
      />}
    {definition.id === 'critique-power-deconstruction'
      && definition.layout.supplementalExhibits
      && <CritiquePowerDeconstructionSupplementalExhibits
        layouts={contentActive
          ? definition.layout.supplementalExhibits
          : definition.layout.supplementalExhibits.filter(({assetId}) => entryAssetIds.has(assetId))}
        nearbyId={nearbySupplemental?.hallId === definition.id ? nearbySupplemental.supplementalExhibitId : undefined}
        onSelect={(supplementalExhibitId) => onSelectSupplementalExhibit({hallId: definition.id, supplementalExhibitId})}
      />}
    {definition.id === 'moral-life-practical-reason'
      && definition.layout.supplementalExhibits
      && <MoralLifePracticalReasonSupplementalExhibits
        layouts={contentActive
          ? definition.layout.supplementalExhibits
          : definition.layout.supplementalExhibits.filter(({assetId}) => entryAssetIds.has(assetId))}
        nearbyId={nearbySupplemental?.hallId === definition.id ? nearbySupplemental.supplementalExhibitId : undefined}
        onSelect={(supplementalExhibitId) => onSelectSupplementalExhibit({hallId: definition.id, supplementalExhibitId})}
      />}
    {definition.id === 'feminist-philosophies'
      && definition.layout.supplementalExhibits
      && <FeministPhilosophiesSupplementalExhibits
        layouts={contentActive
          ? definition.layout.supplementalExhibits
          : definition.layout.supplementalExhibits.filter(({assetId}) => entryAssetIds.has(assetId))}
        nearbyId={nearbySupplemental?.hallId === definition.id ? nearbySupplemental.supplementalExhibitId : undefined}
        onSelect={(supplementalExhibitId) => onSelectSupplementalExhibit({hallId: definition.id, supplementalExhibitId})}
      />}
    {definition.id === 'colonialism-race-liberation'
      && definition.layout.supplementalExhibits
      && <ColonialismRaceLiberationSupplementalExhibits
        layouts={contentActive
          ? definition.layout.supplementalExhibits
          : definition.layout.supplementalExhibits.filter(({assetId}) => entryAssetIds.has(assetId))}
        nearbyId={nearbySupplemental?.hallId === definition.id ? nearbySupplemental.supplementalExhibitId : undefined}
        onSelect={(supplementalExhibitId) => onSelectSupplementalExhibit({hallId: definition.id, supplementalExhibitId})}
      />}
  </MuseumHallSpatialRoot></MuseumInstallationVisibilityProvider>;
}
