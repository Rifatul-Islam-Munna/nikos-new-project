export const blogFieldNames: Record<string, string> = {
  "Schedule Date (UTC)":"scheduledAt","Featured Blog":"featured","Blog Title": "title", "Slug": "slug", "Category": "categoryId", "Excerpt":"excerpt","Author":"authorName","Publish Date":"publishedAt","Schedule Date":"scheduledAt","Article Content":"content", "Sort Order": "sortOrder", "Status": "status", "Featured": "featured", "Show On Homepage": "showOnHomepage", "SEO Title": "seoTitle", "Focus Keyword": "focusKeyword", "Meta Description": "metaDescription", "Secondary Keywords": "secondaryKeywords", "Canonical URL": "canonicalUrl", "OG Title": "ogTitle", "OG Description": "ogDescription", "Twitter Title": "twitterTitle", "Twitter Description": "twitterDescription", "Index": "allowIndex", "Follow": "allowFollow", "Schema Type": "schemaType", "Custom Schema JSON": "customSchemaJson",
};
export const defaultBlogItem = {
  title: "", slug: "", categoryId: "", excerpt:"",content:"",authorName:"Nikos Arvanitidis",publishedAt:"",scheduledAt:"", coverImageUrl: "", coverAlt: "", featured: false, showOnHomepage: false, sortOrder: "0", status: "draft", seoTitle: "", metaDescription: "", focusKeyword: "", secondaryKeywords: "", canonicalUrl: "", ogTitle: "", ogDescription: "", ogImageUrl: "", twitterTitle: "", twitterDescription: "", twitterImageUrl: "", allowIndex: true, allowFollow: true, schemaType: "BlogPosting", customSchemaJson: "",
};


export type BlogEditorData=typeof defaultBlogItem & {id?:string;tagIds:string[]};
