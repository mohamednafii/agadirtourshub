import { Faq } from "@/components/ui/Faq";
import { faqItems } from "@/data/faq";
import { getI18n } from "@/lib/i18n/server";
import { translate } from "@/lib/i18n/translate";

export async function FAQ() {
  const { t, locale } = await getI18n();
  return (
    <Faq
      title={t.home.faqTitle}
      items={faqItems.map((f) => ({ id: f.id, question: translate(locale, f.question), answer: translate(locale, f.answer) }))}
    />
  );
}
