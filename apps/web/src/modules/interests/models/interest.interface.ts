export interface InterestCategory {
  id: string;
  name: string;
  key: string;
}

export interface InterestWithCategory {
  id: string;
  name: string;
  key: string;
  interestCategoryId: string;
  interestCategory: InterestCategory;
}

export interface InterestGroup {
  category: InterestCategory;
  interests: InterestWithCategory[];
}
