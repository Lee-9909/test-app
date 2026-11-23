/** 패밀리 사이트 목록 (푸터 FAMILY SITE 메뉴와 /family 페이지에서 함께 쓴다) */
export type FamilySite = {
  name: string;
  url: string;
  /** 카드에 보여줄 한 줄 소개 */
  description: string;
  emoji: string;
};

export const FAMILY_SITES: FamilySite[] = [
  {
    name: "원클릭AI",
    url: "https://www.oneclickai.co.kr",
    description: "AI 관련 정보와 서비스를 만날 수 있는 사이트예요.",
    emoji: "🤖",
  },
  {
    name: "좀비서바이벌게임",
    url: "https://www.zombisurvival.com/",
    description: "좀비 서바이벌을 주제로 한 게임 사이트예요.",
    emoji: "🧟",
  },
];
