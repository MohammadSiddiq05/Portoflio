import { profile } from "@/data/profile";
import type { Content } from "@/data/content";
export function contextualize(c: Content, question: string, source?: string) {
  const translated = question
    .replace(/تجربہ|ملازمت|ریزیومے/g, " experience ")
    .replace(/تعلیم|ڈگری|یونیورسٹی/g, " education ")
    .replace(/مہارتیں|مہارت|ٹیکنالوجی/g, " skills ")
    .replace(/پروجیکٹ|منصوبے/g, " projects ")
    .replace(/فلائی اینڈ گیٹ/g, " FlynGet ")
    .replace(/ویب ٹریکر/g, " WebTracker ")
    .replace(/ڈیٹا بیس/g, " database ")
    .replace(/تعیناتی/g, " deployment ")
    .replace(/سیکیورٹی/g, " security ");
  const project = c.projects.find((p) => "/projects/" + p.slug === source);
  const topic =
    project?.title ||
    (["/#experience", "/#education", "/#skills", "/#about"].includes(
      source || "",
    )
      ? source?.slice(2)
      : "");
  const follow =
    /\b(it|its|that|those|there|this|they|these|more|also)\b|^and |اس |مزید/i.test(
      translated,
    );
  const named = c.projects.some((p) =>
    translated.toLowerCase().includes(p.title.toLowerCase()),
  );
  return follow && topic && !named ? topic + " " + translated : translated;
}
export function urduExcerpt(c: Content, href: string, text: string) {
  const project = c.projects.find((p) => "/projects/" + p.slug === href);
  if (project) {
    const body = text.slice(project.title.length + 3);
    const summaries = [
      "یہ پلیٹ فارم خریداروں کو تصدیق شدہ بین الاقوامی مسافروں سے ملاتا ہے۔",
      "یہ ڈیش بورڈ ویب سائٹ کے صارفین، سیشنز، آلات اور ٹریفک کے ذرائع کی گھنٹہ وار اور روزانہ تفصیل دکھاتا ہے۔",
      "اس میں جائیداد تلاش کرنے، محفوظ کرنے، تصاویر اپ لوڈ کرنے اور خریدار اور فروخت کنندہ کے درمیان براہ راست گفتگو کی سہولت ہے۔",
    ];
    const index = profile.projects.findIndex(
      (p) => p.title === project.title && body === p.description,
    );
    if (index >= 0) return project.title + " — " + summaries[index];
    if (body === project.stack.join(", "))
      return project.title + " — استعمال شدہ ٹیکنالوجی: " + body;
    return (
      project.title + " — اس منصوبے کے بارے میں تصدیق شدہ معلومات: " + body
    );
  }
  const job = c.experience.find((e) =>
    text.startsWith(e.role + ". " + e.company),
  );
  if (job)
    return (
      "صدیق نے " +
      job.company +
      " میں " +
      job.role +
      " کے طور پر کام کیا۔ مدت: " +
      job.dates +
      "۔ " +
      job.bullets.join(" ")
    );
  const edu = c.education.find((e) =>
    text.startsWith(e.title + ". " + e.school),
  );
  if (edu)
    return "تعلیم: " + edu.title + "۔ ادارہ: " + edu.school + "۔ " + edu.detail;
  if (href === "/#skills")
    return (
      (text.startsWith("Learning")
        ? "صدیق یہ سیکھ رہے ہیں: "
        : "صدیق کی تکنیکی مہارتیں: ") + text.split(": ").slice(1).join(": ")
    );
  if (href === "/#about")
    return (
      c.intro.name + " کا پیشہ: " + c.intro.title + "۔ " + c.intro.interest
    );
  return "تصدیق شدہ معلومات: " + text;
}
