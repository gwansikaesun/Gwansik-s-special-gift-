import type { LetterConfig } from '../../config/schema';
import { personalConfig } from '../../config/personal';
import { Modal } from '../../components/ui/Modal';

interface LetterReaderProps {
  letter: LetterConfig;
  onClose: () => void;
}

/* Reads a letter inside an accessible dialog. The letter body is rendered as a
   single text node with pre-wrap whitespace so the original wording, spacing,
   punctuation, emojis and Tanglish stay exactly as written in the config. */
export function LetterReader({ letter, onClose }: LetterReaderProps) {
  const people = personalConfig.people;
  const isBirthday = letter.kind === 'birthday';
  const isSpecial = letter.kind === 'special';
  const isGarden = letter.kind === 'garden';

  const eyebrow = isBirthday
    ? 'A birthday letter, kept exactly as written'
    : isSpecial
      ? `For my ${people.herRole}`
      : isGarden
        ? 'From our little garden'
        : `A letter from ${people.hisRole}`;

  const bodyClass = isBirthday
    ? 'whitespace-pre-wrap break-words font-hand text-[1.42rem] leading-[1.42] text-ink sm:text-[1.6rem]'
    : isSpecial || isGarden
      ? 'whitespace-pre-wrap break-words font-hand text-[1.55rem] leading-[1.28] text-ink sm:text-[1.7rem]'
      : 'whitespace-pre-wrap break-words font-display text-[1rem] font-semibold leading-[1.85] text-ink sm:text-[1.06rem]';

  const wrapperClass = isBirthday
    ? 'relative overflow-hidden rounded-[1.5rem] border-2 border-[#D9A39A] bg-[#FDF0EA] p-5 shadow-inner sm:p-7'
    : isSpecial
      ? 'relative overflow-hidden rounded-[1.5rem] border-2 border-tangerine/45 bg-[#FFF4E1] p-5 shadow-inner sm:p-7'
      : isGarden
        ? 'relative overflow-hidden rounded-[1.5rem] border-2 border-olive/40 bg-[#F3F5EA] p-5 shadow-inner sm:p-7'
        : 'relative overflow-hidden rounded-[1.5rem] border-2 border-[#E7C9A0] bg-[#FFFCF5] p-5 shadow-inner sm:p-7';

  const badgeLabel = isBirthday ? 'Birthday letter' : isSpecial ? `To my ${people.herRole}` : isGarden ? 'Garden note' : 'Open when...';

  return (
    <Modal title={letter.title} eyebrow={eyebrow} onClose={onClose} maxWidthClass={isBirthday ? 'max-w-2xl' : 'max-w-xl'}>
      <div className={wrapperClass}>
        {/* Decorative paper corner */}
        <div
          className={`pointer-events-none absolute -right-10 -top-10 h-28 w-28 rounded-full ${isBirthday ? 'bg-rose/25' : isSpecial ? 'bg-tangerine/20' : isGarden ? 'bg-olive/20' : 'bg-[#E7C9A0]/25'}`}
          aria-hidden="true"
        />
        <div className="relative mb-3 flex flex-wrap items-center gap-2">
          <span
            className="inline-flex items-center gap-1.5 rounded-full border bg-cream/85 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-brown"
            style={{ borderColor: `${letter.accent}80` }}
          >
            <span aria-hidden="true">{letter.seal}</span>
            {badgeLabel}
          </span>
          {isBirthday && (
            <span className="inline-flex items-center gap-1 rounded-full border border-[#D9A39A]/70 bg-[#FBE3DD] px-3 py-1 text-[11px] font-extrabold text-[#8F4D45]">
              Kept word for word, with all its emojis and spelling 🤍
            </span>
          )}
          {isSpecial && (
            <span className="text-[11px] font-bold text-brown/80">Written when this little world was made</span>
          )}
        </div>

        <p className={bodyClass}>{letter.body}</p>

        {isBirthday && (
          <div className="relative mt-5 flex items-center justify-center gap-2" aria-hidden="true">
            <span className="h-px w-12 bg-[#D9A39A]/70" />
            <span className="flex h-10 w-10 items-center justify-center rounded-full border border-[#D9A39A]/70 bg-[#FBE3DD] text-lg shadow-soft">
              🎂
            </span>
            <span className="h-px w-12 bg-[#D9A39A]/70" />
          </div>
        )}
        {isSpecial && (
          <div className="relative mt-5 flex items-center justify-center gap-2" aria-hidden="true">
            <span className="h-px w-12 bg-tangerine/50" />
            <span className="text-lg">🍊</span>
            <span className="h-px w-12 bg-tangerine/50" />
          </div>
        )}
      </div>

      <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs font-bold leading-snug text-brown/80">
          {isBirthday ? 'This envelope will always be here, exactly like this.' : 'Take your time. Read it again whenever you need.'}
        </p>
        <button type="button" onClick={onClose} className="btn-primary w-full sm:w-auto sm:px-7">
          Keep it close 🤍
        </button>
      </div>
    </Modal>
  );
}
