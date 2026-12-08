import Link from "next/link";
import { ArrowRight, PlayCircle } from "lucide-react";

const demoVideos = [
  {
    id: "w1-demo",
    videoId: "5OSDIqrf74E",
    title: "Domestic & Small Kitchen Cooking Demonstration",
    model: "W1 / W1A",
  },
  {
    id: "w4-demo",
    videoId: "fjy_pfygjJc",
    title: "Commercial Kitchen Boiling & Bulk Prep",
    model: "W4",
  },
  {
    id: "w8-demo",
    videoId: "skfu_UBdYFY",
    title: "Heavy-Duty Commercial Kitchen Operation",
    model: "W8",
  },
];

export default function CustomerStories() {
  return (
    <section className="border-t border-stone-200 bg-[#FAF7F2] py-16 md:py-20">
      <div className="container mx-auto px-4 md:px-8">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-widest text-orange-700">
              Real Demonstrations &amp; Proof
            </p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-stone-900 md:text-4xl">
              See Parampara Stoves in Action
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-stone-600 md:text-base">
              Watch real product demonstrations across domestic and commercial kitchens,
              or visit our Bengaluru showroom for a live test.
            </p>
          </div>
          <Link
            href="/videos"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-orange-700 hover:text-orange-800"
          >
            Watch all videos
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {demoVideos.map((video) => (
            <div
              key={video.id}
              className="overflow-hidden rounded-xl border border-stone-200 bg-white shadow-sm"
            >
              <div className="aspect-video w-full bg-stone-900">
                <iframe
                  src={`https://www.youtube.com/embed/${video.videoId}?rel=0`}
                  title={video.title}
                  loading="lazy"
                  className="h-full w-full"
                  allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
              <div className="p-4">
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-orange-700">
                  <PlayCircle className="h-3.5 w-3.5" />
                  Model {video.model}
                </span>
                <h3 className="mt-1 text-sm font-bold text-stone-900">{video.title}</h3>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-8 rounded-xl border border-stone-200 bg-white p-5 text-sm text-stone-600">
          Verified customer case studies and written testimonials with business permission
          are available on request during commercial consultation or at our Bengaluru
          showroom.
        </div>
      </div>
    </section>
  );
}
