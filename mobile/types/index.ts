export interface Author {
  _id: string;
  name: string;
  email: string;
  bio: string;
  profile: string;
}

export default interface Category {
  _id: string;
  name: string;
  createdAt:string;
  updatedAt:string;
}

export default interface Blog {
  _id: string;
  title: string;
  content: string;
  image: string;
  author: Author;
  readTime: number;
  category: Category;
  createdAt: string;
}
