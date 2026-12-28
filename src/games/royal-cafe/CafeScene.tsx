import { Glyph } from '../../components/illustrations/Glyphs';
import { CupArt } from './CafeArt';

interface CafeSceneProps {
  unlockedDecor: string[];
  cupTaps: string[];
  onTapCup: (cupId: string) => void;
  onTapSamosa: () => void;
  onTapUsualSpot: () => void;
  usualSpotLabel: string;
}

/** Cozy illustrated café interior. Purely decorative, except the little cups,
    the samosa tray and Our Usual Spot, which are tappable. */
export function CafeScene({
  unlockedDecor,
  cupTaps,
  onTapCup,
  onTapSamosa,
  onTapUsualSpot,
  usualSpotLabel,
}: CafeSceneProps) {
  const has = (id: string): boolean => unlockedDecor.includes(id);
  const fairyLights = has('cafe-fairy-lights');
  const plants = has('cafe-plants');
  const flowers = has('cafe-flowers');
  const bunting = has('cafe-bunting');

  const bulbColors = ['#FFE1A2', '#F4B8A8', '#FFF1C9', '#B9D09A', '#FFD58F', '#F4B8A8', '#FFE1A2'];

  return (
    <div
      className="relative h-[220px] w-full overflow-hidden border-b-2 border-brown/20 bg-gradient-to-b from-[#F8D8B0] via-[#F2C69B] to-[#DFAF80] sm:h-[244px]"
      aria-label="Our cozy fictional café interior"
      role="group"
    >
      {/* Soft sunbeam from the window */}
      <div
        className="pointer-events-none absolute -left-10 top-6 h-40 w-64 rotate-[24deg] bg-gradient-to-r from-[#FFF2D2]/60 via-[#FFF2D2]/20 to-transparent blur-md"
        aria-hidden="true"
      />

      {/* Fairy lights (Love Points makeover) */}
      {fairyLights && (
        <div className="pointer-events-none absolute inset-x-1 top-0 z-10 flex justify-between px-1" aria-hidden="true">
          {bulbColors.map((color, index) => (
            <span key={index} className="flex flex-col items-center" style={{ marginTop: index % 2 === 0 ? 0 : 5 }}>
              <span className="h-2.5 w-[1.5px] bg-[#795139]/70" />
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: color, boxShadow: `0 0 8px ${color}` }}
              />
            </span>
          ))}
        </div>
      )}

      {/* Tangerine bunting (Love Points makeover) */}
      {bunting && (
        <div className="pointer-events-none absolute left-[39%] top-0 z-10 hidden -translate-x-1/2 min-[390px]:block" aria-hidden="true">
          <div className="flex gap-1">
            {['#E99A40', '#FFF1DC', '#82946A', '#D6A19A', '#E99A40', '#FFF1DC'].map((color, index) => (
              <span
                key={index}
                className="block h-5 w-4 drop-shadow-sm"
                style={{
                  backgroundColor: color,
                  clipPath: 'polygon(0 0, 100% 0, 50% 100%)',
                  marginTop: index % 2 === 0 ? 0 : 1,
                }}
              />
            ))}
          </div>
        </div>
      )}

      {/* Arched window with an afternoon view */}
      <div className="absolute left-[4%] top-[13%] h-[116px] w-[33%] max-w-[166px] sm:h-[126px]">
        <div className="relative h-full w-full overflow-hidden rounded-t-[3.2rem] rounded-b-lg border-[5px] border-[#8B5E3C] bg-gradient-to-b from-[#FFEAC6] via-[#F9D3A8] to-[#C7D6A6] shadow-[inset_0_2px_6px_rgba(70,40,20,0.25)]">
          {/* Sun and clouds */}
          <span className="absolute right-[14%] top-[18%] h-6 w-6 rounded-full bg-[#FFE08F] shadow-[0_0_14px_rgba(255,224,143,0.9)]" aria-hidden="true" />
          <span className="absolute left-[14%] top-[28%] h-3 w-10 rounded-full bg-white/70" aria-hidden="true" />
          <span className="absolute left-[26%] top-[24%] h-4 w-5 rounded-full bg-white/70" aria-hidden="true" />
          <span className="absolute right-[22%] top-[44%] h-2.5 w-8 rounded-full bg-white/55" aria-hidden="true" />
          {/* Far hills and orchard */}
          <span className="absolute -left-2 bottom-0 h-[46%] w-[70%] rounded-t-[100%] bg-[#B9CB9C]" aria-hidden="true" />
          <span className="absolute -right-3 bottom-0 h-[38%] w-[72%] rounded-t-[100%] bg-[#93AD7C]" aria-hidden="true" />
          <span className="absolute bottom-1 left-[18%] h-6 w-1.5 rounded-full bg-[#8B623F]" aria-hidden="true" />
          <span className="absolute bottom-5 left-[9%] h-6 w-7 rounded-full bg-[#6F9462]" aria-hidden="true" />
          <span className="absolute bottom-6 left-[24%] h-5 w-6 rounded-full bg-[#7FA56C]" aria-hidden="true" />
          <span className="absolute bottom-[22px] left-[17%] h-1.5 w-1.5 rounded-full bg-[#E99A40]" aria-hidden="true" />
          {/* Window panes */}
          <span className="absolute inset-y-0 left-1/2 w-[3px] -translate-x-1/2 bg-[#8B5E3C]/70" aria-hidden="true" />
          <span className="absolute inset-x-0 top-[48%] h-[3px] bg-[#8B5E3C]/70" aria-hidden="true" />
          {/* Little plants on the windowsill */}
          {plants && (
            <>
              <span className="absolute bottom-0 left-[8%] flex flex-col items-center" aria-hidden="true">
                <Glyph name="flower" className="h-7 w-7" />
                <span className="-mt-1 h-3.5 w-5 rounded-b-md bg-[#C97835]" />
              </span>
              <span className="absolute bottom-0 right-[8%] flex flex-col items-center" aria-hidden="true">
                <Glyph name="flower" className="h-6 w-6" />
                <span className="-mt-1 h-3 w-4 rounded-b-md bg-[#82946A]" />
              </span>
            </>
          )}
        </div>
        {/* Curtains */}
        <span className="pointer-events-none absolute -left-2 top-0 h-[86%] w-[30%] rounded-b-[70%] bg-[#D6A19A] shadow-sm" aria-hidden="true" />
        <span className="pointer-events-none absolute -right-2 top-0 h-[86%] w-[30%] rounded-b-[70%] bg-[#D6A19A] shadow-sm" aria-hidden="true" />
        <span className="pointer-events-none absolute -left-3 -right-3 top-0 h-2.5 rounded-full bg-[#8B5E3C]" aria-hidden="true" />
        <span className="pointer-events-none absolute -bottom-1 -left-2 -right-2 h-2.5 rounded-full bg-[#A9744C]" aria-hidden="true" />
      </div>

      {/* Little wall frame */}
      <div
        className="pointer-events-none absolute left-[40%] top-[30%] hidden h-11 w-11 -rotate-3 items-center justify-center rounded-lg border-[4px] border-[#8B5E3C] bg-[#FFF5E4] shadow-soft min-[430px]:flex"
        aria-hidden="true"
      >
        <Glyph name="tangerine" className="h-7 w-7" />
      </div>

      {/* Shelf with two tappable coffee cups */}
      <div className="absolute right-[3%] top-[11%] w-[43%] max-w-[196px] sm:top-[13%]">
        <div className="flex items-end justify-center gap-0.5 rounded-t-2xl bg-[#A9744C]/35 px-1.5 pb-0.5 pt-2">
          <button
            type="button"
            onClick={() => onTapCup('cup-a')}
            className={`inline-flex min-h-[56px] min-w-[48px] items-end justify-center rounded-xl p-0.5 transition active:scale-90 ${
              cupTaps.includes('cup-a') ? 'cafe-cup-tap -translate-y-1' : ''
            }`}
            aria-label="Little golden coffee cup on the shelf"
            title="A little golden coffee cup"
          >
            <CupArt cup="orange" drink="coffee" filled className="h-12 w-12 drop-shadow-sm sm:h-14 sm:w-14" />
          </button>
          <button
            type="button"
            onClick={() => onTapCup('cup-b')}
            className={`inline-flex min-h-[56px] min-w-[48px] items-end justify-center rounded-xl p-0.5 transition active:scale-90 ${
              cupTaps.includes('cup-b') ? 'cafe-cup-tap -translate-y-1' : ''
            }`}
            aria-label="Little cream tea cup on the shelf"
            title="A little cream tea cup"
          >
            <CupArt cup="cream" drink="tea" filled className="h-12 w-12 drop-shadow-sm sm:h-14 sm:w-14" />
          </button>
        </div>
        <div className="mx-auto -mt-0.5 h-2.5 w-[112%] -translate-x-[5.3%] rounded-full bg-[#8B5E3C] shadow-[0_3px_3px_rgba(60,35,18,0.25)]" />
        <div className="mx-auto mt-0.5 flex w-[92%] justify-between px-1" aria-hidden="true">
          <span className="h-3 w-1 rounded-b bg-[#7A4E2B]" />
          <span className="h-3 w-1 rounded-b bg-[#7A4E2B]" />
        </div>
      </div>

      {/* Wooden counter */}
      <div className="absolute inset-x-0 bottom-0 h-[70px] border-t-4 border-[#6E4528] bg-gradient-to-b from-[#B27C50] to-[#8E5C38]">
        <div className="absolute inset-x-0 top-0 h-3.5 bg-[#C79362]" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 top-3.5 flex justify-around opacity-30" aria-hidden="true">
          {[0, 1, 2, 3, 4].map((panel) => (
            <span key={panel} className="h-full w-[17%] rounded-t-md border-x border-[#6E4528]/50" />
          ))}
        </div>

        {/* Fresh samosa tray — a tiny discoverable secret */}
        <button
          type="button"
          onClick={onTapSamosa}
          className="absolute bottom-[9px] left-[4%] z-10 inline-flex min-h-[48px] items-center gap-1.5 rounded-2xl border border-[#5B3B2C]/35 bg-[#6E4528]/75 px-2 py-1.5 text-left shadow-soft transition hover:bg-[#6E4528]/90 active:scale-95"
          aria-label="Tray of fresh samosas on the counter"
          title="Fresh samosas, still warm"
        >
          <span className="relative flex h-9 w-9 items-center justify-center">
            <Glyph name="samosa" className="h-9 w-9" />
            <span className="animate-steam absolute -top-2 left-1/2 h-2.5 w-1 -translate-x-1/2 rounded-full bg-white/70" aria-hidden="true" />
          </span>
          <span className="text-[10px] font-extrabold leading-tight text-[#FFF1DC]">
            Fresh
            <br />
            samosas
          </span>
        </button>

        {/* Counter flowers (Love Points makeover) */}
        {flowers && (
          <div className="pointer-events-none absolute bottom-[8px] left-[43%] z-10 hidden flex-col items-center sm:flex" aria-hidden="true">
            <Glyph name="flower" className="h-9 w-9 drop-shadow-sm" />
            <span className="-mt-1 h-5 w-6 rounded-b-xl rounded-t-sm border border-[#795139]/40 bg-[#FFF1DC] shadow-soft" />
          </div>
        )}

        {/* Our Usual Spot — always reserved for Pavii and Krishna */}
        <button
          type="button"
          onClick={onTapUsualSpot}
          className="absolute bottom-[8px] right-[3%] z-10 inline-flex min-h-[52px] items-center gap-1.5 rounded-2xl border-2 border-[#FFF1DC]/55 bg-[#5E3B24]/80 px-2 py-1.5 pr-2.5 text-left shadow-soft transition hover:bg-[#5E3B24]/95 active:scale-95"
          aria-label={`${usualSpotLabel}: open our special table message`}
        >
          <span className="relative flex h-10 w-11 shrink-0 items-end justify-center" aria-hidden="true">
            <span className="absolute bottom-0 h-2 w-11 rounded-full bg-[#FFF1DC]/80" />
            <CupArt cup="orange" drink="coffee" filled className="relative h-8 w-7" />
            <CupArt cup="cream" drink="tea" filled className="relative -ml-2 h-8 w-7" />
          </span>
          <span className="leading-tight">
            <span className="block whitespace-nowrap font-hand text-[15px] font-bold leading-none text-[#FFF1DC] sm:text-base">
              {usualSpotLabel}
            </span>
            <span className="mt-0.5 block whitespace-nowrap text-[8px] font-extrabold uppercase tracking-wider text-[#F3D9B5]">
              reserved for us
            </span>
          </span>
        </button>
      </div>
    </div>
  );
}
