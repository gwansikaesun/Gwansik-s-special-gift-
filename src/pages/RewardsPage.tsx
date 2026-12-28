import { Link } from 'react-router-dom';
import type { EggId } from '../types';
import { achievements } from '../config/achievements';
import {
  REWARD_SECTIONS,
  getRewardUnlockText,
  getSecretMessage,
  isRewardUnlocked,
  rewards,
  type RewardConfig,
} from '../config/rewards';
import { eggMessages } from '../config/messages';
import { useProgress } from '../context/ProgressContext';
import { useAudio } from '../context/AudioContext';
import { useToast } from '../context/ToastContext';
import { PageHeader } from '../components/ui/PageHeader';
import { Glyph } from '../components/illustrations/Glyphs';

export default function RewardsPage() {
  const { state, collectReward, toggleGardenDecor, equipAccessory } = useProgress();
  const { playSfx } = useAudio();
  const { addToast } = useToast();

  const unlockedAchievements = achievements.filter((achievement) => state.achievements.includes(achievement.id)).length;
  const collectibles = rewards.filter((reward) => reward.collectible);
  const keptCount = collectibles.filter((reward) => state.rewardsCollected.includes(reward.id)).length;
  const eggList = Object.entries(eggMessages) as [EggId, string][];
  const foundEggs = eggList.filter(([id]) => state.eggsFound.includes(id)).length;

  const handleDecor = (reward: RewardConfig) => {
    const wasActive = state.tree.activeDecor.includes(reward.id);
    const changed = toggleGardenDecor(reward.id);
    if (changed) {
      addToast(
        wasActive
          ? `${reward.title} was put away for now.`
          : `${reward.title} is now placed under our little tree.`,
        { tone: 'love', duration: 3400 },
      );
      playSfx('soft');
    }
  };

  const handleEquip = (reward: RewardConfig) => {
    const wasEquipped = state.equippedAccessory === reward.id;
    const changed = equipAccessory(reward.id);
    if (changed) {
      addToast(
        wasEquipped
          ? `${reward.title} is back in your wardrobe for now.`
          : `${reward.title} is now equipped. Look for it in the garden games. 🤍`,
        { tone: 'love', duration: 3600 },
      );
      playSfx('heart');
    }
  };

  const handleCollect = (reward: RewardConfig) => {
    const ok = collectReward(reward.id);
    if (ok) playSfx('golden');
  };

  return (
    <div className="section-shell pb-8 pt-6 sm:pt-9">
      <PageHeader
        eyebrow="Little badges, little pressies"
        title="Rewards & Achievements"
        subtitle="Everything here is earned just by playing, never bought. Love Points grow quietly as you catch tangerines, serve coffee, find secrets and water our little tree. No real money, no ads, no loot boxes."
        glyph={<Glyph name="heart" className="h-10 w-10" />}
        accent="tangerine"
      >
        <Link to="/tree" className="btn-secondary min-h-[44px] px-4 py-2 text-sm">
          Arrange our garden →
        </Link>
        <Link to="/letters" className="btn-secondary min-h-[44px] px-4 py-2 text-sm">
          Read our letters →
        </Link>
      </PageHeader>

      {/* Love Points summary */}
      <section className="paper-card mb-7 grid grid-cols-2 gap-2.5 rounded-[1.7rem] p-3.5 shadow-card sm:grid-cols-4 sm:p-4" aria-label="Your progress at a glance">
        <div className="rounded-2xl border border-tangerine/40 bg-[#FFF3DE] px-3.5 py-3">
          <p className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-[0.14em] text-brown">
            <Glyph name="tangerine" className="h-4 w-4" /> Love Points
          </p>
          <p className="mt-1 font-display text-3xl font-extrabold leading-none text-ink">{state.lovePoints}</p>
          <p className="mt-1.5 text-[10px] font-semibold leading-snug text-brown/80">Earned by playing. Never bought.</p>
        </div>
        <div className="rounded-2xl border border-olive/35 bg-[#F1F4E9] px-3.5 py-3">
          <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-brown">Achievements</p>
          <p className="mt-1 font-display text-3xl font-extrabold leading-none text-ink">
            {unlockedAchievements}
            <span className="text-base font-bold text-brown/70"> / {achievements.length}</span>
          </p>
          <p className="mt-1.5 text-[10px] font-semibold leading-snug text-brown/80">Badges earned along the way.</p>
        </div>
        <div className="rounded-2xl border border-rose/40 bg-[#FDF1EC] px-3.5 py-3">
          <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-brown">Collection</p>
          <p className="mt-1 font-display text-3xl font-extrabold leading-none text-ink">
            {keptCount}
            <span className="text-base font-bold text-brown/70"> / {collectibles.length}</span>
          </p>
          <p className="mt-1.5 text-[10px] font-semibold leading-snug text-brown/80">Coupons, notes, postcards and more.</p>
        </div>
        <div className="rounded-2xl border border-brown/20 bg-[#F4E8D6] px-3.5 py-3">
          <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-brown">Little secrets</p>
          <p className="mt-1 font-display text-3xl font-extrabold leading-none text-ink">
            {foundEggs}
            <span className="text-base font-bold text-brown/70"> / {eggList.length}</span>
          </p>
          <p className="mt-1.5 text-[10px] font-semibold leading-snug text-brown/80">Easter eggs found in our world.</p>
        </div>
      </section>

      {/* Achievements */}
      <section aria-labelledby="achievements-title">
        <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 id="achievements-title" className="font-display text-xl font-extrabold sm:text-2xl">
              Achievements
            </h2>
            <p className="mt-0.5 text-xs font-semibold text-brown">
              Little badges for the things you do in our world. Each one adds its bonus Love Points once, automatically.
            </p>
          </div>
          <span className="chip px-3 py-1.5 text-xs">
            {unlockedAchievements} of {achievements.length} unlocked
          </span>
        </div>

        <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
          {achievements.map((achievement) => {
            const unlocked = state.achievements.includes(achievement.id);
            const value = achievement.progress(state);
            const pct = achievement.target > 0 ? Math.round((value / achievement.target) * 100) : 0;
            return (
              <article
                key={achievement.id}
                className={`paper-card flex flex-col rounded-[1.45rem] p-4 ${
                  unlocked ? 'border-2 border-tangerine/55 bg-[#FFF6E8]' : ''
                }`}
              >
                <div className="flex items-start gap-3">
                  <span
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-xl shadow-soft ${
                      unlocked ? 'bg-tangerine/30' : 'bg-cream'
                    }`}
                    aria-hidden="true"
                  >
                    {achievement.icon}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <h3 className="font-display text-base font-extrabold leading-snug">{achievement.title}</h3>
                      {unlocked && (
                        <span className="rounded-full bg-tangerine px-2 py-0.5 text-[9px] font-extrabold uppercase tracking-wider text-ink">
                          Unlocked ✓
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 text-xs font-semibold leading-relaxed text-brown">{achievement.description}</p>
                  </div>
                </div>

                <div className="mt-3">
                  <div className="flex items-center justify-between text-[10px] font-extrabold text-brown">
                    <span>{unlocked ? 'Earned' : 'Progress'}</span>
                    <span>
                      {value} / {achievement.target}
                    </span>
                  </div>
                  <div
                    className="mt-1 h-2.5 w-full overflow-hidden rounded-full bg-brown/10"
                    role="progressbar"
                    aria-label={`${achievement.title} progress`}
                    aria-valuemin={0}
                    aria-valuemax={achievement.target}
                    aria-valuenow={value}
                  >
                    <div
                      className={`h-full rounded-full transition-[width] duration-500 ${
                        unlocked ? 'bg-gradient-to-r from-olive to-tangerine' : 'bg-tangerine/70'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <p className="mt-1.5 text-[10px] font-bold text-brown/80">
                    {unlocked
                      ? `Bonus earned: +${achievement.loveReward} Love Points`
                      : `Unlocks +${achievement.loveReward} Love Points`}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Reward shelves */}
      <div className="mt-9 space-y-8">
        {REWARD_SECTIONS.map((section) => {
          const sectionRewards = rewards.filter((reward) => reward.type === section.type);
          if (sectionRewards.length === 0) return null;
          const unlockedInSection = sectionRewards.filter((reward) => isRewardUnlocked(reward, state)).length;
          return (
            <section key={section.type} aria-labelledby={`reward-section-${section.type}`}>
              <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
                <div className="min-w-0">
                  <h2 id={`reward-section-${section.type}`} className="font-display text-xl font-extrabold sm:text-2xl">
                    {section.label}
                  </h2>
                  <p
                    className={`mt-0.5 text-xs font-semibold leading-relaxed ${
                      section.type === 'coupon' ? 'text-burnt' : 'text-brown'
                    }`}
                  >
                    {section.blurb}
                  </p>
                </div>
                <span className="chip px-3 py-1.5 text-xs">
                  {unlockedInSection} of {sectionRewards.length} unlocked
                </span>
              </div>

              {section.type === 'decoration' && (
                <p className="mb-3 rounded-2xl border border-olive/30 bg-[#F2F4E8] px-3.5 py-2 text-[11px] font-bold text-brown">
                  Place or remove decorations right here, then visit{' '}
                  <Link to="/tree" className="font-extrabold text-forest underline decoration-forest/40 underline-offset-2">
                    Our Little Tree
                  </Link>{' '}
                  to see them in the garden.
                </p>
              )}

              <div className="grid gap-3.5 sm:grid-cols-2 xl:grid-cols-3">
                {sectionRewards.map((reward) => {
                  const unlocked = isRewardUnlocked(reward, state);
                  const kept = state.rewardsCollected.includes(reward.id);
                  const isDecor = reward.type === 'decoration';
                  const isAccessory = reward.type === 'accessory';
                  const decorActive = isDecor && state.tree.activeDecor.includes(reward.id);
                  const equipped = isAccessory && state.equippedAccessory === reward.id;
                  const isSecret = reward.type === 'secret';
                  const isCoupon = reward.type === 'coupon';
                  const secretText = isSecret && kept ? getSecretMessage(reward) : undefined;
                  const active = kept || decorActive || equipped;

                  return (
                    <article
                      key={reward.id}
                      className={`paper-card flex flex-col rounded-[1.5rem] p-4 transition duration-200 ${
                        unlocked ? 'hover:-translate-y-0.5 hover:shadow-lift' : ''
                      } ${active ? 'border-2 border-tangerine/60 bg-[#FFF7EA]' : ''}`}
                    >
                      <div className="flex items-start gap-3">
                        <span
                          className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-2xl shadow-soft ${
                            unlocked ? '' : 'saturate-[0.35]'
                          }`}
                          style={{
                            backgroundColor: `${reward.accent}24`,
                            boxShadow: `inset 0 0 0 1.5px ${reward.accent}55`,
                          }}
                          aria-hidden="true"
                        >
                          {unlocked ? reward.icon : '🔒'}
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <h3 className="font-display text-base font-extrabold leading-snug sm:text-lg">
                              {reward.title}
                            </h3>
                            {isCoupon && (
                              <span className="rounded-full bg-rose/25 px-2 py-0.5 text-[9px] font-extrabold uppercase tracking-wider text-[#7E4139]">
                                Virtual coupon
                              </span>
                            )}
                          </div>
                          <p className="mt-0.5 text-xs font-semibold leading-relaxed text-brown">{reward.description}</p>
                        </div>
                      </div>

                      {/* Kept coupon stub */}
                      {isCoupon && kept && (
                        <div className="mt-3 flex items-center justify-between gap-2 rounded-xl border-2 border-dashed border-burnt/45 bg-[#FFF2DC] px-3 py-2">
                          <span className="font-hand text-xl leading-none text-ink">Kept with love ♥</span>
                          <span className="text-right text-[9px] font-extrabold uppercase tracking-[0.12em] text-burnt">
                            Playful virtual gift
                          </span>
                        </div>
                      )}

                      {/* Secret note text, shown once kept */}
                      {secretText && (
                        <p className="mt-3 rounded-2xl border border-rose/40 bg-[#FDF1EC] px-3.5 py-2.5 font-hand text-[1.4rem] leading-[1.2] text-ink">
                          {secretText}
                        </p>
                      )}

                      <div className="mt-3 flex flex-1 flex-col justify-end gap-1.5">
                        {!unlocked ? (
                          <p className="rounded-xl border border-brown/12 bg-cream/75 px-3 py-2 text-[11px] font-bold leading-snug text-brown">
                            🔒 {getRewardUnlockText(reward)}
                          </p>
                        ) : isDecor ? (
                          <>
                            <button
                              type="button"
                              onClick={() => handleDecor(reward)}
                              aria-pressed={decorActive}
                              className={`${
                                decorActive ? 'btn-secondary border-tangerine/60' : 'btn-primary'
                              } min-h-[44px] w-full px-4 py-2 text-sm`}
                            >
                              {decorActive ? 'Placed under our tree ✓' : 'Place under our little tree'}
                            </button>
                            <p className="text-center text-[10px] font-bold text-brown/75">
                              {decorActive ? 'Tap again to put it away for now.' : 'You can move it to the garden any time.'}
                            </p>
                          </>
                        ) : isAccessory ? (
                          <>
                            <button
                              type="button"
                              onClick={() => handleEquip(reward)}
                              aria-pressed={equipped}
                              className={`${
                                equipped ? 'btn-secondary border-tangerine/60' : 'btn-primary'
                              } min-h-[44px] w-full px-4 py-2 text-sm`}
                            >
                              {equipped ? 'Equipped ✓ (tap to put away)' : 'Equip accessory'}
                            </button>
                            <p className="text-center text-[10px] font-bold text-brown/75">
                              {equipped
                                ? 'Your character is wearing it in the garden games.'
                                : 'Worn by your character in the garden games.'}
                            </p>
                          </>
                        ) : (
                          <>
                            <button
                              type="button"
                              onClick={() => handleCollect(reward)}
                              disabled={kept}
                              className={`${
                                kept ? 'btn-secondary border-tangerine/50' : 'btn-primary'
                              } min-h-[44px] w-full px-4 py-2 text-sm`}
                            >
                              {kept
                                ? 'Kept in your collection ✓'
                                : isSecret
                                  ? 'Open & keep this secret note'
                                  : isCoupon
                                    ? 'Keep this coupon'
                                    : 'Keep in collection'}
                            </button>
                            {isCoupon && !kept && (
                              <p className="text-center text-[10px] font-semibold leading-snug text-brown/75">
                                A playful little gift from Krishna. Not a real booking, payment or promise.
                              </p>
                            )}
                            {isSecret && !kept && (
                              <p className="text-center text-[10px] font-bold text-brown/75">
                                Unlocked and waiting for you to open it.
                              </p>
                            )}
                          </>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>

      {/* Easter egg discoveries */}
      <section className="mt-9" aria-labelledby="secrets-found-title">
        <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 id="secrets-found-title" className="font-display text-xl font-extrabold sm:text-2xl">
              Little secrets found
            </h2>
            <p className="mt-0.5 text-xs font-semibold text-brown">
              Tiny hidden moments tucked around our little world. Each new one is a small surprise and a few Love Points.
            </p>
          </div>
          <span className="chip px-3 py-1.5 text-xs">
            ✨ {foundEggs} of {eggList.length} found
          </span>
        </div>

        <div className="paper-card rounded-[1.6rem] p-3.5 sm:p-4">
          <div className="grid gap-2 sm:grid-cols-2">
            {eggList.map(([id, message]) => {
              const found = state.eggsFound.includes(id);
              return (
                <div
                  key={id}
                  className={`flex items-start gap-2.5 rounded-2xl border px-3.5 py-2.5 text-xs leading-snug ${
                    found
                      ? 'border-tangerine/40 bg-[#FFF4E1] font-bold text-ink'
                      : 'border-dashed border-brown/20 bg-cream/60 font-semibold text-brown/60'
                  }`}
                >
                  <span className="mt-0.5 shrink-0 text-sm" aria-hidden="true">
                    {found ? '✨' : '🔍'}
                  </span>
                  <span className="min-w-0 break-words">
                    {found ? message : 'Still hidden somewhere in our little world...'}
                  </span>
                </div>
              );
            })}
          </div>
          {foundEggs === 0 && (
            <p className="mt-3 text-center font-hand text-xl text-brown">
              Keep an eye on moons, butterflies, envelopes, cups and tiny corners. Something is always hiding. 🤍
            </p>
          )}
        </div>
      </section>

      <p className="mt-6 text-center text-[11px] font-semibold leading-relaxed text-brown/75">
        Love Points come only from playing: catching tangerines, serving orders, winning memory games, watering our tree,
        kind words in Kothamalli&apos;s Corner and finding little secrets. There is nothing to buy and nothing to lose.
      </p>
    </div>
  );
}
