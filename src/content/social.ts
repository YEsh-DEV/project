export const social = [
  { url: "https://mail.google.com/mail/?view=cm&fs=1&to=atmakuriyeshwanth@gmail.com", name: "mail" },
  { url: "https://github.com/YEsh-DEV", name: "github" },
  { url: "https://linkedin.com/in/yesh26", name: "linkedin" },
  { url: "https://leetcode.com/u/Yeshwanth-233", name: "leetcode" },
  { url: "https://x.com/YeshYuv", name: "x" },
] as const satisfies { url: string; name: "mail" | "github" | "instagram" | "linkedin" | "leetcode" | "x" }[];
