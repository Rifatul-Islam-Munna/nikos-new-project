export const storyFieldNames: Record<string, string> = {
  "Story Title": "title", "Slug": "slug", "Category": "categoryId", "Short Description": "shortStory", "Full Story Content": "storyContent", "Location": "location", "Story / Event Date": "eventDate", "Sort Order": "sortOrder", "Status": "status", "Featured": "featured", "Show On Homepage": "showOnHomepage", "SEO Title": "seoTitle", "Focus Keyword": "focusKeyword", "Meta Description": "metaDescription", "Secondary Keywords": "secondaryKeywords", "Canonical URL": "canonicalUrl", "OG Title": "ogTitle", "OG Description": "ogDescription", "Twitter Title": "twitterTitle", "Twitter Description": "twitterDescription", "Index": "allowIndex", "Follow": "allowFollow", "Schema Type": "schemaType", "Custom Schema JSON": "customSchemaJson",
};
export const defaultStoryItem = {
  title: "", slug: "", categoryId: "", shortStory: "", storyContent: "", location: "", eventDate: "", coverImageUrl: "", coverAlt: "", featured: false, showOnHomepage: false, sortOrder: "0", status: "draft", seoTitle: "", metaDescription: "", focusKeyword: "", secondaryKeywords: "", canonicalUrl: "", ogTitle: "", ogDescription: "", ogImageUrl: "", twitterTitle: "", twitterDescription: "", twitterImageUrl: "", allowIndex: true, allowFollow: true, schemaType: "ImageGallery", customSchemaJson: "",
};
export type GalleryImageInput = { id?: string; imageUrl: string; altText: string; caption: string; linkUrl: string; linkTarget: "SAME_TAB" | "NEW_TAB" };
export type StoryEditorData = typeof defaultStoryItem & { id?: string; gallery: GalleryImageInput[] };
