import AnnouncementMarquee from "../AnnouncementMarquee";

// The trust strip, moved from above the header to just under the hero banner.
export default function HomeInfoStrip() {
  return (
    <div className="relative z-10 flex h-9 items-center overflow-hidden bg-[#12201a] border-y border-[#c9a148]/25">
      <AnnouncementMarquee />
    </div>
  );
}
