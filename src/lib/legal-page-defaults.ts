export type LegalKey = "privacy-policy" | "terms";
export type LegalClause = { key: string; title: string; body: string; compact: boolean; transitionLinks: boolean };
export const legalDefaults: Record<LegalKey, { eyebrow: string; title: string; description: string; sections: LegalClause[] }> = {
  "privacy-policy": {
    "eyebrow": "Legal",
    "title": "Privacy Policy.",
    "description": "How we collect, use and protect information when you visit or contact Nikos Arvanitidis Photography.",
    "sections": [
      {
        "key": "introduction",
        "title": "1. Introduction",
        "body": "This Privacy Policy explains how Nikos Arvanitidis Photography collects, uses and protects personal information provided through this website.\n\nBy using this website or contacting us through our inquiry forms, you acknowledge the practices described in this policy.",
        "compact": false,
        "transitionLinks": false
      },
      {
        "key": "information-collected",
        "title": "2. Information We May Collect",
        "body": "When you contact us, we may collect information such as your name, email address, phone number, event date, event location, type of inquiry and any information you include in your message.\n\nTechnical information such as browser type, device information, IP address and general website usage data may also be collected through analytics or security technologies.",
        "compact": false,
        "transitionLinks": false
      },
      {
        "key": "information-use",
        "title": "3. How We Use Your Information",
        "body": "Personal information may be used to respond to inquiries, prepare photography or film proposals, communicate regarding bookings, provide services, improve the website and maintain website security.",
        "compact": false,
        "transitionLinks": false
      },
      {
        "key": "contact-forms",
        "title": "4. Contact Forms",
        "body": "Information submitted through contact or inquiry forms is used only for responding to your request and managing potential or existing photography services.\n\nPlease avoid sending sensitive personal information through the website unless it is necessary for your request.",
        "compact": false,
        "transitionLinks": false
      },
      {
        "key": "analytics-cookies",
        "title": "5. Cookies & Analytics",
        "body": "This website may use cookies and similar technologies to improve functionality, understand website traffic and measure performance.\n\nWhere required by applicable law, non-essential cookies will only be used after appropriate consent has been obtained.",
        "compact": false,
        "transitionLinks": false
      },
      {
        "key": "third-parties",
        "title": "6. Third-Party Services",
        "body": "The website may contain links to third-party platforms such as Instagram, Facebook, Vimeo, YouTube or other external services. Their privacy practices are governed by their own policies.",
        "compact": false,
        "transitionLinks": false
      },
      {
        "key": "data-sharing",
        "title": "7. Data Sharing",
        "body": "Personal information is not sold. Information may only be shared with service providers when reasonably necessary to operate the website, communicate with clients or provide the requested services.",
        "compact": false,
        "transitionLinks": false
      },
      {
        "key": "retention",
        "title": "8. Data Retention",
        "body": "Personal information is retained only for as long as reasonably necessary for communication, contractual, administrative, legal or legitimate business purposes.",
        "compact": false,
        "transitionLinks": false
      },
      {
        "key": "rights",
        "title": "9. Your Rights",
        "body": "Depending on applicable data protection law, you may have the right to request access to, correction of, deletion of or restriction of certain personal information.\n\nRequests regarding personal information can be sent to [info@nikosarvanitidis.com](mailto:info@nikosarvanitidis.com).",
        "compact": false,
        "transitionLinks": true
      },
      {
        "key": "security",
        "title": "10. Security",
        "body": "Reasonable technical and organisational measures are used to protect personal information. However, no internet transmission or electronic storage method can be guaranteed to be completely secure.",
        "compact": false,
        "transitionLinks": false
      },
      {
        "key": "changes",
        "title": "11. Changes To This Policy",
        "body": "This Privacy Policy may be updated from time to time. Updated versions will be published on this page.",
        "compact": false,
        "transitionLinks": false
      },
      {
        "key": "privacy-contact",
        "title": "12. Contact",
        "body": "Nikos Arvanitidis Photography\n\nEl. Venizelou 23, Thessaloniki\n\nEmail: [info@nikosarvanitidis.com](mailto:info@nikosarvanitidis.com)\n\nTelephone: [+30 6944 333683](tel:+306944333683)",
        "compact": true,
        "transitionLinks": false
      }
    ]
  },
  "terms": {
    "eyebrow": "Legal",
    "title": "Terms & Conditions.",
    "description": "Terms governing the use of this website and photography services provided by Nikos Arvanitidis Photography.",
    "sections": [
      {
        "key": "introduction",
        "title": "1. General",
        "body": "These Terms & Conditions apply to the use of this website and to inquiries made regarding photography, filmmaking and related creative services.\n\nSpecific services, pricing, deliverables and booking terms may also be governed by a separate written agreement provided to the client.",
        "compact": false,
        "transitionLinks": true
      },
      {
        "key": "website-use",
        "title": "2. Website Use",
        "body": "This website is provided for informational and promotional purposes. You may browse the website and contact Nikos Arvanitidis Photography regarding available services.\n\nYou must not misuse the website, attempt unauthorised access, interfere with its operation or use its content for unlawful purposes.",
        "compact": false,
        "transitionLinks": true
      },
      {
        "key": "availability",
        "title": "3. Inquiries & Availability",
        "body": "Submitting an inquiry does not create a confirmed booking. Dates and services remain subject to availability until a booking is formally accepted and any required agreement or payment has been completed.",
        "compact": false,
        "transitionLinks": true
      },
      {
        "key": "booking",
        "title": "4. Bookings",
        "body": "A photography or film booking may require a signed agreement and/or booking payment. Details will be communicated directly before confirmation.\n\nThe booking is considered confirmed only when the required confirmation process has been completed.",
        "compact": false,
        "transitionLinks": true
      },
      {
        "key": "payments",
        "title": "5. Pricing & Payments",
        "body": "Prices may vary depending on event type, location, travel, duration, selected services and additional requirements.\n\nPayment schedules, deposits, balances and applicable charges will be stated in the relevant proposal or service agreement.",
        "compact": false,
        "transitionLinks": true
      },
      {
        "key": "cancellation",
        "title": "6. Cancellations & Changes",
        "body": "Cancellation, postponement or date-change conditions may vary depending on the specific booking and will be governed by the applicable client agreement.\n\nClients should notify Nikos Arvanitidis Photography as soon as possible regarding any material changes to the event.",
        "compact": false,
        "transitionLinks": true
      },
      {
        "key": "travel",
        "title": "7. Travel & Destination Events",
        "body": "Destination assignments may involve additional travel, accommodation, transportation or related expenses. These will be discussed before the booking is confirmed.",
        "compact": false,
        "transitionLinks": true
      },
      {
        "key": "delivery",
        "title": "8. Delivery",
        "body": "Delivery timelines depend on the type and scope of the project. Estimated delivery schedules will normally be provided as part of the booking agreement or client communication.\n\nPhotography may be delivered through a private online gallery, digital files, albums, prints or other agreed formats.",
        "compact": false,
        "transitionLinks": true
      },
      {
        "key": "services",
        "title": "9. Artistic Style",
        "body": "By booking the services, clients acknowledge the photographer's established artistic style and creative approach.\n\nFinal image selection, editing, colour treatment and creative presentation remain part of the photographer's professional discretion unless otherwise agreed in writing.",
        "compact": false,
        "transitionLinks": true
      },
      {
        "key": "copyright",
        "title": "10. Copyright",
        "body": "Unless otherwise agreed in writing, copyright in photographs, films and other creative works remains with Nikos Arvanitidis Photography.\n\nClients may receive personal usage rights according to the terms of their agreement. Commercial reproduction, resale, licensing or unauthorised modification is not permitted without prior written permission.",
        "compact": false,
        "transitionLinks": true
      },
      {
        "key": "portfolio-usage",
        "title": "11. Portfolio & Promotional Use",
        "body": "The use of photographs or films for portfolio, website, social media, publications, exhibitions or promotional purposes may be governed by the applicable client agreement and consent arrangements.",
        "compact": false,
        "transitionLinks": true
      },
      {
        "key": "third-party",
        "title": "12. Third-Party Services",
        "body": "This website may link to external platforms or services. Nikos Arvanitidis Photography is not responsible for the content, availability or policies of third-party websites.",
        "compact": false,
        "transitionLinks": true
      },
      {
        "key": "liability",
        "title": "13. Limitation of Liability",
        "body": "Reasonable care is taken in providing the website and services. To the extent permitted by applicable law, liability is limited according to the relevant service agreement and applicable legal requirements.",
        "compact": false,
        "transitionLinks": true
      },
      {
        "key": "privacy",
        "title": "14. Privacy",
        "body": "Personal information submitted through this website is handled according to the Privacy Policy.",
        "compact": false,
        "transitionLinks": true
      },
      {
        "key": "changes",
        "title": "15. Changes To These Terms",
        "body": "These Terms & Conditions may be updated when necessary. Updated terms will be published on this page.",
        "compact": false,
        "transitionLinks": true
      },
      {
        "key": "legal-contact",
        "title": "16. Contact",
        "body": "Nikos Arvanitidis Photography\n\nEl. Venizelou 23, Thessaloniki\n\nEmail: [info@nikosarvanitidis.com](mailto:info@nikosarvanitidis.com)\n\nTelephone: [+30 6944 333683](tel:+306944333683)",
        "compact": true,
        "transitionLinks": true
      }
    ]
  }
};
export const defaultLegalSeo = { seoTitle: "", metaDescription: "", focusKeyword: "", secondaryKeywords: "", canonicalUrl: "", ogTitle: "", ogDescription: "", ogImageUrl: "", ogImageAlt: "", twitterTitle: "", twitterDescription: "", twitterImageUrl: "", twitterImageAlt: "", twitterCard: "summary_large_image", allowIndex: true, allowFollow: true, allowImageIndex: true, allowVideoPreview: true, allowLargePreview: true };
export function legalFields<T extends object>(defaults: T, source?: unknown): T {
 const content = source && typeof source === "object" && !Array.isArray(source) ? source as Record<string, unknown> : {};
 return Object.fromEntries(Object.entries(defaults).map(([key,value])=>[key,typeof content[key]===typeof value?content[key]:value])) as T;
}
export type LegalEditorData = { published: boolean; hero: { eyebrow: string; title: string; description: string }; sections: { key: string; title: string; body: string; enabled: boolean; sortOrder: number }[]; seo: typeof defaultLegalSeo };
export function legalLinkAllowed(url: string) { return /^(https?:\/\/|mailto:|tel:|\/(?!\/)|#)/i.test(url) && !/[\u0000-\u0020]/.test(url); }
