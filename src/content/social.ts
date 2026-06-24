export const social = [
  { url: "mailto:atmakuriyeshwanth2003@gmail.com", name: "mail" },
  { url: "https://github.com/YEsh-DEV", name: "github" },
  { url: "https://www.linkedin.com/in/yeshwanth-atmakuri/", name: "linkedin" },
  { url: "https://x.com/YeshYuv", name: "x" },
  { url: "#", name: "my stuff" },
  //{ url: "https://www.instagram.com/davidhckh/", name: "instagram" },
] as const satisfies { url: string; name: "mail" | "github" | "instagram" | "linkedin" | "x" | "my stuff" }[];
