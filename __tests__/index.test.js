import { init } from "index";
import getModelForRemoteName from "getModelForRemoteName";

class Article {
  static getIdentity() {
    return "Article";
  }
  static getRemoteName() {
    return "Article";
  }
}

class Comment {
  static getIdentity() {
    return "Article.Comment";
  }
  static getRemoteName() {
    return "Article::Comment";
  }
}

Article.Comment = Comment;

describe("init", () => {
  it("registers models so notifications find them, nested ones too", () => {
    expect(getModelForRemoteName("Article")).toBe(undefined);
    init({ models: [Article] });
    expect(getModelForRemoteName("Article")).toBe(Article);
    expect(getModelForRemoteName("Article::Comment")).toBe(Comment);
  });
});
