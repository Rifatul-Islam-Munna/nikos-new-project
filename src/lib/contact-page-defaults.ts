import { defaultLetsTalkContent } from "@/lib/home-section-defaults";
export const defaultContactHero = { eyebrow: "Contact", heading: "Let's Create", accentHeading: "Something Beautiful.", description: "Tell us about your story, your celebration and the moments you would like to remember forever." };
export const defaultContactInfo = { eyebrow: "Get In Touch", heading: "We'd Love", accentHeading: "To Hear From You.", addressLabel: "Studio", emailLabel: "Email", phoneLabel: "Telephone", socialLabel: "Follow", instagramLabel: "Instagram", facebookLabel: "Facebook" };
export const defaultContactForm = { heading: "Send An Inquiry", name: "Your Name *", email: "Email Address *", phone: "Phone", eventDate: "Event Date", location: "Event Location", eventType: "Type Of Inquiry", message: "Tell Us About Your Story *", selectLabel: "Select", buttonText: "Send Inquiry", pendingText: "Sending..." };
export const defaultContactBehaviour = { successMessage: "Thank you for getting in touch. Your message has been received and I will get back to you as soon as possible.", errorMessage: "Your inquiry could not be sent. Please try again or contact us directly by email." };
export const defaultContactCta = { ...defaultLetsTalkContent };
export const defaultContactSeo = { seoTitle: "", metaDescription: "", focusKeyword: "", secondaryKeywords: "", canonicalUrl: "", ogTitle: "", ogDescription: "", ogImageUrl: "", ogImageAlt: "Contact Nikos Arvanitidis Photography", twitterTitle: "", twitterDescription: "", twitterImageUrl: "", twitterImageAlt: "Contact Nikos Arvanitidis Photography", twitterCard: "summary_large_image", allowIndex: true, allowFollow: true, allowImageIndex: true, allowVideoPreview: true, allowLargePreview: true };
export const defaultContactEventTypes = ["Wedding", "Destination Wedding", "Baptism", "Fashion", "Event", "Corporate", "Other"];
export function contactDefaults<T extends object>(defaults: T, value?: unknown): T {
  const source = value && typeof value === "object" && !Array.isArray(value) ? value as Record<string, unknown> : {};
  return Object.fromEntries(Object.entries(defaults).map(([key, fallback]) => [key, typeof source[key] === typeof fallback ? source[key] : fallback])) as T;
}
export type ContactPageData = { hero: typeof defaultContactHero; info: typeof defaultContactInfo; form: typeof defaultContactForm; behaviour: typeof defaultContactBehaviour; cta: typeof defaultContactCta; seo: typeof defaultContactSeo; eventTypes: string[]; published: boolean; heroEnabled: boolean; infoEnabled: boolean; formEnabled: boolean; ctaEnabled: boolean };
