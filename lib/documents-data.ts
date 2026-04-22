export interface Document {
  id: string;
  title: string;
  imageUrl: string;
  category: string | null;
}

export const CATEGORIES = [
  { id: "ijara", label: "إجارة", icon: "receipt" as const, color: "#8B6914" },
  { id: "waqf", label: "وقف", icon: "account-balance" as const, color: "#4A7C59" },
  { id: "shira", label: "شراء", icon: "shopping-cart" as const, color: "#C4841D" },
  { id: "wakala", label: "وكالة", icon: "assignment-ind" as const, color: "#6B4C8A" },
  { id: "mirath", label: "ميراث", icon: "family-restroom" as const, color: "#B33A3A" },
  { id: "other", label: "أخرى", icon: "description" as const, color: "#7A6B5D" },
] as const;

export type CategoryId = (typeof CATEGORIES)[number]["id"];

function inferCategory(url: string, title: string): string | null {
  const lowerUrl = url.toLowerCase();
  const lowerTitle = title.toLowerCase();
  const combined = lowerUrl + " " + lowerTitle;

  if (combined.includes("wqf") || combined.includes("وقف")) return "waqf";
  if (combined.includes("wkalh") || combined.includes("وكال")) return "wakala";
  if (combined.includes("shraʾ") || combined.includes("شراء") || combined.includes("shra")) return "shira";
  if (combined.includes("myrath") || combined.includes("ميراث") || combined.includes("aswal") || combined.includes("frwz")) return "mirath";
  if (combined.includes("اجارة") || combined.includes("ijara")) return "ijara";
  return null;
}

function extractTitle(url: string, index: number): string {
  try {
    const filename = url.split("/").pop() || "";
    const name = filename.replace(/\.[^.]+$/, "").replace(/[-_]/g, " ");
    return `وثيقة ${index + 1}`;
  } catch {
    return `وثيقة ${index + 1}`;
  }
}

const RAW_DATA = [
  { title: "اجارة من احمد يحي لثلاثين قصبة بالخروف", url: "" },
  { title: "", url: "https://i.postimg.cc/9f1DMm14/1711473947972-17a7e36b-341e-4e3c-a2c7-3bc00bdd5e64.jpg" },
  { title: "", url: "https://i.postimg.cc/cLRKpM3x/1711567767983-14146107-1676-42b1-8e9d-49ad4cb6ed62.jpg" },
  { title: "", url: "https://i.postimg.cc/jS0w3kLX/1711567937340-3f4e0d66-ebc1-4dc3-8972-3b4e5fa52e95.jpg" },
  { title: "", url: "https://i.postimg.cc/Kvg3Nyvg/1711567969940-edf02394-6add-469c-8d6e-6e6fcb426621.jpg" },
  { title: "", url: "https://i.postimg.cc/g0bVR2V9/1711669160887-4cb5f6d2-746e-4bc0-a613-fe094d42517a.jpg" },
  { title: "", url: "https://i.postimg.cc/wx4D2VXL/1712081969386-8bb44963-72c7-47d5-a7a3-e86817cfd06b.jpg" },
  { title: "", url: "https://i.postimg.cc/kMHtK59q/1712081993940-b2e552d8-07de-4957-a36a-1816348d2726.jpg" },
  { title: "", url: "https://i.postimg.cc/c1z8wJW9/1712082018101-0dbdddd9-0ba6-4e3e-8ff6-c7842c27d2c1.jpg" },
  { title: "", url: "https://i.postimg.cc/HWN7XLmB/1712082046335-e100c42c-8c90-4510-b622-d00cae684153-(1).jpg" },
  { title: "", url: "https://i.postimg.cc/cCvg2pR3/1712082046335-e100c42c-8c90-4510-b622-d00cae684153-remastered.jpg" },
  { title: "", url: "https://i.postimg.cc/XqrGmRfw/1712082084180-c10e4256-ce26-4257-976f-27c997db99b9.jpg" },
  { title: "", url: "https://i.postimg.cc/V6G07fCd/1712082108382-4e612184-d2f0-41e1-90cd-001584d30965-(1).jpg" },
  { title: "", url: "https://i.postimg.cc/ZR7vfbdB/1712082147087-0d2bf95c-9fb2-49b5-88a5-16d8e4d03634.jpg" },
  { title: "", url: "https://i.postimg.cc/W3jx9jPX/1X0r-Fdr7Nry-Rb-VMf-YF8QQHDN.jpg" },
  { title: "", url: "https://i.postimg.cc/rFLRQPdY/6d-Q4f8b-R1h-UXE64WT9S7LCMD.jpg" },
  { title: "", url: "https://i.postimg.cc/gkRq0hhK/Adobe-Scan-Mar-24-2023-50.jpg" },
  { title: "", url: "https://i.postimg.cc/zBXRSb30/Adobe-Scan-May-29-2023-(1)-1.jpg" },
  { title: "", url: "https://i.postimg.cc/1zKqqcRG/Adobe-Scan-May-29-2023-(2)-17.jpg" },
  { title: "", url: "https://i.postimg.cc/fb7xvQCK/Adobe-Scan-06-09-2024-42-42-2024-09-06-42-1.jpg" },
  { title: "", url: "https://i.postimg.cc/L89YMgBc/aef-S9DXM2Jg-JYXNYU3yy6P5Q.jpg" },
  { title: "", url: "https://i.postimg.cc/Wb6FKwr9/DWJg2JPRS4f-R5M7T6Xeb-VV28.jpg" },
  { title: "", url: "https://i.postimg.cc/vm5pLTCB/e-CXQYUha-Y6t-N9A02y-D66f5HU.jpg" },
  { title: "", url: "https://i.postimg.cc/rp5vCs75/e-NL0BRMAQS79YL6LTACh-XK4E.jpg" },
  { title: "", url: "https://i.postimg.cc/668fDg5L/HDXy-NPh-NSyt4QLa04THXFKRd.jpg" },
  { title: "", url: "https://i.postimg.cc/nL1DDYV7/IMG-20190725-WA0003-(1).jpg" },
  { title: "", url: "https://i.postimg.cc/FKxLLgFL/IMG-20190725-WA0013-(1).jpg" },
  { title: "", url: "https://i.postimg.cc/T3581C06/IMG-20200610-WA0063.jpg" },
  { title: "", url: "https://i.postimg.cc/Hk8GnB24/IMG-20200610-WA0064.jpg" },
  { title: "", url: "https://i.postimg.cc/SRZ02P31/IMG-20200610-WA0065.jpg" },
  { title: "", url: "https://i.postimg.cc/jSpp7P3Y/IMG-20200610-WA0084.jpg" },
  { title: "", url: "https://i.postimg.cc/BbzDvSSy/IMG-20200803-WA0000.jpg" },
  { title: "", url: "https://i.postimg.cc/RhYf0SSp/IMG-20200803-WA0001.jpg" },
  { title: "", url: "https://i.postimg.cc/hGVHbvN2/IMG-20200809-WA0002.jpg" },
  { title: "", url: "https://i.postimg.cc/d0Gzm3gr/IMG-20201113-WA0088.jpg" },
  { title: "", url: "https://i.postimg.cc/yYJcbZn1/IMG-20210725-WA0000-(1).jpg" },
  { title: "", url: "https://i.postimg.cc/bwh0SvHY/IMG-20231026-WA0000.jpg" },
  { title: "", url: "https://i.postimg.cc/QNFJRwxv/IMG-2020-12-02-21-01-45-2068260470833266436.jpg" },
  { title: "", url: "https://i.postimg.cc/wxnQH21j/IMG-2020-12-02-21-01-45-4877367896933022547.jpg" },
  { title: "", url: "https://i.postimg.cc/Kj3jJnbt/IMG-2020-12-02-21-02-09-8890287104854429968.jpg" },
  { title: "", url: "https://i.postimg.cc/8ccMDJSt/IMG-2020-12-02-21-02-36-2317801703994728117.jpg" },
  { title: "", url: "https://i.postimg.cc/Jn1j6YYx/IMG-2020-12-02-21-04-12-5476640920775093942.jpg" },
  { title: "", url: "https://i.postimg.cc/ZRxzZnL1/IMG-20221020-225727.jpg" },
  { title: "", url: "https://i.postimg.cc/NMfr79LD/QKah-X8J77K215P0h-V2HTK17J.jpg" },
  { title: "", url: "https://i.postimg.cc/Jnqvvgrk/S72YWb-FU8P56SV13MD1AYJJM.jpg" },
  { title: "", url: "https://i.postimg.cc/7PRT0L4B/Screenshot-20240330-232218-Drive.jpg" },
  { title: "", url: "https://i.postimg.cc/bY4WMQ8L/Screenshot-20210422-020237.png" },
  { title: "", url: "https://i.postimg.cc/3NLM4qzh/Screenshot-20210515-165952.png" },
  { title: "", url: "https://i.postimg.cc/VL5pZD3k/Screenshot-20210515-165957.png" },
  { title: "", url: "https://i.postimg.cc/G2QVVNLm/Screenshot-20210515-170014.png" },
  { title: "", url: "https://i.postimg.cc/3r9QcyN1/Screenshot-20210515-170109.png" },
  { title: "", url: "https://i.postimg.cc/dtTZBKtv/Screenshot-20240329-215124-Adobe-Acrobat.jpg" },
  { title: "", url: "https://i.postimg.cc/gJd1MdP1/y-T7Hy-N5r-Yf-AQd-Y5URYRt6h-L9.jpg" },
  { title: "", url: "https://i.postimg.cc/SsNz72jV/aswal-frwz-myrath-20.jpg" },
  { title: "", url: "https://i.postimg.cc/25xZZFjX/aswal-frwz-myrath-24.jpg" },
  { title: "", url: "https://i.postimg.cc/3JpCwGGP/shraʾ-ʿly-mhsn-alkhwlany-alzhrh.jpg" },
  { title: "", url: "https://i.postimg.cc/Tw6vZgrf/shʿb-alwʿl-15.jpg" },
  { title: "", url: "https://i.postimg.cc/TwJvG1cS/shʿb-alwʿl-26.jpg" },
  { title: "", url: "https://i.postimg.cc/tTNGyJzw/shʿb-alwʿl-36.jpg" },
  { title: "", url: "https://i.postimg.cc/NMcvWm1q/shʿb-alwʿl-37.jpg" },
  { title: "", url: "https://i.postimg.cc/gkSdnwPZ/shʿb-alwʿl-41.jpg" },
  { title: "", url: "https://i.postimg.cc/pXGxp9tr/shʿb-alwʿl-43.jpg" },
  { title: "", url: "https://i.postimg.cc/gkkmzV1c/shʿb-alwʿl-44.jpg" },
  { title: "", url: "https://i.postimg.cc/FFxhXWWP/wqf-26.jpg" },
  { title: "", url: "https://i.postimg.cc/tCCpq3wz/wqf-40.jpg" },
  { title: "", url: "https://i.postimg.cc/gkkmzVQH/wqf-5.jpg" },
  { title: "", url: "https://i.postimg.cc/Mp7cCbBq/wkalh-bndr.jpg" },
  { title: "", url: "https://i.postimg.cc/MTW1P33V/20210604-184205-(1).jpg" },
  { title: "", url: "https://i.postimg.cc/rp21WwSY/20210604-184214-(1).jpg" },
  { title: "", url: "https://i.postimg.cc/Xq6q1rv6/20210609-163007.jpg" },
  { title: "", url: "https://i.postimg.cc/Y0N95t49/20210609-171458.jpg" },
  { title: "", url: "https://i.postimg.cc/yddy6rhg/20210609-171746.jpg" },
  { title: "", url: "https://i.postimg.cc/Gtntg4pB/20210609-171800.jpg" },
  { title: "", url: "https://i.postimg.cc/fLLfWg7N/20210609-171815.jpg" },
  { title: "", url: "https://i.postimg.cc/6pr0MZ5v/20210609-171855.jpg" },
  { title: "", url: "https://i.postimg.cc/SKVGhp9K/20210609-171900.jpg" },
  { title: "", url: "https://i.postimg.cc/bJCLQjYr/20210609-171903.jpg" },
  { title: "", url: "https://i.postimg.cc/s2znzc05/20210609-171918.jpg" },
  { title: "", url: "https://i.postimg.cc/wBzWzVbk/20210628-013421.jpg" },
  { title: "", url: "https://i.postimg.cc/RVcsDygv/20210628-013649.jpg" },
  { title: "", url: "https://i.postimg.cc/D00jDwpr/20210725-202045.jpg" },
  { title: "", url: "https://i.postimg.cc/Zq61FnXF/20210922-030808.jpg" },
  { title: "", url: "https://i.postimg.cc/Kzvgrk40/20211217-175748-(1).jpg" },
  { title: "", url: "https://i.postimg.cc/dtdm0CCW/20230317-010755.jpg" },
  { title: "", url: "https://i.postimg.cc/nVXG6ghJ/20230317-010857.jpg" },
  { title: "", url: "https://i.postimg.cc/vmwr9ZrM/20231009-202538.jpg" },
  { title: "", url: "https://i.postimg.cc/TPhKK8SX/20231013-191823.avif" },
  { title: "", url: "https://i.postimg.cc/m2G185cN/20231019-210012.jpg" },
  { title: "", url: "https://i.postimg.cc/C1FbPrrX/20231019-210022.jpg" },
  { title: "", url: "https://i.postimg.cc/zX1H0cLT/20231019-210043.jpg" },
  { title: "", url: "https://i.postimg.cc/vHdx3N1f/20231023-162755.avif" },
  { title: "", url: "https://i.postimg.cc/2jWBdD56/20231023-162758.avif" },
  { title: "", url: "https://i.postimg.cc/V6x0y7KP/20231023-163207.avif" },
  { title: "", url: "https://i.postimg.cc/1tnVjxc0/20231023-163212.avif" },
  { title: "", url: "https://i.postimg.cc/xjNLsm61/20231023-163219.avif" },
  { title: "", url: "https://i.postimg.cc/G2VGL3mL/20231023-163224.avif" },
  { title: "", url: "https://i.postimg.cc/fLJYQSZt/20231029-191625.jpg" },
  { title: "", url: "https://i.postimg.cc/7L1gNr9Z/20231223-185847.jpg" },
  { title: "", url: "https://i.postimg.cc/DZHLvfy6/20231229-181737.jpg" },
  { title: "", url: "https://i.postimg.cc/mDt7W1Rd/20231229-183818.jpg" },
  { title: "", url: "https://i.postimg.cc/Vvvn1r8H/20231229-183824.jpg" },
  { title: "", url: "https://i.postimg.cc/pV3JxCpw/20240327-220214.jpg" },
  { title: "", url: "https://i.postimg.cc/yYS3PzY3/20240329-023956.jpg" },
  { title: "", url: "https://i.postimg.cc/Hs782Csy/20240329-024038.jpg" },
  { title: "", url: "https://i.postimg.cc/28PhRSX4/20240624-163115.jpg" },
  { title: "", url: "https://i.postimg.cc/VLSnVC4Y/20240624-163320.jpg" },
  { title: "", url: "https://i.postimg.cc/hPJT5ds3/20240624-163439.jpg" },
  { title: "", url: "https://i.postimg.cc/2j9nGwQt/20240624-163611.jpg" },
  { title: "", url: "https://i.postimg.cc/QNYcmbQn/20240624-164436.jpg" },
  { title: "", url: "https://i.postimg.cc/mknMrLZR/20240909-211133.jpg" },
  { title: "", url: "https://i.postimg.cc/h4ZVsrLy/20240909-211133-remastered.jpg" },
  { title: "", url: "https://i.postimg.cc/gJY3Sttt/20241004-172440.jpg" },
  { title: "", url: "https://i.postimg.cc/hjSVyZZ2/20241004-173128.jpg" },
  { title: "", url: "https://i.postimg.cc/g0yvKbss/20241004-174529.jpg" },
];

export const INITIAL_DOCUMENTS: Document[] = RAW_DATA
  .filter((item) => item.url !== "")
  .map((item, index) => ({
    id: `doc-${index + 1}`,
    title: item.title || extractTitle(item.url, index),
    imageUrl: item.url,
    category: inferCategory(item.url, item.title),
  }));
