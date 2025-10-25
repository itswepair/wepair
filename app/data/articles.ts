export type ArticleCategory = "WeTravel" | "WeCare" | "WeGuide" | "WeShare" | "WeCook" | "WeLearn";
export type Article = {
  slug: string;
  title: string;
  tag: string;
  image: string;
  category: ArticleCategory;
  subcategory: string;
  read?: string;
  content?: string;
  destinations?: string[];
};

export const articles: Article[] = [
  {
    slug: "weekend-annapolis",
    title: "Week-end à Annapolis : entre mer et charme US",
    tag: "WeTravel",
    image: "/images/annapolis.jpg",
    category: "wetravel",
    subcategory: "Week End",
    destinations: ["Annapolis", "Maryland"]
  },
  {
    slug: "road-trip-west-coast",
    title: "Road Trip sur la West Coast : entre ville, mer et parcs nationaux",
    tag: "WeTravel",
    image: "/images/westcoast.jpg",
    category: "wetravel",
    subcategory: "Road Trip",
    destinations: ["Californie", "San Diego", "Los Angeles", "San Francisco", "Seattle", "Oregon"]  
  },
];

