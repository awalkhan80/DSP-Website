import React from 'react';
import { MaterialIcon } from './icons/MaterialIcon';

interface AboutExperienceSectionProps {
  onLearnMore?: () => void;
  onOpenBooking?: () => void;
  aboutImage?: string;
  aboutAlt?: string;
}

export const AboutExperienceSection: React.FC<AboutExperienceSectionProps> = ({
  onLearnMore,
  onOpenBooking,
  aboutImage,
  aboutAlt,
}) => {
  const imageUrl = aboutImage || '/assets/images/about-phoenix-tours.jpg';
  const imageAlt =
    aboutAlt ||
    'Luxury white 4x4 Toyota Land Cruiser and Bedouin Arabian desert camp overlooking Lahbab dunes at sunset';

  return (
    <section id="about-experience" className="w-full py-12 sm:py-20 bg-[#1B1712] border-b border-[#2E2820]/60 scroll-mt-20">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Left Column: Traveler Lifestyle Photo */}
          <div className="lg:col-span-5 relative min-w-0">
            <div className="relative rounded-3xl overflow-hidden shadow-2xl border-4 border-[#3A3122] aspect-[4/5] bg-[#211B14] max-w-md mx-auto lg:max-w-none">
              <img
                src={imageUrl}
                alt={imageAlt}
                width={800}
                height={1000}
                className="w-full h-full object-cover"
                loading="lazy"
                decoding="async"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#14110C]/60 via-transparent to-transparent"></div>

              {/* Floating Badge on Image */}
              <div className="absolute bottom-3 left-3 right-3 sm:bottom-6 sm:left-6 sm:right-6 bg-[#171410]/95 backdrop-blur-md p-3 sm:p-4 rounded-2xl border border-[#2E2820]/60 shadow-lg flex items-center gap-3">
                <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-[#6E5626]/15 text-[#C9A24B] flex items-center justify-center shrink-0">
                  <MaterialIcon name="verified" className="text-[22px] sm:text-[24px]" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-bold text-[#EDE6DA]">Direct operator</div>
                  <div className="text-[11px] text-[#B8AB98] font-medium">100% Pay on Arrival • Zero Upfront Risk</div>
                </div>
              </div>
            </div>
          </div>

          {/* Center Column: Story & Narrative */}
          <div className="lg:col-span-4 space-y-5 min-w-0">
            <span className="text-xs font-bold text-[#C9A24B] uppercase tracking-widest block">
              ABOUT PHOENIX TOURS
            </span>
            <h2 className="text-2xl sm:text-4xl font-serif font-bold text-[#EDE6DA] tracking-tight leading-[1.18]">
              More Than Just a Trip, <br className="hidden sm:inline" />
              It&apos;s a Lifetime Experience
            </h2>
            <p className="text-sm text-[#B8AB98] leading-relaxed">
              At The Phoenix Tours, we believe travel is not just about visiting places — it&apos;s about creating
              unforgettable memories, experiencing authentic Arabian heritage, and discovering the desert in your own
              way.
            </p>
            <p className="text-sm text-[#B8AB98] leading-relaxed">
              We specialize in customized red dune safaris, Can-Am buggy expeditions, and luxury travel experiences
              across Dubai and beyond with our own private vehicle fleet and camp.
            </p>
            <div className="pt-2">
              <button
                type="button"
                onClick={onLearnMore || onOpenBooking}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 min-h-[44px] py-3 rounded-full bg-[#6E5626] hover:bg-[#6E5626] text-white text-xs sm:text-sm font-bold shadow-md shadow-black/25 hover:shadow-black/40 transition-all cursor-pointer active:scale-98"
              >
                <span>Learn More About Us</span>
                <MaterialIcon name="arrow_forward" className="text-[18px]" />
              </button>
            </div>
          </div>

          {/* Right Column: 4 Icon Benefit Cards (Matches reference) */}
          <div className="lg:col-span-3 space-y-6">
            {/* Feature 1 */}
            <div className="flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-[#241E16] border border-sky-100 text-[#C9A24B] flex items-center justify-center shrink-0">
                <MaterialIcon name="flight_takeoff" className="text-[22px]" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-[#EDE6DA]">Customized Travel Packages</h3>
                <p className="text-xs text-[#B8AB98] mt-0.5 leading-relaxed">
                  Tailor-made trips to fit your schedule, group size, and budget.
                </p>
              </div>
            </div>

            {/* Feature 2 */}
            <div className="flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-[#16211A] border border-[#2A3A2E] text-[#047857] flex items-center justify-center shrink-0">
                <MaterialIcon name="explore" className="text-[22px]" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-[#EDE6DA]">Professional Tour Guides</h3>
                <p className="text-xs text-[#B8AB98] mt-0.5 leading-relaxed">
                  Local licensed desert captains for a richer, safer adventure.
                </p>
              </div>
            </div>

            {/* Feature 3 */}
            <div className="flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-[#241E16] border border-[#3A3122] text-[#C9A24B] flex items-center justify-center shrink-0">
                <MaterialIcon name="favorite" className="text-[22px]" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-[#EDE6DA]">Book direct with the operator</h3>
                <p className="text-xs text-[#B8AB98] mt-0.5 leading-relaxed">
                  Unbeatable fleet rates with zero middleman markup.
                </p>
              </div>
            </div>

            {/* Feature 4 */}
            <div className="flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-100 text-[#4338CA] flex items-center justify-center shrink-0">
                <MaterialIcon name="public" className="text-[22px]" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-[#EDE6DA]">Complete Dubai Excursions</h3>
                <p className="text-xs text-[#B8AB98] mt-0.5 leading-relaxed">
                  Red dunes, city skylines, and premier attractions all in one.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
