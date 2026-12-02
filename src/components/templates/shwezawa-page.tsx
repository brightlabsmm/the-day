import { t } from "@/lib/i18n/numerals";
import { guestName, s } from "@/lib/i18n/strings";
import { InvitationMessage } from "@/components/invite/invitation-message";
import { GiftSection } from "@/components/invite/gift-section";
import { WishesSection } from "@/components/invite/wishes-section";
import { ClosingQuote } from "@/components/invite/closing-quote";
import { splitPhotos } from "./split";
import { Gate } from "./gate";
import { TemplateNav } from "./nav";
import { PlainCountdown } from "./plain-countdown";
import { PhotoCollage } from "./collage";
import { Schedule } from "./schedule";
import { Venue } from "./venue";
import { Reveal } from "./reveal";
import { TplDressCode, TplFaq, TplRsvp, TplSeat, TplStory } from "./extras";
import { TrackOpen } from "./track-open";
import { TplFooter, navItemsFor } from "./sections";
import { viewOf, type TemplateProps } from "./view";
import { KanoteCard, KanoteDividerSvg, LotusCrestSvg, RoyalCrestSvg } from "./shwezawa-ornaments";
import { BeikTheikPlaque, SaungPlayer, ShweZawaCanvas } from "./shwezawa-effects";

/** Royal Burmese Shwe-Zawa Lacquer & 24K Gold Foil invitation. */
export function ShweZawaPage({ invitation, locale, monogram, token, onOpenAction, preview }: TemplateProps) {
  const v = viewOf(invitation, locale);
  const split = splitPhotos(v.gallery);
  const { wedding, guest } = invitation;
  const message = t(wedding.invitation_text, locale);
  const place = v.venues[0] ? t(v.venues[0].venue_name, locale) : "";

  return (
    <Gate
      kind="shwezawa"
      slug={wedding.slug}
      token={guest ? token : null}
      locale={locale}
      monogram={monogram}
      coverSrc={v.cover?.src ?? null}
      guestLabel={guestName(guest, locale)}
      dateLabel={v.dateLong || v.dateShort}
      names={v.names}
      place={place}
      onOpenAction={onOpenAction}
      preview={preview}
    >
      <div className="tpl tpl-shwezawa relative min-h-screen" lang={locale}>
        <ShweZawaCanvas />
        {!wedding.music_path && <SaungPlayer locale={locale} />}

        <TemplateNav locale={locale} monogram={monogram} items={navItemsFor(v, invitation, locale)} over="dark" />

        <main className="relative z-20 mx-auto max-w-4xl space-y-10 px-3.5 pt-20 pb-24 sm:space-y-14 sm:px-6 sm:pt-24 md:px-8">
          {/* Hero Card */}
          <Reveal>
            <header id="top">
              <KanoteCard theme="crimson" cornerSize="large" edgeFlourish className="rounded-3xl px-5 py-12 text-center sm:px-12 sm:py-16">
                <div className="relative z-10 mx-auto max-w-2xl">
                  <RoyalCrestSvg />

                  <p className="sz-font-royal mb-1.5 text-sm font-semibold tracking-wider text-[#FFF7CC] sm:text-base">
                    {s("shweZawaAuspicious", locale)}
                  </p>
                  <span className="mb-6 inline-block rounded-full border border-[#D4A017] bg-[#220307]/90 px-4 py-1 text-xs text-[#EBC15A] sm:text-sm">
                    {s("shweZawaSubtitle", locale)}
                  </span>

                  {/* One heading for the couple, as in the other designs. */}
                  <h1 className="mb-7 space-y-1.5">
                    <span className="sz-font-royal sz-gold-foil block text-3xl font-bold sm:text-4xl md:text-5xl">
                      {v.names.one}
                    </span>
                    <span className="flex items-center justify-center gap-3.5 py-2.5">
                      <span aria-hidden className="h-[1px] w-12 bg-gradient-to-r from-transparent via-[#EBC15A] to-[#FFF7CC] sm:w-20" />
                      <span className="sz-font-royal text-lg font-normal text-[#FFF7CC] sm:text-2xl">{s("and", locale)}</span>
                      <span aria-hidden className="h-[1px] w-12 bg-gradient-to-l from-transparent via-[#EBC15A] to-[#FFF7CC] sm:w-20" />
                    </span>
                    <span className="sz-font-royal sz-gold-foil block text-3xl font-bold sm:text-4xl md:text-5xl">
                      {v.names.two}
                    </span>
                  </h1>

                  {(v.dateLong || place) && (
                    <div className="mb-8 space-y-1.5 rounded-2xl border border-[#D4A017]/80 bg-[#220307]/82 px-4 py-5 shadow-inner sm:px-8 sm:py-6">
                      {v.dateLong && (
                        <p className="sz-font-royal text-base font-semibold text-[#FFF0A6] sm:text-xl">
                          {v.dateLong}
                        </p>
                      )}
                      {v.timeRange && (
                        <p className="text-sm text-[#F2C94C] sm:text-base">{v.timeRange}</p>
                      )}
                      {place && (
                        <p className="mt-2 border-t border-[#D4A017]/35 pt-2 text-xs text-[#FDF7E7]/90 sm:text-sm">
                          {place}
                        </p>
                      )}
                    </div>
                  )}

                  {v.main && (
                    <div id="countdown" className="mx-auto max-w-md">
                      <p className="mb-3.5 text-xs text-[#F2C94C] sm:text-sm">
                        {s("shweZawaCountdown", locale)}
                      </p>
                      <PlainCountdown variant="cards" targetIso={v.main.starts_at} locale={locale} label={`${v.dateLong} · ${v.timeRange}`} />
                    </div>
                  )}
                </div>
              </KanoteCard>
            </header>
          </Reveal>

          <Reveal>
            <div className="px-2">
              <KanoteDividerSvg />
            </div>
          </Reveal>

          {/* Parents' Formal Invitation (Ivory Parchment) */}
          {(v.hasLineage || message) && (
            <>
              <Reveal>
                <KanoteCard theme="ivory" cornerSize="large" edgeFlourish className="rounded-3xl px-6 py-12 text-center sm:px-12 sm:py-16">
                  <div className="relative z-10 mx-auto max-w-2xl">
                    <LotusCrestSvg />
                    <span className="sz-font-royal mb-3 inline-block rounded-full bg-[#3A060D] px-4 py-1 text-xs text-[#FFF0A6] sm:text-sm">
                      {s("shweZawaInvitationLabel", locale)}
                    </span>
                    {v.hasLineage ? (
                      <InvitationMessage invitation={invitation} locale={locale} plain />
                    ) : (
                      <section id="invitation" aria-label={s("weddingInvitationLabel", locale)} lang={locale} className="mt-4">
                        <p className="mx-auto max-w-xl text-sm leading-[2.15] whitespace-pre-line text-[#2B120C] sm:text-base">
                          {message}
                        </p>
                      </section>
                    )}
                  </div>
                </KanoteCard>
              </Reveal>

              <Reveal>
                <div className="px-2">
                  <KanoteDividerSvg />
                </div>
              </Reveal>
            </>
          )}

          {/* Beik-Theik Blessing Plaque */}
          <Reveal>
            <BeikTheikPlaque names={v.names} locale={locale} />
          </Reveal>

          <Reveal>
            <div className="px-2">
              <KanoteDividerSvg />
            </div>
          </Reveal>

          {/* Schedule & Venue */}
          {(invitation.events.length > 0 || v.venues.length > 0) && (
            <Reveal>
              <KanoteCard theme="crimson" cornerSize="medium" edgeFlourish className="rounded-3xl px-5 py-10 sm:px-10 sm:py-14">
                <div className="relative z-10">
                  <LotusCrestSvg className="mx-auto mb-2 w-40 sm:w-48" />
                  <Schedule invitation={invitation} locale={locale} variant="rows" />
                  <Venue invitation={invitation} locale={locale} />
                </div>
              </KanoteCard>
            </Reveal>
          )}

          <Reveal>
            <TplStory
              invitation={invitation}
              locale={locale}
              collage={split.story.length ? <PhotoCollage photos={split.story} locale={locale} art="night" layout="mosaic" frame="plain" /> : null}
            />
          </Reveal>

          {v.gallery.length > 0 && (
            <Reveal>
              <section id="gallery" aria-labelledby="gallery-heading" lang={locale} className="tpl-section">
                <div className="tpl-wide">
                  <h2 id="gallery-heading" className="tpl-h2 mb-10">
                    {s("galleryHeading", locale)}
                  </h2>
                  <PhotoCollage photos={split.rest} locale={locale} art="night" layout="mosaic" frame="plain" />
                </div>
              </section>
            </Reveal>
          )}

          <Reveal>
            <TplDressCode invitation={invitation} locale={locale} />
          </Reveal>

          <Reveal>
            <TplRsvp invitation={invitation} locale={locale} token={token} />
          </Reveal>

          <Reveal>
            <TplSeat invitation={invitation} locale={locale} />
          </Reveal>

          <Reveal>
            <TplFaq invitation={invitation} locale={locale} />
          </Reveal>

          <Reveal>
            <GiftSection invitation={invitation} locale={locale} plain />
          </Reveal>

          <Reveal>
            <WishesSection invitation={invitation} locale={locale} token={token} plain />
          </Reveal>

          <ClosingQuote invitation={invitation} locale={locale} />
          <TrackOpen slug={wedding.slug} token={token} action={onOpenAction} />
          <TplFooter v={v} locale={locale} />
        </main>
      </div>
    </Gate>
  );
}
