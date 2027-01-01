import Link from "next/link";
import { Languages, PawPrint } from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Button } from "@/components/ui/button";
import { CarePreview } from "@/features/daily-care/components/CarePreview";
export const metadata = { title: "Pet Care Assistant" };
export default async function Home({ params }: PageProps<"/[locale]">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("Home");
  const target = locale === "fa" ? "en" : "fa";
  return (
    <div className="mx-auto max-w-6xl px-5 sm:px-10">
      <header className="flex items-center justify-between border-b border-teal-900/10 py-6">
        <div dir="ltr" className="flex items-center gap-2 font-bold sm:text-xl">
          <span className="rounded-xl bg-primary p-2 text-white">
            <PawPrint aria-hidden size={22} />
          </span>
          Pet Care Assistant
        </div>
        <Button asChild variant="outline">
          <Link lang={target} href={"/" + target}>
            <Languages aria-hidden size={18} />
            {target === "en" ? "English" : "فارسی"}
          </Link>
        </Button>
      </header>
      <main className="grid items-center gap-10 py-12 lg:min-h-[75vh] lg:grid-cols-2 lg:gap-20">
        <section>
          <span className="rounded-full bg-[#ffe4bf] px-4 py-1 text-sm font-bold text-[#804321]">
            {t("demo")}
          </span>
          <h1 className="mt-6 text-balance text-4xl font-extrabold leading-snug lg:text-6xl lg:leading-tight">
            {t("title")}
          </h1>
          <p className="mt-5 max-w-md text-lg leading-8 text-teal-950/80">
            {t("intro")}
          </p>
          <p className="mt-6 max-w-md border-s-4 border-[#ed995f] ps-4 text-sm leading-7">
            {t("hint")}
          </p>
        </section>
        <CarePreview />
      </main>
    </div>
  );
}
